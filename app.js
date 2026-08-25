require("dotenv").config();

const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");

const router = require("./route/route");
const messageRouter = require("./route/messageRoute");

const { initializeSocket } = require("./socket");

const app = express();
const server = http.createServer(app);

const PORT = 3000;

// ==================== CORS ====================

const io = new Server(server, {
  cors: {
    origin: "https://chat-frontend-plum-one.vercel.app",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// ==================== BODY PARSER ====================

app.use(
  express.json({
    limit: "4mb",
  })
);

// ==================== SOCKET.IO ====================

initializeSocket(server);

// ==================== ROUTES ====================

app.use("/api/auth", router);
app.use("/api/messages", messageRouter);

app.get("/api/status", (req, res) => {
  res.send("Server is live");
});

// ==================== MONGODB ====================
console.log(process.env.MONGO_URI)
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((error) => {
    console.log("MongoDB connection error:", error);
  });

// ==================== SERVER ====================

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});

module.exports = {
  app,
  server,
};