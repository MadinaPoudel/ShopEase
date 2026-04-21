import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { setIO } from "./io.js";

const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  setIO(io);

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));
    try {
      const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.user = payload;
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(socket.user.sub);
    socket.join(socket.user.role);

    socket.on("conversation:join", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("message:send", ({ conversationId, message }) => {
      io.to(conversationId).emit("message:new", message);
    });
  });
};

export default initSocket;
