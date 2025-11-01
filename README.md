# Slack-like Chat (Node.js + Socket.IO + Next.js)

## Requisitos cumplidos
- Autenticación simple por alias temporal (localStorage).
- Salas de chat: crear y unirse (general/soporte/random + personalizadas).
- Mensajería en tiempo real con Socket.IO.
- Presencia: listado de usuarios conectados por sala y eventos de conexión/desconexión.
- Indicador de escritura en tiempo real (“está escribiendo…”).
- Manejo básico de errores (nombre/sala/mensaje vacíos).
- `.env.example` en server y web.
- Documentación con pasos de ejecución.

## Estructura
```
chat-realtime-socketio/
├─ server/            # Node.js + Express + Socket.IO
└─ web/               # Next.js + socket.io-client
```

## Pasos de ejecución
1) Backend
```bash
cd server
npm install
npm run dev
```
2) Frontend
```bash
cd ../web
npm install
npm run dev
```
3) Abre `http://localhost:3000`, ingresa un alias, entra a una sala y prueba con 2+ pestañas o dispositivos.

## Eventos recomendados y usados
- Cliente → Servidor: `join-room`, `new-message`, `typing-start`, `typing-stop`
- Servidor → Cliente: `joined`, `new-message`, `typing-users`, `room-users`, `user-connected`, `user-disconnected`, `error-message`

## Producción
- Ajusta CORS y `NEXT_PUBLIC_SOCKET_URL`.
- Considera persistencia real (DB) y autenticación formal si lo llevas más allá del demo educativo.
