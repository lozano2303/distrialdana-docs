# Secuencia: inicio de sesión, renovación y tiempo real

> Cómo entra un usuario desde la web o la app, cómo se renueva el token sin pedir la contraseña otra vez y cómo abre la conexión de tiempo real.
>
> **Sale de:** [authentication.md](../../07-api/authentication.md), [realtime.md](../../07-api/realtime.md), [ADR-006](../../05-architecture/decisions/ADR-006-authentication.md) y [01-security.yaml](../../07-api/contracts/01-security.yaml).

---

## Web: entrar, recargar y conectarse

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant W as Web
    participant A as API (security)
    participant DB as PostgreSQL
    participant RT as Tiempo real

    U->>W: correo y contraseña
    W->>A: POST /auth/login (X-Requested-With)
    A->>DB: busca el usuario, revisa bloqueo y Argon2
    alt credenciales malas
        A-->>W: 401 invalid_credentials (cuenta el intento)
    else cuenta bloqueada
        A-->>W: 423 account_locked + Retry-After
    else bien
        A->>DB: crea la sesión y guarda el hash del token de renovación
        A-->>W: 200 token de acceso (15 min)<br/>+ cookie HttpOnly con el de renovación
    end
    Note over W: el token de acceso vive solo en memoria

    U->>W: recarga la página
    W->>A: POST /auth/refresh (cookie + X-Requested-With)
    A->>DB: valida el hash y lo cambia por uno nuevo
    alt token de renovación ya usado
        A->>DB: revoca la sesión completa (posible robo)
        A-->>W: 401
    else válido
        A-->>W: 200 token de acceso nuevo + cookie nueva
    end

    W->>RT: WebSocket + STOMP CONNECT (Authorization en el frame)
    RT->>DB: valida token y sesión
    RT-->>W: CONNECTED (latidos cada 10 s)
    W->>RT: SUBSCRIBE /user/queue/notifications
```

---

## App de campo

Igual que la web, con dos diferencias:

```mermaid
sequenceDiagram
    autonumber
    participant App as App de campo
    participant SS as Almacenamiento seguro<br/>(expo-secure-store)
    participant A as API (security)

    App->>A: POST /auth/login (X-Client-Type: field-app)
    A-->>App: token de acceso + token de renovación en el cuerpo
    App->>SS: guarda el token de renovación
    Note over App,SS: al abrir la app otra vez
    App->>SS: lee el token de renovación
    App->>A: POST /auth/refresh (X-Client-Type: field-app)
    A-->>App: tokens nuevos en el cuerpo
    App->>SS: reemplaza el token guardado
```

---

| Regla | Valor |
|-------|-------|
| Token de acceso | 15 minutos, en memoria |
| Token de renovación | 7 días, cambia en cada uso; la sesión dura máximo 30 días |
| Bloqueo | 5 fallos en 15 minutos bloquean la cuenta 15 minutos |
| Google | `POST /auth/google` con el token de identidad; la API lo valida y sigue igual desde el paso de crear la sesión |
| El token en el tiempo real | Va en el `CONNECT` de STOMP, nunca en la URL |
