const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Chat = require("../models/chat");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");

function parseCookies(cookieHeader = "") {
  return cookieHeader.split(";").reduce((acc, part) => {
    const [key, ...rest] = part.trim().split("=");
    if (key) acc[key] = decodeURIComponent(rest.join("="));
    return acc;
  }, {});
}

function getRoomId(userIdA, userIdB) {
  return [userIdA.toString(), userIdB.toString()].sort().join("_");
}

async function isConnected(userA, userB) {
  const match = await ConnectionRequest.findOne({
    status: "accepted",
    $or: [
      { fromUserId: userA, toUserId: userB },
      { fromUserId: userB, toUserId: userA },
    ],
  });
  return Boolean(match);
}

// Track active socket count per userId
const onlineUserSockets = new Map();

function getOnlineUserIds() {
  return Array.from(onlineUserSockets.keys());
}

function initializeSocket(httpServer, corsOriginFn) {
  const io = new Server(httpServer, {
    cors: {
      origin: corsOriginFn,
      credentials: true,
    },
  });

  // Authenticate socket via the JWT cookie
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie);
      const token = cookies.token;
      if (!token) {
        return next(new Error("Authentication required"));
      }
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "Pairup@777"
      );
      const user = await User.findById(decoded._id).select(
        "firstName lastName photoUrl"
      );
      if (!user) {
        return next(new Error("User not found"));
      }
      socket.user = user;
      next();
    } catch {
      next(new Error("Invalid session token"));
    }
  });

  io.on("connection", (socket) => {
    const uid = socket.user._id.toString();
    onlineUserSockets.set(uid, (onlineUserSockets.get(uid) || 0) + 1);
    io.emit("presenceUpdate", getOnlineUserIds());

    socket.on("joinChat", async ({ targetUserId }) => {
      try {
        if (!targetUserId) return;
        const allowed = await isConnected(socket.user._id, targetUserId);
        if (!allowed) return;
        const roomId = getRoomId(socket.user._id, targetUserId);
        socket.join(roomId);
      } catch (err) {
        console.error("joinChat error:", err.message);
      }
    });

    socket.on("typing", ({ targetUserId }) => {
      if (!targetUserId) return;
      const roomId = getRoomId(socket.user._id, targetUserId);
      socket.to(roomId).emit("userTyping", { userId: uid });
    });

    socket.on("stopTyping", ({ targetUserId }) => {
      if (!targetUserId) return;
      const roomId = getRoomId(socket.user._id, targetUserId);
      socket.to(roomId).emit("userStoppedTyping", { userId: uid });
    });

    socket.on("sendMessage", async ({ targetUserId, text }) => {
      try {
        const trimmed = typeof text === "string" ? text.trim() : "";
        if (!targetUserId || !trimmed) return;

        const allowed = await isConnected(socket.user._id, targetUserId);
        if (!allowed) return;

        let chat = await Chat.findOne({
          participants: { $all: [socket.user._id, targetUserId] },
        });
        if (!chat) {
          chat = new Chat({
            participants: [socket.user._id, targetUserId],
            messages: [],
          });
        }

        chat.messages.push({
          senderId: socket.user._id,
          text: trimmed,
        });
        await chat.save();

        const savedMsg = chat.messages[chat.messages.length - 1];
        const roomId = getRoomId(socket.user._id, targetUserId);

        io.to(roomId).emit("messageReceived", {
          _id: savedMsg._id,
          text: savedMsg.text,
          createdAt: savedMsg.createdAt,
          senderId: {
            _id: socket.user._id,
            firstName: socket.user.firstName,
            lastName: socket.user.lastName,
            photoUrl: socket.user.photoUrl,
          },
        });
      } catch (err) {
        console.error("sendMessage error:", err.message);
      }
    });

    socket.on("disconnect", () => {
      const nextCount = (onlineUserSockets.get(uid) || 1) - 1;
      if (nextCount <= 0) {
        onlineUserSockets.delete(uid);
      } else {
        onlineUserSockets.set(uid, nextCount);
      }
      io.emit("presenceUpdate", getOnlineUserIds());
    });
  });

  return io;
}

module.exports = initializeSocket;
