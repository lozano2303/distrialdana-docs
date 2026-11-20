# ADR-010 — Tiempo real con WebSocket y STOMP

- **Fecha:** 2026-11-20
- **Estado:** Aceptada
- **Autor:** Cristofer Lozano

---

## Contexto

El chat de cada cotización necesita mensajes de ida y vuelta al instante (`HU-QUO-008`, `RNF-TRE-01`). El stock disponible y los avisos dentro de la plataforma también deben llegar sin recargar (`RNF-TRE-03`).

---

## Decisión

**Decidimos:** usar **WebSocket con STOMP** en el proceso de tiempo real, con el soporte de Spring:

| Pieza | Cómo |
|-------|------|
| Conexión | WebSocket directo, sin SockJS. Si algún proxy de la empresa bloquea WebSocket, se agrega SockJS como respaldo |
| Intermediario | El intermediario simple de Spring, en memoria |
| Autenticación | El token de acceso viaja en el `CONNECT` de STOMP y se valida en el servidor con un interceptor. **Nunca** en la URL, para que no quede en los logs (`RNF-PRI-03`) |
| Canales | Uno por cotización para el chat; uno por usuario para los avisos; uno para los cambios de stock |
| Permisos | Solo el cliente de la cotización y el asesor que la atiende se pueden suscribir a su chat |

**Por qué:** el chat es de ida y vuelta, y STOMP da canales y suscripciones sin inventar un protocolo. Desde el navegador no se pueden mandar encabezados al abrir la conexión, así que la autenticación va dentro de STOMP. El equipo ya usó este enfoque en el proyecto anterior.

---

## Alternativas evaluadas

| Alternativa | A favor | En contra | Por qué no |
|-------------|---------|-----------|------------|
| WebSocket + STOMP | Ida y vuelta; canales; soporte de Spring; experiencia previa | El intermediario en memoria sirve para un solo proceso | — (elegida) |
| Eventos del servidor (SSE) + REST | Más simple; pasa mejor por proxies | Solo del servidor al cliente | El chat quedaría en dos canales |
| Consultar cada pocos segundos | Lo más simple | Lento y con carga innecesaria | No cumple `RNF-TRE-01` |

---

## Consecuencias

**Positivas:**
- El chat, el stock y los avisos comparten una sola conexión por usuario.

**Negativas o costos:**
- Con el intermediario en memoria solo puede correr **un** proceso de tiempo real. Si se necesitan varios se cambia por un intermediario externo; eso se decide con las pruebas de carga (`RNF-REN-04`).
- Si la conexión se cae, el cliente debe reconectarse y pedir lo que se perdió; los mensajes del chat quedan guardados igual (`RNF-TRE-02`).

**Documentos afectados:**
- [overview.md](../overview.md)
