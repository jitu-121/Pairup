const express = require("express");
const { userAuth } = require("../middlewares/auth");
const Chat = require("../models/chat");
const ConnectionRequest = require("../models/connectionRequest");

const chatRouter = express.Router();

async function verifyAcceptedConnection(userA, userB) {
  const connection = await ConnectionRequest.findOne({
    status: "accepted",
    $or: [
      { fromUserId: userA, toUserId: userB },
      { fromUserId: userB, toUserId: userA },
    ],
  });
  return Boolean(connection);
}

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { targetUserId } = req.params;

    const isConnected = await verifyAcceptedConnection(userId, targetUserId);
    if (!isConnected) {
      return res
        .status(403)
        .json({ message: "You can only chat with accepted connections" });
    }

    let chat = await Chat.findOne({
      participants: { $all: [userId, targetUserId] },
    }).populate("messages.senderId", "firstName lastName photoUrl");

    if (!chat) {
      chat = new Chat({
        participants: [userId, targetUserId],
        messages: [],
      });
      await chat.save();
    }

    res.json({ data: chat });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = chatRouter;
