const express = require("express");

const {
  markMessageAsSeen,
  getMessages,
  sendMessage,
  getUsersFromSidebar,
} = require("../controller/MessageController");

const ProtectRoute = require("../middleware/auth");

const messageRouter = express.Router();

messageRouter.get(
  "/users",
  ProtectRoute,
  getUsersFromSidebar
);

messageRouter.get(
  "/:id",
  ProtectRoute,
  getMessages
);

messageRouter.put(
  "/mark/:id",
  ProtectRoute,
  markMessageAsSeen
);

messageRouter.post(
  "/send/:id",
  ProtectRoute,
  sendMessage
);

module.exports = messageRouter;