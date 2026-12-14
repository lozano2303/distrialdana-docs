# Pruebas de carga y estrés — Plataforma Distrialdana

> Cuánta carga debe aguantar la plataforma, con qué escenarios de k6 se prueba, qué metas debe cumplir y cómo se registra el resultado. Por qué k6 y no JUnit 5: [ADR-019](../05-architecture/decisions/ADR-019-load-testing-k6.md).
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
| Recorrer el catálogo | 55 % | Líneas con la tira del inicio, aliados, la página del aliado (sus categorías y su lista; la mitad de las veces filtra por categoría y marca), detalle de un producto, imágenes por Cloudflare (en QA, por Caddy) |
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

### Carga del carrito

Con la tercera entrega del carrito ([cart.md](../12-ux-ui/cart.md#orden-de-entrega)) se corren tres, con el reparto del KVM 4 de la [tercera medición](#tercera-medición-catálogo-rediseñado):

| Qué | Cómo | Pasa si |
|-----|------|---------|
| `K6-06`, la última caja | 500 clientes ficticios, cada uno con su cuenta y su negocio aprobado en la misma agencia, piden 1 caja a la vez de una presentación con 10 | Hay exactamente 10 cajas apartadas. Las demás respuestas son `409`, ninguna `5xx`, y se anota cuántas son `conflict` por esperar demasiado |
| Catálogo con sesión y carrito | El estrés de la tercera medición con un 15 % de visitas armando el carrito y el resto mirando el catálogo con `agencyId` | El p95 no empeora más de un 20 % con la misma carga, o la razón se conoce |
| `K6-07`, solo el stock | 1.000 conexiones mirando presentaciones mientras otros clientes apartan cajas. El chat se mide con las cotizaciones | El p95 entre apartar y recibir `stock_changed` es menor a 3 s |

- El tiempo real y el worker entran en la prueba con sus límites del plan; hasta ahora no hacían falta.
- **Los clientes son inventados,** y viven solo en la base de la prueba de carga.
- Además de las metas, se mira cuánto espera la base por los avisos (`NOTIFY`), por lo que dice el [ADR-016](../05-architecture/decisions/ADR-016-realtime-event-delivery.md).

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

## Primera medición: catálogo

**Fecha:** 2026-11-30. **Versión:** `main` con el catálogo público y su administración (HU-CAT-001 a 006). **Scripts:** `load-tests/` del monorepo, con `infra/compose.loadtest.yaml`.

Todavía no hay VPS ni QA: se midió en el equipo de desarrollo, con Docker Compose y los límites de CPU y memoria de [environments.md](../10-devops/environments.md#límites-de-qa). Solo existe el catálogo, así que cada usuario virtual recorre (78 %) o busca (22 %), con pausas de 3 a 8 segundos. Los datos son un catálogo ficticio con el volumen de los supuestos: 40 aliados, 1.011 productos y 2.516 presentaciones, 212 de ellas agotadas.

### Qué tan parecido es al VPS

| Aspecto | En la medición | En el VPS | Efecto en los números |
|---------|----------------|-----------|-----------------------|
| CPU | Tiempo de un núcleo de un Intel Core i5-12450H, recortado con el límite de Docker | vCPU compartida de un servidor | En el VPS, **menos capacidad**: un núcleo de portátil moderno suele rendir más que una vCPU compartida |
| Servicios | API, PostgreSQL y RustFS | Además Caddy, tiempo real, worker, Alloy y el archivado continuo del respaldo | En el VPS, **menos capacidad**: lo que falta también usa CPU |
| Memoria | Límite por contenedor como en el plan | Igual | Igual |
| Disco | SSD del portátil | NVMe del VPS | Casi ninguno: el catálogo cabe en memoria |
| Red | k6 en la misma red de Docker, sin HTTPS | Internet, Cloudflare y Caddy | No cambia la carga del servidor; suma tiempo al usuario |

Por eso los números de esta medición son el **mejor caso**: en el VPS real la capacidad será igual o menor. La comparación entre repartos sí se mantiene.

### Resultados

Plan simulado: **KVM 2** (2 vCPU, 8 GB) con el reparto de la tabla de límites: PostgreSQL 0,50 CPU y API 0,70.

| Escenario | Usuarios | p95 de la API | p95 de la búsqueda | Errores | Resultado |
|-----------|----------|---------------|--------------------|---------|-----------|
| `K6-01` Humo | 5 | 88 ms | 34 ms | 0 % | Pasa |
| `K6-02` Carga, 30 min | 400 | 2,3 s | 3,1 s | 0 % | **No pasa**: la meta es 500 ms y 1 s |
| `K6-04` Pico | 1.200 | 17,6 s | 18,3 s | 0 % | **No pasa** |
| `K6-03` Estrés | De 200 a 3.000 | 42,8 s | 43,4 s | 0 % | Quiebre entre **356 y 506** usuarios |

Para saber si alcanzaba con repartir mejor, se repitió el estrés con otros límites:

| Plan simulado | PostgreSQL | API | Hasta dónde cumple (p95 de 22 ms) | Quiebre |
|---------------|:----------:|:---:|-----------------------------------|---------|
| KVM 2, reparto de la tabla | 0,50 | 0,70 | ~350 usuarios | Entre 356 y 506 usuarios |
| KVM 2, más CPU a la base | 1,00 | 0,40 | ~960 usuarios | ~1.060 usuarios: la API llega a su 0,40 |
| KVM 4, reparto propuesto | 1,40 | 1,20 | ~1.100 usuarios | ~1.250 usuarios: p95 de 724 ms; con 1.400, 2,6 s |

- **Lo que se rompe primero es PostgreSQL.** Con 0,50 CPU va al límite todo el tiempo y no pasa de unas 62 peticiones por segundo, mientras la API usa el 12 % de un núcleo. Hasta `GET /lines`, que es trivial, tarda 2,2 s en el p95: hace fila detrás de las demás.
- **La causa:** cada lista y cada búsqueda recalcula, para todos los productos, el texto de búsqueda sin tildes. Por petición son pocos milisegundos, pero con cientos de usuarios suman toda la CPU de la base. Se puede optimizar (texto precalculado con índice y caché de líneas y aliados).
- **Nunca hubo errores**, ni con 3.000 usuarios: la plataforma se pone lenta, pero no se cae. Al bajar a 200 usuarios volvió a 23 ms en menos de un minuto, sin reiniciar nada (`RNF-SEG-11` cumple).
- **Doblar la CPU no dobla la capacidad.** Con el KVM 4, la base y la API llegan juntas a su límite cerca de 1.250 usuarios, unas 215 peticiones por segundo. Cada petición del catálogo cuesta demasiada CPU de la base; por eso optimizar las consultas pesa tanto como el plan.
- **Memoria:** sobra en todos los casos. La API llegó a 843 MB de 2 GB y PostgreSQL a 125 MB de 2,5 GB. El límite es la CPU.

### Conclusión: el KVM 2 no alcanza

1. **Con el reparto planeado, el KVM 2 no cumple ni el uso normal.** Con 400 usuarios, el 3 % de los clientes, la respuesta es 4,6 veces más lenta que la meta (`RNF-REN-02`). El pico de 1.200 tarda 17 segundos por pantalla.
2. **Solo se probó el catálogo, y ya ocupa toda la CPU de la base.** Faltan el carrito con reservas y bloqueos, las cotizaciones y el chat, los asesores, el panel, la app de campo, el tiempo real con cientos de conexiones abiertas, el worker, el monitoreo y el respaldo continuo. Todo eso compite por las mismas 2 vCPU.
3. **El mejor reparto del KVM 2 tampoco llega al pico.** Darle 1,0 CPU a la base sube la capacidad a unos 1.000 usuarios, pero no llega a los 1.200 del pico. Y deja 0,40 CPU para la API: con todos los servicios, el reparto suma 2,2 de 2 CPU.
4. **Ni el KVM 4 tiene margen con las consultas de hoy.** Con solo el catálogo cumple hasta unos 1.100 usuarios y se pasa de la meta cerca de los 1.250: justo el pico supuesto, sin espacio para los demás módulos.
5. **En el VPS real será peor.** Esta medición es el mejor caso: CPU de portátil y sin los demás servicios.
6. **La optimización ayuda, pero no reemplaza el margen.** Bajar el costo de las consultas del catálogo sube la capacidad. Los módulos de la v0.2 en adelante agregan carga nueva, y un servidor al 100 % no deja espacio para una promoción, un despliegue o una restauración.

**Recomendación:**

- **Descartar el KVM 2.** No cumple ni el uso normal.
- **El KVM 4** de Hostinger (4 vCPU, 16 GB) **es el mínimo** para producción, por confirmar con la gerencia ([costs.md](../15-project-control/costs.md#infraestructura)). Cuesta unos USD 4 más al mes que el KVM 2 en el primer periodo y unos USD 14 más al renovar.
- **Optimizar las consultas del catálogo antes de salir a producción** y volver a medir con el reparto del KVM 4. Si con el catálogo optimizado el KVM 4 no cumple el pico de 1.200 con margen, el plan es el **KVM 8** (8 vCPU, 32 GB; unos USD 50 al mes al renovar).
- **Que la gerencia apruebe el presupuesto hasta el KVM 8**, para no frenar la salida a producción si la segunda medición lo pide. En Hostinger se sube de plan con un corte corto, así que se puede empezar con el KVM 4 y subir con datos del piloto.

### Siguientes pasos

- ~~Optimizar las consultas del catálogo y volver a medir contra esta línea base.~~ Hecho: [segunda medición](#segunda-medición-catálogo-optimizado).
- Revisar el reparto de [environments.md](../10-devops/environments.md#límites-de-qa): la base necesita más CPU de la que se le dio.
- Repetir la medición en el VPS, con todos los servicios y desde fuera, cuando exista.

## Segunda medición: catálogo optimizado

**Fecha:** 2026-11-30. **Versión:** rama `perf/catalog-queries` del monorepo. **Escenario:** `K6-03` Estrés de 200 a 2.600 usuarios, de a 300 cada 2 minutos, con los mismos datos, equipo y mezcla de tráfico que la primera medición.

### Qué se encontró

Antes de cambiar nada se midió qué consultas gastan la base, con `pg_stat_statements` y 600 usuarios en el reparto del KVM 4:

| Consulta | Tiempo de la base | Promedio bajo carga |
|----------|------------------:|--------------------:|
| Búsqueda (`?q=`): la página y el conteo | 99 % | 73 a 76 ms |
| Recorrer, detalle, líneas y aliados | 1 % | 0,1 a 0,7 ms |

Lo caro era solo la búsqueda: por cada palabra recalculaba el texto sin tildes de los 1.011 productos, y lo hacía dos veces por petición (la página y el total). Recorrer ya era barato, y `GET /lines` solo era lento por la fila que armaban las búsquedas.

### Qué se cambió

- **Texto de búsqueda guardado:** `catalog.product.search_text`, con índice GIN de `pg_trgm` ([05-catalog.dbml](../06-data/models/05-catalog.dbml)). Lo mantienen triggers al crear o cambiar el producto, sus presentaciones o el nombre de su marca, aliado, categoría o segmento, así que sale bien escriba quien escriba: el panel, el ERP o una semilla.
- **Una sola consulta por página:** la lista trae el total con `count(*) over ()`. El conteo aparte solo corre si se pide una página después de la última. La imagen principal y lo agotado se calculan solo para la página.
- **Caché de líneas y aliados en la API** (Caffeine, 60 s), solo para lo que ve el público. Cada cambio del panel la vacía. Lo que llegue por fuera del panel, como el ERP, se ve a más tardar en 60 s.
- **Hilos virtuales de Java:** se midieron aparte y no cambian nada, porque el límite nunca fue la API. No se activan.

### Resultados

| Plan simulado | PostgreSQL | API | Antes: cumple hasta | Antes: quiebre | Después: cumple hasta | Después: quiebre |
|---------------|:----------:|:---:|---------------------|----------------|-----------------------|------------------|
| KVM 4, reparto propuesto | 1,40 | 1,20 | ~1.100 usuarios | ~1.250 usuarios | **2.600 usuarios, el máximo de la prueba** (p95 de 4 ms) | No se quebró |
| KVM 2, reparto de la tabla | 0,50 | 0,70 | ~350 usuarios | Entre 356 y 506 | ~2.100 usuarios (p95 de 5 ms) | ~2.240 usuarios: p95 de 1,7 s |

Con el reparto del KVM 4, cada parte por separado:

| Variante | p95 con 1.200 usuarios | p95 con 2.600 usuarios | CPU de PostgreSQL (p90) | CPU de la API (p90) |
|----------|-----------------------:|-----------------------:|------------------------:|--------------------:|
| Antes | 25 ms | 8,7 s | Al límite (1,40) | Al límite (1,20) |
| Texto guardado y una consulta, sin caché | 4 ms | 4 ms | 0,33 | 0,34 |
| Lo anterior más la caché | 4 ms | 4 ms | 0,27 | 0,30 |
| Lo anterior más hilos virtuales | 4 ms | 4 ms | 0,28 | 0,36 |

- **El texto guardado hizo casi todo el trabajo.** La caché baja la CPU de la base cerca de un 20 % más y no cambia el tiempo de respuesta. Se queda porque la base es lo que primero se agota.
- **Con 2.600 usuarios, el KVM 4 atiende unas 475 peticiones por segundo** (antes no pasaba de 215) y PostgreSQL usa como máximo 0,34 de su 1,40 de CPU.
- **Nunca hubo errores.** Al bajar a 200 usuarios, el p95 vuelve a 7 ms en menos de un minuto.

### Conclusión: el KVM 4 alcanza para el catálogo

1. **Con el catálogo optimizado, el KVM 4 cumple el pico de 1.200 usuarios con margen amplio:** responde en 4 ms con más del doble de usuarios y usa menos de un tercio de la CPU de la base. **No hace falta el KVM 8 por el catálogo.**
2. **El KVM 2 sigue descartado.** Ahora aguanta unos 2.100 usuarios con solo el catálogo, pero su base vuelve a ser el límite y las 2 vCPU las comparten el carrito, las cotizaciones, el tiempo real, el worker, el monitoreo y el respaldo.
3. **Sigue siendo el mejor caso:** CPU de portátil, sin los demás servicios y sin red de por medio. El margen del KVM 4 es para los módulos de la v0.2 en adelante, que hay que medir cuando existan.

**Recomendación:** contratar el **KVM 4** para producción. El KVM 8 deja de ser necesario por el catálogo; solo vuelve a la mesa si la medición en QA con todos los módulos lo pide.

## Tercera medición: catálogo rediseñado

**Fecha:** 2026-12-10. **Versión:** rama `feat/catalog-redesign` del monorepo (entrega E, [catalog-redesign.md](../12-ux-ui/catalog-redesign.md#carga-con-k6)). **Escenario:** `K6-03` Estrés de 200 a 2.600 usuarios, de a 300 cada 2 minutos, con el reparto del KVM 4 (PostgreSQL 1,40 y API 1,20), los mismos datos y el mismo equipo que la segunda medición.

**Lo que cambió en el recorrido:** cada visita pide además la tira de las líneas (`/lines/showcase`) y las categorías del aliado con cuántos productos tienen (`/lines?partnerId`). La mitad de las visitas filtra también por una categoría y una marca. Con los mismos usuarios hay **cerca de un 37 % más de peticiones** que en la segunda medición.

### Qué se encontró

La primera corrida no cumplió: p95 de 4 s desde unos 1.400 usuarios, todas las rutas a la vez, incluso las de la caché. Dos corridas cortas de 4 minutos con 1.800 usuarios separaron la causa:

| Corrida | Peticiones por segundo | p95 de la API | CPU de PostgreSQL |
|---------|-----------------------:|--------------:|-------------------|
| Recorrido de la entrega E | 300 | 3,4 s | Al límite |
| Recorrido de la segunda medición | 243 | 4,0 s | Al límite |

Con el recorrido viejo también se saturaba, así que no era la entrega E. Era la **búsqueda que perdona un error de escritura**, que llegó el 2026-12-09 con los arreglos de las pruebas E2E, después de la segunda medición. Para cada palabra de 4 o más letras comparaba por trigramas (`<%`) contra los 1.035 productos, uno por uno:

| Búsqueda | Sin carga |
|----------|----------:|
| `gal` (3 letras, solo lo exacto) | 1,7 ms |
| `galletas` (también por parecido) | 22,1 ms |

Bajo carga subía a 160–200 ms por búsqueda y se llevaba el 70 a 85 % del tiempo de la base.

### Qué se cambió

- **El parecido solo como respaldo:** primero se busca lo exacto. Si no encuentra nada y alguna palabra puede perdonar un error, se repite la consulta comparando por parecido. Lo normal es que lo exacto encuentre, así que casi ninguna búsqueda paga el parecido.
- Una prueba asegura que lo exacto no trae lo que solo se parece y que, sin nada exacto, el error se sigue perdonando.

### Resultados

| | Segunda medición | Entrega E, primera corrida | **Entrega E, con el arreglo** |
|---|---:|---:|---:|
| p95 de la API (toda la prueba) | 4 ms | 4.014 ms | **13 ms** |
| p95 de la búsqueda | — | 4.309 ms | **81 ms** |
| Peticiones por segundo con 2.600 usuarios | ~475 | ~340 | **~650** |
| Errores | 0 % | 0 % | **0 %** |
| Metas de RNF-REN-02 y 03 | Pasan | No pasan | **Pasan** |

p95 de la API por número de usuarios, en la corrida con el arreglo:

| Usuarios | p95 de la API |
|---------:|--------------:|
| 1.250 | 5,7 ms |
| 2.300 | 6,4 ms |
| 2.450 | 7,9 ms |
| 2.600 | 557 ms |
| De vuelta en 200 | 7 ms, en menos de un minuto |

- **Con 2.600 usuarios, PostgreSQL llega a su límite** (1,39 de 1,40) en el último escalón. La API no es el límite: p90 de 0,46 de su 1,20.
- **Con la misma carga que la segunda medición** (unas 475 peticiones por segundo, cerca de 1.850 usuarios), el p95 es de 6 ms.
- **La lista con los campos nuevos** cuesta unos 0,1 ms más: 0,88 ms contra 0,78 ms, sin consultas de más por tarjeta.
- **El filtro por marca** usa `idx_product_brand_id` y se ejecuta en 1 ms.
- **La tira de las líneas** sale de la caché: no aparece entre las consultas que gastan la base.

### Conclusión: el KVM 4 sigue alcanzando

1. **En el pico de 1.200 usuarios, el p95 pasa de 4 a 5,7 ms.** Supera el 20 % que pedía la [especificación](../12-ux-ui/catalog-redesign.md#carga-con-k6), con razón conocida: cada visita hace un 37 % más de peticiones. Con la misma carga, la respuesta es casi igual.
2. **El KVM 4 atiende 2.600 usuarios cumpliendo las metas.** El margen es menor que en la segunda medición: la base se acaba justo en el máximo de la prueba.
3. **Cada función nueva que se mida desde ahora** se compara con esta medición.

### Siguientes pasos

- **Planear la consulta de la lista** cuesta 3 ms y ejecutarla, 0,9 ms (ya pasaba antes de la entrega E). Si el catálogo crece o hace falta un plan más pequeño, es lo siguiente que se optimiza: planes genéricos o un SQL más simple.
- Antes de cambiar algo de la búsqueda, medir con `pg_stat_statements`: un cambio que parece pequeño puede llevarse la base.

---

## Cuarta medición: el carrito

**Fecha:** 2026-12-14. **Versión:** `main` del monorepo con las cajas en vivo, más la rama `test/cart-load` con las pruebas. **Ambiente:** el mismo equipo y el reparto del KVM 4 (PostgreSQL 1,40, API 1,20, tiempo real 0,60 y worker 0,40). Lo que se mide y con qué meta está en [Carga del carrito](#carga-del-carrito).

| Prueba | Resultado | En corto |
|--------|-----------|----------|
| `K6-06`, la última caja | **Pasa** en caliente, con el arreglo | Siempre se apartan exactamente 10 cajas. Antes del arreglo hubo un `503` en una de 3 corridas; con la API recién arrancada siguen saliendo |
| Catálogo con sesión y carrito | **Pasa** | 2.600 usuarios sin errores. El p95 sube más de un 20 %, por una razón probable |
| `K6-07`, solo el stock | **No pasa** | El cambio se ve en 21 ms (p95), pero 87 de 1.050 conexiones se cayeron al entrar |

### La última caja

500 clientes piden 1 caja a la vez de una presentación con 10:

| Corrida | Apartadas | `409` sin cajas | `503` | Mediana | p95 |
|---------|----------:|----------------:|------:|--------:|----:|
| API recién arrancada (ensayo corto) | 10 | 400 | **90** | 4,6 s | — |
| 1 | 10 | 489 | **1** | 2,2 s | 3,5 s |
| 2 | 10 | 490 | 0 | 1,8 s | 3,1 s |
| 3 | 10 | 490 | 0 | 1,8 s | 2,7 s |

- **Nunca se apartó una caja de más** (`RNF-CON-01`), ni con la API recién arrancada. Ningún `409` fue por esperar demasiado.
- **El `503` sale** cuando una petición no consigue en 3 segundos una de las 10 conexiones que la API tiene a la base. Las conexiones se ocupan por dos razones distintas:
  - **La fila por el producto:** todos esperaban el turno de la misma presentación, también los que ya no iban a encontrar cajas. Se corrigió el mismo día.
  - **La API recién arrancada:** llega al tope de su CPU (1,20) y cada petición retiene su conexión más tiempo. Sigue pendiente.

**El arreglo:** antes de hacer la fila se mira, sin bloquear, si quedan cajas. Si está agotado, se responde de una vez ([cart.md](../12-ux-ui/cart.md#cómo-se-aparta-sin-equivocarse)). En una corrida en frío, los que hicieron la fila pasaron de 418 a 19.

| API | `503` por corrida, antes | `503` por corrida, con el arreglo | Mediana, antes | Mediana, con el arreglo |
|-----|-------------------------:|----------------------------------:|---------------:|------------------------:|
| En caliente | 1, 0 y 0 | **0, 0 y 0** | 1,8 a 2,2 s | **0,7 a 1,1 s** |
| Recién arrancada | 62, 81, 64 y 82 | 129, 105, 122 y 114 | 5,2 a 5,8 s | 4,8 a 5,5 s |
| Recién arrancada, con 4 CPU | 0 | 0 | 2,2 s | 1,5 s |
| Tras 3 minutos de uso suave (50 usuarios) | Sin medir | **0** | — | 2,2 s |

- **En todas las corridas se apartaron exactamente 10 cajas.**
- **En frío el arreglo no ayuda:** salen incluso más `503`, y no se investigó por qué. Con más CPU no sale ninguno, con o sin el arreglo, así que el límite es la CPU y no la fila.
- **Qué hacer con el arranque** se decide al armar el despliegue, junto con las conexiones en vivo, que se caen por lo mismo. La propuesta es calentar cada servicio antes de mandarle clientes. Mientras tanto, se despliega en horas tranquilas (por confirmar).

### Catálogo con sesión y carrito

El estrés de la tercera medición, de 200 a 2.600 usuarios, dos veces seguidas con los mismos datos: el catálogo sin sesión y la mezcla con clientes (sesión, cajas de su agencia y un 15 % de visitas armando el carrito).

| | Solo catálogo | Con sesión y carrito |
|---|---:|---:|
| Peticiones | 398.210 | 377.952 |
| p95 de la API | 3 ms | **4 ms** |
| p95 de la búsqueda | 9 ms | **11 ms** |
| p95 del carrito | — | **13 ms** |
| Errores | 0 % | **0 %** |
| CPU máxima de la API (de 1,20) | 0,70 | 0,89 |
| CPU máxima de PostgreSQL (de 1,40) | 0,59 | 0,68 |

p95 de la API por número de usuarios:

| Usuarios | Solo catálogo | Con sesión y carrito |
|---------:|--------------:|---------------------:|
| 1.300 | 2,7 ms | 3,6 ms |
| 2.350 | 2,6 ms | 4,0 ms |
| 2.500 | 2,8 ms | 4,1 ms |
| 2.600 | 3,4 ms | 4,9 ms |
| De vuelta en 200 | 5,0 ms | 6,2 ms |

- **En esos escalones el p95 sube entre un 24 y un 54 %,** más del 20 % acordado, pero son de 0,9 a 1,5 ms. La diferencia aparece desde los 200 usuarios y no se dispara con la carga, así que parece un costo fijo: revisar la sesión y la agencia en cada petición. No se midió por separado.
- **51 cambios del carrito respondieron `409`,** porque no alcanzaban las cajas. Es lo esperado.
- **El catálogo solo salió mejor que en la tercera medición:** con 2.600 usuarios, 3,4 ms contra 557 ms, y la base no llegó a su límite. No se investigó por qué; por eso la mezcla se compara con la corrida del mismo día.

### Stock en vivo

1.000 conexiones mirando cajas y 50 clientes apartándolas, durante 20 minutos:

| Qué | Mediana | p95 | Máximo |
|-----|--------:|----:|-------:|
| Desde que se aparta hasta que otro equipo ve las cajas | 13 ms | **21 ms** | 798 ms |
| Reparto a las demás conexiones | 1 ms | 2 ms | 93 ms |
| Guardar el cambio | — | 18 ms | — |

- **No se perdió ningún cambio** de 10.261, y llegaron 562.007 mensajes. La meta de 3 segundos (`RNF-TRE-03`) se cumple con mucho margen.
- **Se cayeron 87 conexiones, todas entre los segundos 14 y 20,** mientras entraba la gente. El tiempo real estaba recién arrancado y al tope de su CPU (0,60), y no alcanzó a revisar las sesiones en los 3 segundos que espera por la base. El resto de la prueba corrió con 963 conexiones, porque k6 no se reconecta.
- **Se comprobó con dos corridas cortas:** con el servicio en caliente no se cayó ninguna; recién reiniciado, 21.
- **En la web el efecto debería ser pequeño,** porque se reconecta sola desde 1 segundo después. Falta verlo en QA: en cada despliegue el servicio arranca en frío y todos se reconectan a la vez.
- **Ya en marcha gasta poco:** 0,07 CPU de mediana y 534 MB de 1,5 GB.
- **Los avisos no frenan la base.** En las 4.800 muestras de los 20 minutos, la espera por `NOTIFY` apareció 7 veces; en la mezcla, 5 de 5.750. El [ADR-016](../05-architecture/decisions/ADR-016-realtime-event-delivery.md) se mantiene.

### Conclusión

1. **El KVM 4 aguanta el catálogo con el carrito** hasta 2.600 usuarios, con las metas de tiempo cumplidas.
2. **La última caja ya no da `503` en caliente.** `K6-06` se repite en QA.
3. **La API y el tiempo real son frágiles solo al arrancar,** porque se quedan sin CPU. Se resuelve una vez para los dos, al armar el despliegue.

---

## Pruebas de ruptura (11 dic)

Una campaña para **romper** la API, no para medirla: logins desde muchas IPs, entradas abusivas y caídas a propósito (Docker). Corrió en el proyecto aislado `distrialdana-loadtest` con los límites del **KVM 2** (API 0,70 CPU y 2 GB, PostgreSQL 0,50 CPU), así que el quiebre llega antes que en el plan recomendado. Los scripts y el informe están en `pruebas-ruptura/2026-12-11/` del monorepo; los resultados crudos (unos 97 MB de series de k6) se quedan fuera del repositorio.

### Qué se encontró

| Hallazgo | Severidad | Qué pasaba |
|----------|-----------|------------|
| F-01 | Crítico | Unos 12 logins por segundo desde IPs distintas tomaban las 10 conexiones de la base mientras calculaban Argon2. Se caía también el catálogo: p95 de 30 s y casi la mitad sin respuesta desde ~52 req/s en total. La memoria de la API llegó a 1,78 de 2 GB |
| F-02 | Alto | Si la API moría (un crash, un OOM), quedaba caída: Compose no tenía política de reinicio |
| F-03 | Alto | El correo del registro salía dentro de la transacción: sin servidor de correo, `500` y el registro se deshacía; sin timeouts, un servidor que no contesta dejaba la petición colgada con una conexión tomada |
| F-04 | Medio | Con la base caída, cada petición esperaba 30 s por una conexión y terminaba en `500` |
| F-05 | Bajo | El exportador de métricas no tenía destino: un `ERROR` por minuto y ninguna métrica del pool |
| F-06 | Bajo | `?size=abc` respondía "el cuerpo no es JSON válido" |
| F-07 | Bajo | Las validaciones sin mensaje propio respondían en inglés |
| F-08 | Bajo | Un `%2F` en la ruta recibía la página de error HTML de Tomcat |

Lo que ya estaba bien: el límite de 20 intentos por IP del login (9.273 de 9.279 peticiones de una sola IP recibieron `429` antes de calcular el hash), las entradas abusivas (JSON roto, 3.000 niveles de anidación, 1 MB de contraseña, inyección SQL en `q`, JWT con `alg=none`...), y la API con la CPU recortada a 0,25.

### Qué se cambió

- **F-01:** un tope de peticiones de autenticación a la vez, antes de tocar la base (`503 service_busy` con `Retry-After`), y el Argon2 del login entre dos transacciones cortas, sin conexión tomada ([authentication.md](../07-api/authentication.md#tope-de-peticiones-de-autenticación)).
- **F-02:** `restart: unless-stopped` y healthcheck ([environments.md](../10-devops/environments.md#reinicio-y-salud-de-los-contenedores)).
- **F-03:** los correos con código salen después del commit, en otro hilo y con timeouts de 5 s ([authentication.md](../07-api/authentication.md#registro-y-activación)).
- **F-04:** Hikari se rinde en 3 s y la respuesta es `503 service_unavailable` con `Retry-After: 5`.
- **F-05 a F-08:** métricas por OTLP solo si se prenden ([observability.md](../13-operations/observability.md#métricas)), `invalid_parameter`, mensajes de validación en español y Problem Details también para lo que Tomcat rechaza ([guidelines.md](../07-api/guidelines.md#errores)).

### Resultados después

**Solo login, cada petición desde una IP distinta.** Escalones de 2 minutos:

| Escalón | Antes: p95 | Antes: errores | Después: p95 | Después |
|--------:|-----------:|---------------:|-------------:|---------|
| 10 req/s | 39 ms | 0 % | 44 ms | Todas atendidas |
| 20 req/s | 30 s | 24 % sin respuesta | 1,4 s | Atiende ~12 por segundo; las demás, `503` en menos de 1,5 s |
| 40 req/s | 30 s | 96 % sin respuesta | 1,4 s | Igual: nada se cuelga |
| Vuelta a 2 | 30 s | 82–100 % | 45 ms | Se recupera al instante |

**La mezcla (85 % catálogo y 15 % login con IPs distintas) contra el catálogo solo**, con los mismos escalones. p95 del catálogo:

| Escalón (total) | Antes | Después, tope 4 | Después, tope 1 | Catálogo solo, sin logins |
|----------------:|------:|----------------:|----------------:|--------------------------:|
| 20 | 12 ms | 13 ms | 14 ms | 14 ms |
| 40 | 11 ms | 11 ms | 11 ms | 12 ms |
| 80 | 23 s (no llega a 80) | 224 ms | **25 ms** | 10 ms |
| 160 | 30 s, 48 % de errores | 8,5 s | 8,8 s | 3,3 s |

- **Con tope 1, el login ya no le quita capacidad al catálogo:** el quiebre es el mismo que sin logins. Con tope 4, los hashes se comían la CPU de la API. Por eso el tope quedó en 1: un hash tarda unos 50 ms, así que caben unos 20 logins por segundo.
- **El quiebre que queda es del plan, no del login:** el catálogo solo se rompe hacia 130 req/s, con PostgreSQL al tope de sus 0,50 CPU. Es el mismo límite por el que se descartó el KVM 2 ([primera medición](#primera-medición-catálogo)); en el reparto del KVM 4 la base tiene 1,40.
- **Se recupera solo:** al bajar la carga, unos 30 s después el p95 vuelve a 12 ms. Es lo que tardan en vencer las peticiones que estaban en cola.
- La memoria de la API se quedó en 1,75 GB de 2 GB durante toda la mezcla, incluso en los escalones bajos: es el heap de la JVM, que no se devuelve. No hubo OOM ni reinicios.

**Caídas, con 10 req/s de fondo:**

| Falla | Antes | Después |
|-------|-------|---------|
| PostgreSQL apagado 60 s | Cada petición esperaba 30 s y terminaba en `500` | `503` en 3 s durante la caída y de vuelta en ~10 s después de arrancarla. Una petición dio `500`: estaba a mitad de consulta cuando se apagó, y falló también el rollback |
| `kill -9` al proceso de la API | Caída hasta arrancarla a mano | Vuelve sola y queda sana en 36 s |

**Entradas abusivas:** el registro válido responde `202` sin servidor de correo, y el aviso queda en el log sin el correo ni el código. Veinte registros a la vez con el mismo correo dan una sola cuenta y la misma respuesta para todos. `?size=abc` y un UUID mal escrito responden `invalid_parameter` con el nombre del parámetro, la contraseña de 1 MB responde en español ("el tamaño debe estar entre…"), y el `%2F` responde Problem Details. Sin `HttpExporter` en el log.

### Lo que no se probó

- Las rutas con sesión (panel, clientes, archivos): el ambiente de carga no sembraba usuarios. Desde el 14 de diciembre siembra clientes, y el carrito ya se midió ([cuarta medición](#cuarta-medición-el-carrito)).
- Un servidor de correo que acepta la conexión y no contesta: los timeouts de 5 s están configurados, pero no se inyectó.
- La latencia de la base (Toxiproxy) y las caídas del tiempo real y del worker.

---

## Pendiente

| Tema | Estado |
|------|--------|
| Arranque en frío: `503` en la API y conexiones en vivo que se caen | Al armar el despliegue: calentar los servicios antes de mandarles clientes, y comprobarlo en QA con la web reconectándose |
| Uso real: usuarios simultáneos y horarios de mayor uso | Por confirmar con la gerencia |
| Tamaño real del catálogo | Por confirmar con el reporte del ERP |
| Meta de stock visible y si la búsqueda se mide en el servidor o en la página | Por confirmar |
| Pruebas desde fuera, a través de Cloudflare, cuando exista el VPS | Antes de abrir al público, con permiso del proveedor (por confirmar) |
