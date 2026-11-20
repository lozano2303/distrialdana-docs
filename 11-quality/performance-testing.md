# Pruebas de carga y estrés — Plataforma Distrialdana

> Cuánta carga debe aguantar la plataforma, con qué escenarios de k6 se prueba, qué metas debe cumplir y cómo se registra el resultado.
>
> **Estado:** borrador. Los números de uso son **supuestos de un escenario pesado** hasta que la gerencia confirme el uso real (`RNF-REN-04`). Están como parámetros de los scripts para cambiarlos sin reescribir nada.

---

## Para qué

1. **Saber si el plan del VPS alcanza** antes de contratarlo ([ADR-014](../05-architecture/decisions/ADR-014-infrastructure.md)): QA corre con los límites del plan ([environments.md](../10-devops/environments.md#límites-de-qa)).
2. **Encontrar dónde se rompe** y cómo se recupera, antes de que lo encuentren los usuarios.
3. **Comprobar que bajo carga las reglas se cumplen:** nunca más cajas de las que hay, los mensajes llegan, nada queda a medias.

---

## Supuestos de uso

Escenario pesado, a propósito: si aguanta esto, aguanta el uso normal.

| Dato | Supuesto | Fuente |
|------|----------|--------|
| Clientes activos | 12.000 | Orden de magnitud dado por el negocio |
| Agencias | 4 | Orden de magnitud dado por el negocio |
| Clientes conectados en uso normal | 400 (≈ 3 %) | Supuesto (por confirmar) |
| Clientes conectados en el pico | 1.200 (10 %) | Supuesto (por confirmar): el pico de la mañana o una promoción |
| Asesores conectados | 40 (10 por agencia) | Supuesto (por confirmar) |
| Mercaderistas con la app | 60 | Supuesto (por confirmar) |
| Personal interno en el panel | 20 | Supuesto (por confirmar) |
| Presentaciones en el catálogo | 2.500 | Supuesto (por confirmar con el reporte del ERP) |
| Historial | 12 meses de cotizaciones y pedidos | Para que las consultas pesen como en producción |

### Mezcla del tráfico

Cada usuario virtual de k6 hace una de estas tareas, con pausas de 3 a 8 segundos entre acciones, como una persona real:

| Tarea | Proporción | Qué hace |
|-------|:----------:|----------|
| Recorrer el catálogo | 55 % | Líneas, aliados, detalle de un producto, imágenes por Cloudflare (en QA, por Caddy) |
| Buscar | 15 % | Búsqueda mientras escribe, sin tildes |
| Armar el carrito | 15 % | Agregar, sumar y quitar cajas: reserva con bloqueo |
| Cotizar y conversar | 8 % | Enviar el carrito, mensajes en el chat, confirmar |
| Asesores | 4 % | Pendientes de la agencia, tomar, poner precios |
| Panel interno y app de campo | 3 % | Mercadeo, compras, catálogo sin internet (descargar cambios) |

---

## Escenarios

| Escenario | Código | Usuarios | Duración | Para qué |
|-----------|--------|----------|----------|----------|
| Humo | `K6-01` | 5 | 1 min | Que el script y QA funcionan. Corre antes que todos los demás |
| Carga | `K6-02` | 400 | 30 min | El uso normal: ¿cumple las metas? |
| Estrés | `K6-03` | De 200 a 3.000, subiendo | Hasta que falle | ¿Dónde se rompe, qué se rompe primero y se recupera solo? |
| Pico | `K6-04` | De 50 a 1.200 en 2 minutos | 15 min | Las 7:30 a. m.: todos entran a la vez |
| Resistencia | `K6-05` | 400 | 2 horas | Fugas de memoria, conexiones que no se cierran, tablas que crecen |
| Concurrencia | `K6-06` | 500 a la vez | Hasta agotar | La última caja: 500 clientes por 10 cajas de la misma presentación (`RNF-CON-01`) |
| Tiempo real | `K6-07` | 1.000 conexiones STOMP | 20 min | Chat y stock al instante con muchas conexiones abiertas (`RNF-TRE-01`, `TRE-03`) |

### Metas

| Meta | Valor | Aplica a | Requisito |
|------|-------|----------|-----------|
| Tiempo de respuesta de la API | p95 menor a 500 ms | `K6-02`, `K6-04`, `K6-05` | `RNF-REN-02` |
| Búsqueda | p95 menor a 1 s | `K6-02`, `K6-04` | `RNF-REN-03` |
| Errores | Menos del 1 % de respuestas `5xx` o sin respuesta | `K6-02`, `K6-04`, `K6-05` | — |
| Mensaje del chat | p95 menor a 2 s entre enviar y recibir | `K6-07` | `RNF-TRE-01` |
| Cambio de stock visible | p95 menor a 3 s (por confirmar) | `K6-07` | `RNF-TRE-03` |
| La última caja | Se reservan exactamente las 10 cajas; nunca stock negativo; las demás reciben `409` | `K6-06` | `RNF-CON-01` |
| Recuperación | Al bajar la carga, las metas de `K6-02` vuelven en menos de 5 minutos, sin reiniciar nada | `K6-03` | `RNF-SEG-11` |
| Estabilidad | En 2 horas, la memoria de la JVM y las conexiones a la base no crecen sin parar | `K6-05` | — |

- Los `409` esperados (stock agotado, cotización ya tomada) y los `429` del límite por IP **no cuentan como errores**: son la plataforma haciendo su trabajo.
- Si `K6-04` no cumple con el plan KVM 2, el resultado dice qué plan sí cumple. Esa es la respuesta que necesita la gerencia (por confirmar el plan).

---

## Cómo se corre

### Antes

- QA levantado con la imagen candidata y los límites del plan ([ci-cd.md](../10-devops/ci-cd.md#qa)).
- Datos con el volumen de los supuestos: el generador de datos ficticios carga clientes, catálogo e historial.
- **k6 corre fuera de los contenedores limitados**, y si se puede, en otro equipo de la misma red: si k6 compite por la CPU con la plataforma, los resultados no sirven.
- En QA, el **límite de peticiones por IP se sube** para las pruebas de carga: todos los usuarios virtuales salen de la misma IP. El límite se prueba aparte (`RNF-SEG-11`, [testing-strategy.md](./testing-strategy.md#cómo-se-comprueba-cada-requisito-no-funcional)).

### El script

Un solo archivo por escenario en `load-tests/` del monorepo. Ejemplo del de carga:

```javascript
// load-tests/k6-02-load.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { browseCatalog, search, editCart, quoteAndChat } from './flows.js';

const BASE = __ENV.BASE_URL || 'https://qa.localhost';
const USERS = Number(__ENV.USERS || 400);

export const options = {
  scenarios: {
    load: {
      executor: 'ramping-vus',
      stages: [
        { duration: '3m', target: USERS },
        { duration: '30m', target: USERS },
        { duration: '2m', target: 0 },
      ],
    },
  },
  thresholds: {
    'http_req_duration{kind:api}': ['p(95)<500'],
    'http_req_duration{kind:search}': ['p(95)<1000'],
    'http_req_failed{expected:no}': ['rate<0.01'],
  },
};

export default function () {
  const task = Math.random();
  if (task < 0.55) browseCatalog(BASE);
  else if (task < 0.70) search(BASE);
  else if (task < 0.85) editCart(BASE);
  else quoteAndChat(BASE);
  sleep(3 + Math.random() * 5);
}
```

```powershell
k6 run -e USERS=400 load-tests/k6-02-load.js --summary-export results/k6-02.json
```

- Las metas son **umbrales** de k6: si no se cumplen, k6 termina con error y el escenario no pasa.
- Los usuarios de las pruebas son de la semilla de QA; sus contraseñas están en el `.env` de QA, nunca en el script.

---

## Qué se registra

Por cada escenario, en el registro de QA de la versión ([qa-gate.md](./qa-gate.md#registro-de-qa)):

| Dato | Ejemplo de formato |
|------|--------------------|
| Versión candidata | `sha-abc1234` |
| Plan simulado | KVM 2: 2 vCPU, 8 GB |
| Escenario y parámetros | `K6-04`, 1.200 usuarios |
| p95 general y de búsqueda | 420 ms / 780 ms |
| Tasa de errores | 0,3 % |
| Punto de quiebre (solo estrés) | 2.100 usuarios: se agota el pool de conexiones a la base |
| CPU y memoria máximas por contenedor | De `docker stats` o del monitoreo |
| Resultado | Pasa / No pasa, y por qué |

Comparar con la versión anterior: si el p95 empeora más de un 20 % sin una razón conocida, se revisa antes de poner el tag (por confirmar el porcentaje).

---

## Pendiente

| Tema | Estado |
|------|--------|
| Uso real: usuarios simultáneos y horarios de mayor uso | Por confirmar con la gerencia |
| Tamaño real del catálogo | Por confirmar con el reporte del ERP |
| Meta de stock visible y si la búsqueda se mide en el servidor o en la página | Por confirmar |
| Pruebas desde fuera, a través de Cloudflare, cuando exista el VPS | Antes de abrir al público, con permiso del proveedor (por confirmar) |
