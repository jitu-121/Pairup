import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, ArrowRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EASE_EDITORIAL, fadeUp } from "../lib/motion";
import {
  CornerTicks,
  EditorialButton,
  GhostNumber,
  Hairline,
  SectionTag,
} from "../components/EditorialPrimitives";

const FALLBACK_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjDWJp3jj9qzU2I-VHHBazKCizlOQKFofCT2NxVA_smXMdFuh1Nea6XQQ&s";

export default function RequestsPage() {
  const [tab, setTab] = useState("received"); // "received" | "sent"
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const { setPendingRequestsCount } = useAuth();
  const { showToast } = useToast();

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [recRes, sentRes] = await Promise.all([
        api.getRequestsReceived(),
        api.getRequestsSent(),
      ]);
      const recList = Array.isArray(recRes?.data) ? recRes.data : [];
      const sentList = Array.isArray(sentRes?.data) ? sentRes.data : [];
      setReceived(recList);
      setSent(sentList);
      setPendingRequestsCount(recList.length);
    } catch (err) {
      showToast(err.message || "Failed to load requests", "error");
    } finally {
      setLoading(false);
    }
  }, [setPendingRequestsCount, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleReview = async (status, requestItem) => {
    if (busyId) return;
    setBusyId(requestItem._id);
    try {
      await api.reviewRequest(status, requestItem._id);
      setReceived((prev) => {
        const next = prev.filter((r) => r._id !== requestItem._id);
        setPendingRequestsCount(next.length);
        return next;
      });
      const senderName = requestItem.fromUserId?.firstName || "Developer";
      showToast(
        status === "accepted"
          ? `Connected with ${senderName}`
          : `Declined ${senderName}`
      );
    } catch (err) {
      showToast(err.message || "Could not process request", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleWithdraw = async (requestItem) => {
    const targetId = requestItem.toUserId?._id;
    if (!targetId || busyId) return;
    setBusyId(requestItem._id);
    try {
      await api.undoRequest(targetId);
      setSent((prev) => prev.filter((r) => r._id !== requestItem._id));
      showToast(`Withdrew request to ${requestItem.toUserId?.firstName || "developer"}`);
    } catch (err) {
      showToast(err.message || "Could not withdraw request", "error");
    } finally {
      setBusyId(null);
    }
  };

  const activeList = tab === "received" ? received : sent;

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-10 pt-8 md:pt-12">
      <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
        <GhostNumber
          value="02"
          className="text-[96px] md:text-[140px] absolute -top-6 right-0 opacity-30 hidden sm:block"
        />
        <div>
          <SectionTag index="02" label="CONNECTION QUEUE" />
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl md:text-6xl font-black tracking-[-0.03em] mt-3"
          >
            REQUESTS
          </motion.h1>
        </div>

        {/* Received / Sent Tabs */}
        <div className="flex items-center gap-6 relative z-10">
          <button
            type="button"
            onClick={() => setTab("received")}
            className={`text-[11px] uppercase tracking-[0.24em] pb-1.5 border-b-2 transition-colors cursor-pointer ${
              tab === "received"
                ? "text-[#EAE4D5] border-[#E8400C]"
                : "text-[rgba(234,228,213,0.45)] border-transparent hover:text-[#EAE4D5]"
            }`}
          >
            Received ({received.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("sent")}
            className={`text-[11px] uppercase tracking-[0.24em] pb-1.5 border-b-2 transition-colors cursor-pointer ${
              tab === "sent"
                ? "text-[#EAE4D5] border-[#E8400C]"
                : "text-[rgba(234,228,213,0.45)] border-transparent hover:text-[#EAE4D5]"
            }`}
          >
            Sent ({sent.length})
          </button>
        </div>
      </div>

      <Hairline accent />

      <div className="mt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-48 border border-[rgba(255,255,255,0.07)] bg-[rgba(255,255,255,0.02)] animate-pulse"
              />
            ))}
          </div>
        ) : activeList.length === 0 ? (
          <div className="relative editorial-panel p-12 text-center space-y-5 max-w-lg mx-auto my-8">
            <CornerTicks />
            <GhostNumber value="00" className="text-7xl block" />
            <h2 className="font-display text-3xl font-bold">
              {tab === "received" ? "NO PENDING REQUESTS" : "NO SENT REQUESTS"}
            </h2>
            <p className="text-sm text-[rgba(234,228,213,0.55)] font-light">
              {tab === "received"
                ? "When developers express interest in your profile, they will appear here for your review."
                : "Developers you connect with in the feed will appear here until they respond."}
            </p>
            <Link to="/" className="inline-block">
              <EditorialButton variant="primary">
                <span>Back to Discover</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </EditorialButton>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence>
              {activeList.map((req) => {
                const person =
                  tab === "received" ? req.fromUserId || {} : req.toUserId || {};
                const fullName = [person.firstName, person.lastName]
                  .filter(Boolean)
                  .join(" ");
                const skills = Array.isArray(person.skills) ? person.skills : [];

                return (
                  <motion.article
                    key={req._id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                    className="relative editorial-panel p-6 flex flex-col justify-between gap-6"
                  >
                    <CornerTicks />
                    <div className="flex gap-5 items-start">
                      <img
                        src={person.photoUrl || FALLBACK_AVATAR}
                        alt={fullName}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_AVATAR;
                        }}
                        className="w-20 h-20 object-cover border border-[rgba(255,255,255,0.14)] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-3xl font-bold tracking-[-0.02em] leading-[0.95]">
                          {fullName || "DEVELOPER"}
                        </h3>
                        {person.headline && (
                          <p className="text-xs text-[#EAE4D5]/75 mt-1">
                            {person.headline}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-1.5">
                          {person.age && (
                            <span className="micro-label text-[#E8400C]">
                              AGE {person.age}
                            </span>
                          )}
                          {person.gender && (
                            <span className="micro-label">{person.gender}</span>
                          )}
                        </div>
                        <p className="text-xs text-[rgba(234,228,213,0.6)] mt-3 line-clamp-2 leading-relaxed">
                          {person.about || "No bio provided."}
                        </p>
                      </div>
                    </div>

                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[rgba(255,255,255,0.07)]">
                        {skills.slice(0, 6).map((s, idx) => (
                          <span
                            key={`${s}-${idx}`}
                            className="px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] border border-[rgba(255,255,255,0.1)] text-[rgba(234,228,213,0.75)]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {tab === "received" ? (
                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <EditorialButton
                          variant="ghost"
                          disabled={busyId === req._id}
                          onClick={() => handleReview("rejected", req)}
                          className="py-3"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </EditorialButton>
                        <EditorialButton
                          variant="primary"
                          disabled={busyId === req._id}
                          onClick={() => handleReview("accepted", req)}
                          className="py-3"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept</span>
                        </EditorialButton>
                      </div>
                    ) : (
                      <div className="pt-2 flex items-center justify-between border-t border-[rgba(255,255,255,0.06)]">
                        <span className="micro-label text-[#E8400C]">
                          AWAITING RESPONSE
                        </span>
                        <EditorialButton
                          variant="ghost"
                          disabled={busyId === req._id}
                          onClick={() => handleWithdraw(req)}
                          className="py-2.5 px-4"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Withdraw</span>
                        </EditorialButton>
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
