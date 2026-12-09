import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { ArrowLeft, Send } from "lucide-react";
import { api, API_BASE_URL } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  CornerTicks,
  EditorialButton,
  GhostNumber,
  Hairline,
  SectionTag,
} from "../components/EditorialPrimitives";

const FALLBACK_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjDWJp3jj9qzU2I-VHHBazKCizlOQKFofCT2NxVA_smXMdFuh1Nea6XQQ&s";

function formatTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function ChatPage() {
  const { targetUserId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [connections, setConnections] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [connectedSocket, setConnectedSocket] = useState(false);
  const [onlineIds, setOnlineIds] = useState([]);
  const [isTargetTyping, setIsTargetTyping] = useState(false);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const targetUser = connections.find((c) => c._id === targetUserId);
  const isTargetOnline = onlineIds.includes(targetUserId);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.getConnections();
        if (mounted) {
          setConnections(Array.isArray(res?.data) ? res.data : []);
        }
      } catch {
        // ignore sidebar failure
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setIsTargetTyping(false);
    (async () => {
      try {
        const res = await api.getChat(targetUserId);
        const list = Array.isArray(res?.data?.messages)
          ? res.data.messages
          : [];
        if (mounted) setMessages(list);
      } catch (err) {
        if (mounted) {
          showToast(err.message || "Unable to open chat", "error");
          navigate("/connections");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [targetUserId, navigate, showToast]);

  useEffect(() => {
    const socket = io(API_BASE_URL, {
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnectedSocket(true);
      socket.emit("joinChat", { targetUserId });
    });

    socket.on("disconnect", () => {
      setConnectedSocket(false);
    });

    socket.on("presenceUpdate", (ids) => {
      if (Array.isArray(ids)) setOnlineIds(ids);
    });

    socket.on("userTyping", ({ userId }) => {
      if (userId === targetUserId) setIsTargetTyping(true);
    });

    socket.on("userStoppedTyping", ({ userId }) => {
      if (userId === targetUserId) setIsTargetTyping(false);
    });

    socket.on("messageReceived", (newMsg) => {
      setIsTargetTyping(false);
      setMessages((prev) => {
        if (prev.some((m) => m._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [targetUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTargetTyping]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setText(val);
    if (!socketRef.current) return;

    socketRef.current.emit("typing", { targetUserId });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit("stopTyping", { targetUserId });
    }, 1200);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !socketRef.current) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socketRef.current.emit("stopTyping", { targetUserId });
    socketRef.current.emit("sendMessage", {
      targetUserId,
      text: trimmed,
    });
    setText("");
  };

  const targetName = targetUser
    ? [targetUser.firstName, targetUser.lastName].filter(Boolean).join(" ")
    : "Developer";

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-10 pt-6 md:pt-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 pb-5">
        <div className="flex items-center gap-4">
          <Link
            to="/connections"
            className="p-2 border border-[rgba(255,255,255,0.1)] hover:border-[#E8400C] text-[rgba(234,228,213,0.6)] hover:text-[#E8400C] transition-colors"
            title="Back to Connections"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <SectionTag index="03" label="DIRECT CHANNEL" />
            <h1 className="font-display text-3xl md:text-4xl font-black tracking-[-0.03em] mt-1">
              {targetName}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 ${
              isTargetOnline
                ? "bg-emerald-400"
                : connectedSocket
                ? "bg-[#E8400C]"
                : "bg-[rgba(234,228,213,0.25)]"
            }`}
          />
          <span className="micro-label">
            {isTargetTyping
              ? "TYPING..."
              : isTargetOnline
              ? "ONLINE NOW"
              : connectedSocket
              ? "CONNECTED"
              : "CONNECTING"}
          </span>
        </div>
      </div>

      <Hairline accent />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Connections Switcher (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col editorial-panel p-4 max-h-[68vh] overflow-y-auto">
          <span className="micro-label px-2 pb-3 border-b border-[rgba(255,255,255,0.07)]">
            CONNECTIONS ({connections.length})
          </span>
          <div className="mt-3 space-y-1.5">
            {connections.map((c) => {
              const active = c._id === targetUserId;
              const isOnline = onlineIds.includes(c._id);
              const name = [c.firstName, c.lastName].filter(Boolean).join(" ");
              return (
                <Link
                  key={c._id}
                  to={`/chat/${c._id}`}
                  className={`flex items-center gap-3 p-2.5 border transition-colors ${
                    active
                      ? "border-[#E8400C] bg-[#E8400C]/10"
                      : "border-transparent hover:border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.02)]"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={c.photoUrl || FALLBACK_AVATAR}
                      alt={name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_AVATAR;
                      }}
                      className="w-9 h-9 object-cover border border-[rgba(255,255,255,0.12)]"
                    />
                    {isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-400 border border-[#0a0a0a]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#EAE4D5] truncate">
                      {name}
                    </p>
                    <p className="text-[10px] text-[rgba(234,228,213,0.45)] truncate">
                      {(c.skills || []).slice(0, 2).join(" · ") || "Developer"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Main Chat Thread */}
        <section className="lg:col-span-8 relative editorial-panel flex flex-col h-[68vh] min-h-[440px]">
          <CornerTicks accent />

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <span className="micro-label">LOADING CHANNEL...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <GhostNumber value="00" className="text-6xl" />
                <p className="font-display text-2xl font-bold">
                  START THE CONVERSATION
                </p>
                <p className="text-xs text-[rgba(234,228,213,0.5)] max-w-xs">
                  Say hello to {targetUser?.firstName || "your connection"} and
                  share what you are building.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const senderId =
                  typeof msg.senderId === "object"
                    ? msg.senderId?._id
                    : msg.senderId;
                const isMine =
                  senderId &&
                  user?._id &&
                  senderId.toString() === user._id.toString();

                return (
                  <div
                    key={msg._id}
                    className={`flex flex-col ${
                      isMine ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[82%] sm:max-w-[70%] px-4 py-3 border ${
                        isMine
                          ? "border-[#E8400C]/60 bg-[#E8400C]/10 text-[#EAE4D5]"
                          : "border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)] text-[#EAE4D5]"
                      }`}
                    >
                      <p className="text-sm font-light leading-relaxed break-words">
                        {msg.text}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase tracking-[0.2em] text-[rgba(234,228,213,0.35)] mt-1.5">
                      {isMine ? "YOU" : targetUser?.firstName || "DEV"} ·{" "}
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                );
              })
            )}
            {isTargetTyping && (
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#E8400C]">
                <span className="h-1.5 w-1.5 bg-[#E8400C] animate-pulse" />
                <span>{targetUser?.firstName || "Developer"} is typing...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="border-t border-[rgba(255,255,255,0.08)] p-4 flex items-center gap-3 bg-[#0a0a0a]/60"
          >
            <input
              type="text"
              value={text}
              onChange={handleInputChange}
              placeholder={`Message ${targetUser?.firstName || "developer"}...`}
              maxLength={2000}
              className="flex-1 bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2.5 text-sm text-[#EAE4D5] placeholder:text-[rgba(234,228,213,0.3)] transition-colors"
            />
            <EditorialButton
              type="submit"
              variant="primary"
              disabled={!text.trim()}
              className="px-5 py-2.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </EditorialButton>
          </form>
        </section>
      </div>
    </div>
  );
}
