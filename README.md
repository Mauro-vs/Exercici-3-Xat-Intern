<p align="center">
  <img src="docs/banner.svg" alt="xarra — menys correus, més xarrar" width="100%">
</p>

<p align="center">
  <b>El chat interno del equipo, en tiempo real.</b><br>
  Un canal general, mensajes directos, archivos, emojis y un panel para quien manda.
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-1f1a16?style=flat-square&logo=react&logoColor=61dafb">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-1f1a16?style=flat-square&logo=vite&logoColor=ffd62e">
  <img alt="Socket.io" src="https://img.shields.io/badge/Socket.io-4-1f1a16?style=flat-square&logo=socketdotio&logoColor=white">
  <img alt="Express 5" src="https://img.shields.io/badge/Express-5-1f1a16?style=flat-square&logo=express&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose_9-1f1a16?style=flat-square&logo=mongodb&logoColor=47a248">
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-1f1a16?style=flat-square&logo=nodedotjs&logoColor=5fa04e">
</p>

> **xarrar** */ʃaˈrar/* · v. intr. — En valenciano: charlar, conversar sin prisa.
> Lo que hace un equipo cuando no tiene que escribirse correos de cuarenta respuestas.

---

## Índice

1. [Qué es esto](#-qué-es-esto)
2. [Capturas](#-capturas)
3. [Qué hace](#-qué-hace)
4. [Cómo funciona por dentro](#-cómo-funciona-por-dentro)
5. [Los 5 hooks, uno a uno](#-los-5-hooks-uno-a-uno)
6. [Ponerlo en marcha](#-ponerlo-en-marcha)
7. [Referencia: API y eventos](#-referencia-api-y-eventos)
8. [Estructura del proyecto](#-estructura-del-proyecto)
9. [Preguntas que te harán en la defensa](#-preguntas-que-te-harán-en-la-defensa)

---

## 💬 Qué es esto

**xarra** es el *Exercici 3* del módulo **Desenvolupament Web en Entorn Client** (2º DAW): una aplicación de chat interno para una empresa, hecha con **React + Vite** en el cliente y un backend propio con **Express, Socket.io y MongoDB**.

Son dos proyectos que viven juntos:

| Carpeta   | Qué es                                                         | Puerto |
| --------- | -------------------------------------------------------------- | ------ |
| `client/` | La app React: lo que ve el usuario                              | `5173` en desarrollo |
| `server/` | La API REST + el servidor de tiempo real + la conexión a Mongo. En producción también sirve la web | `3000` |

---

## 📸 Capturas

<table>
  <tr>
    <td colspan="2"><img src="docs/screenshots/general.png" alt="Canal general con una foto, un PDF y mensajes agrupados por autor"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/login.jpg" alt="Pantalla de inicio de sesión con el lema 'Menos correos. Más xarrar.'"></td>
    <td width="50%"><img src="docs/screenshots/privado-oscuro.png" alt="Chat privado en modo oscuro con doble check de visto"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/admin.png" alt="Panel de administración con estadísticas y gestión de roles"></td>
    <td width="50%"><img src="docs/screenshots/emojis.png" alt="Selector de emojis en castellano integrado en la caja de texto"></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/movil.png" alt="Vista móvil con la barra lateral compacta" width="260"><br>
  <sub>En móvil la barra lateral se queda en iconos · Capturas hechas con datos de ejemplo</sub>
</p>

---

## ✅ Qué hace

### Lo que pedía el enunciado

| Requisito                                    | Dónde está                                                    |
| -------------------------------------------- | ------------------------------------------------------------- |
| React + Vite                                 | `client/`                                                     |
| `useState`, `useEffect`, `useContext`, `useRef`, `useReducer` | [ver tabla de hooks](#-los-5-hooks-uno-a-uno) |
| React Router                                 | `client/src/App.jsx` + guardianes en `client/src/routes/`     |
| Context API para la sesión                   | `AuthContext.js` + `AuthProvider.jsx` + `hooks/useAuth.js`    |
| Componentes `Login`, `Register`, `Xat`, `MessageList`, `MessageInput`, `Users` | `client/src/components/` |
| Backend con `fetch`                          | Un único `apiFetch` en `client/src/api/client.js`             |
| Token en `localStorage`                      | `client/src/utils/storage.js`                                 |
| Socket.io en tiempo real                     | `server/src/socket/` + `client/src/hooks/useSocket.js`        |
| Historial en MongoDB                         | Modelo `Message` + `GET /api/messages/...`                    |
| Chat privado con un usuario                  | Una *sala* de Socket.io por usuario                           |

### Extras

- 🛡️ **Panel de administrador**: estadísticas, ranking de actividad y cambio de roles.
- ✓✓ **Visto / no visto** en privados y **contador de no leídos** por chat.
- `#` **Canal general** para todo el equipo, con el autor y su avatar en cada grupo de mensajes.
- 📎 **Imágenes y archivos** (PDF, Office, ZIP, TXT): vista previa antes de enviar y **Ctrl+V** para pegar capturas.
- 😊 **Emojis** con buscador en castellano, que se insertan donde está el cursor.
- 🟢 **Quién está en línea**, en tiempo real (aunque tengas varias pestañas abiertas).
- 🌗 **Modo oscuro** automático, diseño adaptable a móvil, *skeletons* de carga y página 404.

---

## 🧠 Cómo funciona por dentro

El cliente habla con el servidor por **dos canales**. `fetch` sirve para lo que es *pregunto y me respondes* (login, historial, subir un archivo). Socket.io es una conexión que se queda abierta para que el servidor pueda **empujar** mensajes sin que nadie se los pida.

```mermaid
flowchart LR
    subgraph C["🖥️ client · React"]
        A[AuthContext<br/>token en localStorage]
        X[Xat<br/>useReducer]
    end
    subgraph S["⚙️ server · Node"]
        R[Express<br/>API REST + JWT]
        IO[Socket.io<br/>salas por usuario]
        U[(uploads/)]
    end
    M[(MongoDB<br/>users · messages)]

    A -- "fetch + Bearer token" --> R
    X <-- "socket autenticado" --> IO
    R --> M
    IO --> M
    R --> U
```

### El viaje de un mensaje con foto

```mermaid
sequenceDiagram
    autonumber
    participant L as laura (React)
    participant API as Express
    participant IO as Socket.io
    participant DB as MongoDB
    participant P as pepe (React)

    L->>API: POST /api/uploads (FormData)
    API-->>L: { url, name, size, mimeType }
    L->>IO: emit("message:send", { to, text, attachment })
    IO->>IO: valida texto, destinatario y que el archivo exista
    IO->>DB: Message.create(...)
    IO-->>L: ack { ok: true }
    IO->>P: emit("message:new") a la sala de pepe
    IO->>L: emit("message:new") a la sala de laura
    P->>IO: emit("messages:seen") si tiene el chat abierto
    IO->>L: emit("messages:seen") → ✓✓
```

**La idea clave del chat privado:** al conectar, cada socket entra en una sala con su propio id (`socket.join(userId)`) y en la sala `general`. Mandar algo a alguien es simplemente `io.to(suId).emit(...)`. Mandar algo a todos es `io.to('general').emit(...)`.

---

## 🪝 Los 5 hooks, uno a uno

Cada hook está donde tiene sentido, no puesto por cumplir:

| Hook         | Dónde                                         | Para qué                                                                                                                                       |
| ------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `useState`   | `AuthForm`, `MessageInput`, `AdminDashboard`  | Valores de los formularios, errores, archivo elegido, estado de envío.                                                                         |
| `useEffect`  | `AuthProvider`, `Xat`, `useSocket`, `EmojiButton` | Validar el token al arrancar, cargar el historial al cambiar de chat, conectar el socket, y **limpiar** listeners al desmontar.            |
| `useContext` | `hooks/useAuth.js`                            | Cualquier componente lee `user`, `token`, `login()` o `logout()` sin pasarlos por props.                                                       |
| `useRef`     | `Xat`, `MessageList`, `MessageInput`, `EmojiButton` | Leer el chat abierto *actual* desde los listeners del socket (evita el *stale closure*), hacer scroll al último mensaje, insertar el emoji en el cursor, detectar clics fuera del selector. |
| `useReducer` | `Xat` + `reducers/chatReducer.js`             | Todo el estado del chat (usuarios, conectados, mensajes, no leídos) con 6 acciones puras y fáciles de probar.                                  |

> 💡 **El `useRef` que más se pregunta:** los listeners de Socket.io se registran **una vez** y se quedan con las variables de ese render. Si dentro usaras `activeChatId` directamente, siempre valdría lo mismo que cuando se registró. Con `activeChatIdRef.current` siempre lees el valor actual sin tener que volver a suscribirte.

---

## 🚀 Ponerlo en marcha

**Necesitas:** Node 22 o superior y MongoDB en local (o una URI de Atlas).

```bash
# Una sola vez: dependencias y configuración
npm run install:all
cp server/.env.example server/.env      # en Windows: copy server\.env.example server\.env
```

### Modo desarrollo (para programar)

```bash
npm run dev:server        # API + Socket.io en :3000
npm run dev:client        # React en :5173, con recarga al guardar
```

Vite hace de **proxy**: lo que va a `/api` y `/socket.io` lo reenvía al backend. El cliente siempre usa rutas relativas, así que no hace falta configurar ninguna URL.

### Modo "que entre todo el mundo" (un solo puerto)

```bash
npm run build             # compila React en client/dist
npm start                 # Express sirve la web, la API y el tiempo real en :3000
```

Al arrancar, el servidor te dice en qué direcciones está:

```text
Servidor en http://localhost:3000
En la red:   http://192.168.1.50:3000   ← esta es la que pasas a los demás
```

Cualquiera conectado a **tu misma red** (la WiFi de casa o la de clase) entra en esa dirección y se registra. Si los demás no pueden conectar, abre el puerto en el firewall de Windows (PowerShell como administrador):

```powershell
New-NetFirewallRule -DisplayName "xarra" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

> 🌍 **¿Desde fuera de tu red?** Como todo va por un solo puerto, basta con un túnel apuntando a él, por ejemplo `cloudflared tunnel --url http://localhost:3000` o `ngrok http 3000`. Te da una URL pública mientras tu PC esté encendido.

**Variables del servidor** (`server/.env`):

| Variable         | Ejemplo                                  | Para qué                                                    |
| ---------------- | ---------------------------------------- | ----------------------------------------------------------- |
| `PORT`           | `3000`                                   | Puerto de la web y la API                                   |
| `MONGO_URI`      | `mongodb://127.0.0.1:27017/xat_intern`   | Base de datos                                               |
| `JWT_SECRET`     | *una cadena larga y aleatoria*           | Firmar los tokens                                           |
| `JWT_EXPIRES_IN` | `7d`                                     | Caducidad de la sesión                                      |
| `CLIENT_URL`     | *(vacío)*                                | Solo si alojas el cliente en **otro** dominio (separados por comas) |

**Crear el primer administrador** (regístrate primero desde la web):

```bash
npm run make-admin -- tu_usuario
```

> 🧪 **Para probar el tiempo real en un solo PC:** abre una ventana normal y otra de incógnito con usuarios distintos. Dos pestañas normales comparten `localStorage` y serían el mismo usuario.

---

## 📡 Referencia: API y eventos

<details>
<summary><b>API REST</b> (todas las rutas menos register/login necesitan <code>Authorization: Bearer &lt;token&gt;</code>)</summary>

| Método  | Ruta                          | Qué hace                                               |
| ------- | ----------------------------- | ------------------------------------------------------ |
| `POST`  | `/api/auth/register`          | Crea la cuenta y devuelve `{ token, user }`            |
| `POST`  | `/api/auth/login`             | Inicia sesión y devuelve `{ token, user }`             |
| `GET`   | `/api/auth/me`                | Comprueba el token guardado                            |
| `GET`   | `/api/users`                  | Usuarios (menos tú) con sus mensajes sin leer          |
| `GET`   | `/api/messages/general`       | Últimos 200 mensajes del canal general                 |
| `GET`   | `/api/messages/:userId`       | Últimos 200 mensajes privados con ese usuario          |
| `POST`  | `/api/uploads`                | Sube un archivo (`multipart`, campo `file`, máx. 10 MB) |
| `GET`   | `/api/uploads/:file`          | Sirve el archivo (pública: el nombre es un uuid)       |
| `GET`   | `/api/admin/stats`            | 🛡️ Totales, conectados y el top 5 de los que más escriben |
| `GET`   | `/api/admin/users`            | 🛡️ Todos los usuarios con su actividad                 |
| `PATCH` | `/api/admin/users/:id/role`   | 🛡️ `{ role: "admin" \| "user" }`                       |

</details>

<details>
<summary><b>Eventos de Socket.io</b> (la conexión exige <code>auth: { token }</code>)</summary>

| Evento           | Dirección          | Datos                                   |
| ---------------- | ------------------ | --------------------------------------- |
| `message:send`   | cliente → servidor | `{ to: userId \| "general", text, attachment? }` + ack `{ ok, error? }` |
| `message:new`    | servidor → cliente | el mensaje guardado                     |
| `messages:seen`  | cliente → servidor | `{ from }`: he leído lo que me mandó    |
| `messages:seen`  | servidor → cliente | `{ by }`: han leído tus mensajes        |
| `users:online`   | los dos sentidos   | lista de ids conectados                 |

</details>

---

## 🗂️ Estructura del proyecto

```text
Exercici-3/
├── client/
│   └── src/
│       ├── api/          → un archivo por recurso; los componentes nunca hacen fetch directamente
│       ├── components/   → Login, Register, Xat, Users, MessageList, MessageInput, AdminDashboard…
│       ├── context/      → AuthContext + AuthProvider (la sesión)
│       ├── hooks/        → useAuth, useSocket
│       ├── reducers/     → chatReducer (el cerebro del chat)
│       ├── routes/       → ProtectedRoute, PublicOnlyRoute, AdminRoute
│       └── utils/        → storage (localStorage), format (fechas), files
└── server/
    └── src/
        ├── config/       → conexión a MongoDB y orígenes permitidos (CORS)
        ├── models/       → User, Message
        ├── controllers/  → la lógica de cada ruta
        ├── routes/       → URL → controlador
        ├── middleware/   → requireAuth, requireAdmin, subida de archivos
        ├── socket/       → autenticación, salas, eventos y usuarios en línea
        ├── scripts/      → make-admin
        └── utils/        → JWT y validación de archivos
```

---

## 🎓 Preguntas que te harán en la defensa

<details>
<summary><b>¿Por qué los archivos se suben con <code>fetch</code> y no por el socket?</b></summary>

Socket.io está pensado para mensajes pequeños y frecuentes. Un archivo de 8 MB bloquearía la conexión y todos los mensajes de detrás. Así que el archivo va por HTTP (multer lo guarda en disco) y por el socket solo viaja su URL.
</details>

<details>
<summary><b>¿Cómo sabe el servidor quién envía un mensaje por el socket?</b></summary>

Antes de aceptar la conexión, un middleware (`io.use`) verifica el JWT de `socket.handshake.auth.token` y guarda el usuario en `socket.data.user`. El `from` del mensaje sale de ahí y **nunca** de lo que mande el cliente, así que nadie puede escribir en nombre de otro.
</details>

<details>
<summary><b>Si le quito el admin a alguien, ¿sigue entrando con su token?</b></summary>

No. `requireAdmin` consulta el rol en MongoDB en cada petición en lugar de fiarse del token, que dura 7 días. Pierde el acceso al momento.
</details>

<details>
<summary><b>¿Y si alguien sube un <code>.html</code> con JavaScript?</b></summary>

Hay una lista blanca de tipos (imágenes, PDF, Office, ZIP, TXT), sin SVG ni HTML. Los archivos se guardan con un nombre `uuid` y la extensión la pone el servidor. Además se envían con la cabecera `X-Content-Type-Options: nosniff`, y al recibir un mensaje el servidor comprueba que el adjunto existe de verdad en `uploads/`.
</details>

<details>
<summary><b>¿Por qué un <code>useReducer</code> y no varios <code>useState</code>?</b></summary>

Porque el estado del chat cambia de seis formas distintas que dependen unas de otras. Por ejemplo, un mensaje nuevo puede acabar en la lista o sumar un no leído según qué chat tengas abierto. En un reducer esa lógica está en un solo sitio, es una función pura y se puede probar sin montar ningún componente.
</details>

<details>
<summary><b>¿Para qué sirve el <code>key={activeChatId}</code> en <code>MessageInput</code>?</b></summary>

Cuando cambia la `key`, React desmonta el componente y monta uno nuevo. Así, al cambiar de chat, el texto a medio escribir y el archivo elegido se limpian solos, sin escribir lógica de reseteo.
</details>

---

<p align="center">
  <sub>
    Hecho por <b>Mauro Valdés Sanjuan</b> · 2º DAW · IES L'Estació (Ontinyent) · curso 2026-27<br>
    <a href="https://github.com/Mauro-vs">github.com/Mauro-vs</a>
  </sub>
</p>
