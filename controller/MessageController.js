const Message = require("../model/Message");
const User = require("../model/User");
const cloudinary = require("../cloudinary.js");

const { getIO, userSocketMap } = require("../socket");

// ==========================================
// GET USERS FOR SIDEBAR
// ==========================================

const getUsersFromSidebar = async (req, res) => {
  try {
    const userId = req.user._id;

    const filteredUser = await User.find({
      _id: { $ne: userId },
    }).select("-password");

    const unseenMessages = {};

    const promises = filteredUser.map(async (user) => {
      const messages = await Message.find({
        senderId: user._id,
        recieverId: userId,
        seen: false,
      });

      if (messages.length > 0) {
        unseenMessages[user._id] = messages.length;
      }
    });

    await Promise.all(promises);

    res.status(200).json({
      success: true,
      users: filteredUser,
      unseenMessages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// ==========================================
// GET MESSAGES
// ==========================================

const getMessages = async (req, res) => {
  try {
    const { id: selectedUserId } = req.params;

    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        {
          senderId: myId,
          recieverId: selectedUserId,
        },
        {
          senderId: selectedUserId,
          recieverId: myId,
        },
      ],
    }).sort({ createdAt: 1 });

    await Message.updateMany(
      {
        senderId: selectedUserId,
        recieverId: myId,
      },
      {
        seen: true,
      }
    );

    res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// ==========================================
// MARK MESSAGE AS SEEN
// ==========================================

const markMessageAsSeen = async (req, res) => {
  try {
    const { id } = req.params;

    await Message.findByIdAndUpdate(id, {
      seen: true,
    });

    res.status(200).json({
      success: true,
      message: "Message marked as seen successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// ==========================================
// SEND MESSAGE
// ==========================================

const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;

    const recieverId = req.params.id;

    const senderId = req.user._id;

    let imageUrl;

    // ==========================
    // UPLOAD IMAGE
    // ==========================

    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);

      imageUrl = uploadResponse.secure_url;
    }

    // ==========================
    // CREATE MESSAGE
    // ==========================

    const newMessage = await Message.create({
      senderId,
      recieverId,
      text,
      image: imageUrl,
    });

    // ==========================
    // SEND SOCKET MESSAGE
    // ==========================

    console.log("userSocketMap:", userSocketMap);
    console.log("recieverId:", recieverId);

    const recieverSocketId =
      userSocketMap[recieverId.toString()];

    if (recieverSocketId) {
      const io = getIO();

      io.to(recieverSocketId).emit(
        "newMessage",
        newMessage
      );
    }

    // ==========================
    // RESPONSE
    // ==========================

    res.status(200).json({
      success: true,
      message: "Message sent successfully",
      newMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  markMessageAsSeen,
  getMessages,
  getUsersFromSidebar,
  sendMessage,
};