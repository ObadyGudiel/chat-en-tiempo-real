import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 4000;
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map(s => s.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error("Not allowed by CORS: " + origin));
  }
}));

const users = new Map();

const rooms = new Map();

const typingUsers = new Map();

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {

  socket.on("join-room", ({ name, room }) => {
    const cleanName = (name || "").trim();
    const cleanRoom = (room || "").trim();
    if (!cleanName || !cleanRoom) {
      socket.emit("error-message", "Nombre y sala son obligatorios.");
      return;
    }

    const prev = users.get(socket.id);
    if (prev?.room) {
      socket.leave(prev.room);
      if (rooms.has(prev.room)) {
        rooms.get(prev.room).delete(socket.id);
        if (rooms.get(prev.room).size === 0) rooms.delete(prev.room);
      }

      if (typingUsers.has(prev.room)) {
        typingUsers.get(prev.room).delete(prev.name);
        if (typingUsers.get(prev.room).size === 0) typingUsers.delete(prev.room);
      }
      io.to(prev.room).emit("user-disconnected", { name: prev.name });
      io.to(prev.room).emit("room-users", getRoomUsers(prev.room));
    }

    users.set(socket.id, { name: cleanName, room: cleanRoom });

    if (!rooms.has(cleanRoom)) rooms.set(cleanRoom, new Set());
    rooms.get(cleanRoom).add(socket.id);

    socket.join(cleanRoom);
    socket.emit("joined", { room: cleanRoom, name: cleanName });
    io.to(cleanRoom).emit("user-connected", { name: cleanName });
    io.to(cleanRoom).emit("room-users", getRoomUsers(cleanRoom));
  });

  socket.on("new-message", ({ room, name, text }) => {
    const msg = (text || "").trim();
    const r = (room || "").trim();
    const n = (name || "").trim();
    if (!msg || !r || !n) {
      socket.emit("error-message", "Mensaje/sala/nombre inválido.");
      return;
    }
    io.to(r).emit("new-message", {
      room: r,
      name: n,
      text: msg,
      timestamp: Date.now()
    });
  });

  socket.on("typing-start", ({ room, name }) => {
    const r = (room || "").trim();
    const n = (name || "").trim();
    if (!r || !n) return;
    if (!typingUsers.has(r)) typingUsers.set(r, new Set());
    typingUsers.get(r).add(n);
    io.to(r).emit("typing-users", Array.from(typingUsers.get(r)));
  });

  socket.on("typing-stop", ({ room, name }) => {
    const r = (room || "").trim();
    const n = (name || "").trim();
    if (!r || !n) return;
    if (!typingUsers.has(r)) return;
    typingUsers.get(r).delete(n);
    if (typingUsers.get(r).size === 0) typingUsers.delete(r);
    io.to(r).emit("typing-users", typingUsers.has(r) ? Array.from(typingUsers.get(r)) : []);
  });

  socket.on("disconnect", () => {
    const info = users.get(socket.id);
    if (info) {
      const { name, room } = info;
      if (rooms.has(room)) {
        rooms.get(room).delete(socket.id);
        if (rooms.get(room).size === 0) rooms.delete(room);
      }
      if (typingUsers.has(room)) {
        typingUsers.get(room).delete(name);
        if (typingUsers.get(room).size === 0) typingUsers.delete(room);
      }
      io.to(room).emit("user-disconnected", { name });
      io.to(room).emit("room-users", getRoomUsers(room));
      users.delete(socket.id);
    }
  });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

server.listen(PORT, () => {
  console.log(`> Socket.IO server on http://localhost:${PORT}`);
});

function getRoomUsers(room) {
  if (!rooms.has(room)) return [];
  return Array.from(rooms.get(room)).map(id => users.get(id)?.name).filter(Boolean);
}
