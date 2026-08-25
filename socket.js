const { Server } = require("socket.io");

const userSocketMap = {};
let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "https://chat-frontend-plum-one.vercel.app",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    console.log("User connected:", userId);

    if (userId) {
      userSocketMap[userId] = socket.id;

      io.emit("getOnlineUsers", Object.keys(userSocketMap));

      socket.on("disconnect", () => {
        console.log("User disconnected:", userId);

        delete userSocketMap[userId];

        io.emit("getOnlineUsers", Object.keys(userSocketMap));
      });
    }
  });

  return io;
};

module.exports = {
  initializeSocket,
  userSocketMap,
  getIO: () => io,
};