import { useCallback, useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  X,
  Check,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { EASE_EDITORIAL, fadeUp } from "../lib/motion";
import {
  CornerTicks,
  EditorialButton,
  GhostNumber,
  Hairline,
  SectionTag,
} from "../components/EditorialPrimitives";
import DeveloperCard from "../components/DeveloperCard";

export default function FeedPage() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [exitDirection, setExitDirection] = useState(1);
  const [sending, setSending] = useState(false);
  const [lastSwiped, setLastSwiped] = useState(null);

  // Recommendation mode + Filters
  const [matchMode, setMatchMode] = useState("similar"); // "similar" | "complementary"
  const [showFilters, setShowFilters] = useState(false);
  const [skillFilter, setSkillFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});

  const { showToast } = useToast();
  const dragX = useMotionValue(0);
  const connectStampOpacity = useTransform(dragX, [20, 110], [0, 1]);
  const passStampOpacity = useTransform(dragX, [-110, -20], [1, 0]);

  const loadFeed = useCallback(
    async (
      targetPage = 1,
      append = false,
      filters = appliedFilters,
      mode = matchMode
    ) => {
      try {
        if (!append) setLoading(true);
        const res = await api.getFeed(targetPage, 10, { ...filters, mode });
        const list = Array.isArray(res?.data) ? res.data : [];
        setHasMore(list.length === 10);
        setUsers((prev) => (append ? [...prev, ...list] : list));
        setPage(targetPage);
      } catch (err) {
        showToast(err.message || "Failed to load feed", "error");
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, matchMode, showToast]
  );

  useEffect(() => {
    loadFeed(1, false, appliedFilters, matchMode);
  }, [loadFeed, appliedFilters, matchMode]);

  const currentUser = users[0];
  const nextUser = users[1];

  const handleAction = useCallback(
    async (status) => {
      if (!currentUser || sending) return;
      setSending(true);
      setExitDirection(status === "interested" ? 1 : -1);
      dragX.set(0);

      const target = currentUser;
      setUsers((prev) => prev.slice(1));

      try {
        await api.sendRequest(status, target._id);
        setLastSwiped(target);
        showToast(
          status === "interested"
            ? `Request sent to ${target.firstName}`
            : `Passed on ${target.firstName}`
        );

        if (users.length <= 3 && hasMore) {
          loadFeed(page + 1, true, appliedFilters);
        }
      } catch (err) {
        setUsers((prev) => [target, ...prev]);
        showToast(err.message || "Action failed", "error");
      } finally {
        setSending(false);
      }
    },
    [
      currentUser,
      sending,
      dragX,
      users.length,
      hasMore,
      page,
      appliedFilters,
      loadFeed,
      showToast,
    ]
  );

  const handleUndo = async () => {
    if (!lastSwiped || sending) return;
    setSending(true);
    try {
      await api.undoRequest(lastSwiped._id);
      setUsers((prev) => [lastSwiped, ...prev]);
      showToast(`Rewound ${lastSwiped.firstName}`);
      setLastSwiped(null);
    } catch (err) {
      showToast(err.message || "Could not undo", "error");
    } finally {
      setSending(false);
    }
  };

  const applyFilters = (e) => {
    e.preventDefault();
    setLastSwiped(null);
    setAppliedFilters({
      skill: skillFilter.trim(),
      gender: genderFilter,
      minAge: minAge.trim(),
      maxAge: maxAge.trim(),
    });
  };

  const clearFilters = () => {
    setSkillFilter("");
    setGenderFilter("");
    setMinAge("");
    setMaxAge("");
    setLastSwiped(null);
    setAppliedFilters({});
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.tagName === "SELECT"
      )
        return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleAction("ignored");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleAction("interested");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleAction]);

  const hasActiveFilters = Object.values(appliedFilters).some(Boolean);

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-10 pt-8 md:pt-12">
      {/* Header */}
      <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
        <GhostNumber
          value="01"
          className="text-[96px] md:text-[140px] absolute -top-6 right-0 opacity-30 hidden sm:block"
        />
        <div>
          <SectionTag index="01" label="SMART MATCHING FEED" />
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl md:text-6xl font-black tracking-[-0.03em] mt-3"
          >
            THE FEED
          </motion.h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 relative z-10">
          {/* Recommendation Mode Toggle */}
          <div className="flex border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.02)]">
            <button
              type="button"
              onClick={() => setMatchMode("similar")}
              className={`px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer ${
                matchMode === "similar"
                  ? "bg-[#E8400C] text-[#0a0a0a] font-medium"
                  : "text-[rgba(234,228,213,0.55)] hover:text-[#EAE4D5]"
              }`}
            >
              Similar Stack
            </button>
            <button
              type="button"
              onClick={() => setMatchMode("complementary")}
              className={`px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer ${
                matchMode === "complementary"
                  ? "bg-[#E8400C] text-[#0a0a0a] font-medium"
                  : "text-[rgba(234,228,213,0.55)] hover:text-[#EAE4D5]"
              }`}
            >
              Complementary
            </button>
          </div>

          {lastSwiped && (
            <EditorialButton
              variant="ghost"
              disabled={sending}
              onClick={handleUndo}
              className="px-4 py-2.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </EditorialButton>
          )}
          <EditorialButton
            variant={hasActiveFilters ? "primary" : "ghost"}
            onClick={() => setShowFilters((v) => !v)}
            className="px-4 py-2.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{hasActiveFilters ? "Filtered" : "Filters"}</span>
          </EditorialButton>
        </div>
      </div>

      <Hairline accent />

      {/* Collapsible Filter Bar */}
      <AnimatePresence>
        {showFilters && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            onSubmit={applyFilters}
            className="overflow-hidden"
          >
            <div className="mt-6 editorial-panel p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div>
                <label className="micro-label block mb-1.5">Skill</label>
                <input
                  type="text"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="e.g. React, Rust"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-1.5">Gender</label>
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="w-full bg-[#0a0a0a] border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                >
                  <option value="">Any</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="others">Others</option>
                </select>
              </div>
              <div>
                <label className="micro-label block mb-1.5">Min Age</label>
                <input
                  type="number"
                  min={18}
                  value={minAge}
                  onChange={(e) => setMinAge(e.target.value)}
                  placeholder="18"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-1.5">Max Age</label>
                <input
                  type="number"
                  min={18}
                  value={maxAge}
                  onChange={(e) => setMaxAge(e.target.value)}
                  placeholder="40"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div className="flex gap-2">
                <EditorialButton type="submit" variant="primary" className="flex-1 py-2.5 px-4">
                  Apply
                </EditorialButton>
                {hasActiveFilters && (
                  <EditorialButton
                    type="button"
                    variant="ghost"
                    onClick={clearFilters}
                    className="py-2.5 px-3"
                  >
                    Clear
                  </EditorialButton>
                )}
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Two-Column Editorial Stage on Desktop */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Telemetry Rail (Desktop) */}
        <div className="hidden lg:flex lg:col-span-4 flex-col gap-6 sticky top-24">
          <div className="relative editorial-panel p-6 space-y-5">
            <CornerTicks />
            <SectionTag label="MATCH CONTROLS" />
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.07)] pb-3">
                <span className="micro-label">PASS / IGNORE</span>
                <span className="px-2 py-0.5 text-[10px] border border-[rgba(255,255,255,0.15)] text-[#EAE4D5]">
                  ← LEFT
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.07)] pb-3">
                <span className="micro-label text-[#E8400C]">
                  CONNECT / INTERESTED
                </span>
                <span className="px-2 py-0.5 text-[10px] border border-[#E8400C]/60 text-[#E8400C]">
                  RIGHT →
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.07)] pb-3">
                <span className="micro-label">QUEUE BUFFER</span>
                <span className="font-display text-2xl font-bold text-[#EAE4D5]">
                  {String(users.length).padStart(2, "0")}
                </span>
              </div>
              {currentUser?.matchReason && (
                <div className="pt-1">
                  <span className="micro-label block mb-1">WHY THIS MATCH</span>
                  <span className="text-xs text-[#E8400C] uppercase tracking-[0.16em]">
                    {currentUser.matchReason}
                  </span>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-[rgba(234,228,213,0.45)] font-light leading-relaxed">
            Developers with overlapping skills are automatically ranked first.
            Use Undo if you change your mind on the last swipe.
          </p>
        </div>

        {/* Center / Right Card Stack */}
        <div className="lg:col-span-8 flex flex-col items-center lg:items-start">
          {loading ? (
            <div className="w-full max-w-[430px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] animate-pulse">
              <div className="aspect-[4/4.1] bg-[rgba(255,255,255,0.03)]" />
              <div className="p-6 space-y-4">
                <div className="h-4 w-2/3 bg-[rgba(255,255,255,0.05)]" />
                <div className="h-3 w-full bg-[rgba(255,255,255,0.04)]" />
                <div className="h-3 w-4/5 bg-[rgba(255,255,255,0.04)]" />
              </div>
            </div>
          ) : currentUser ? (
            <div className="w-full max-w-[430px] relative">
              <div className="absolute -inset-8 ambient-glow opacity-60 pointer-events-none" />

              <div className="relative">
                {nextUser && (
                  <div className="absolute inset-0 translate-y-3.5 translate-x-2 scale-[0.97] opacity-30 pointer-events-none">
                    <DeveloperCard user={nextUser} />
                  </div>
                )}

                <AnimatePresence mode="popLayout" custom={exitDirection}>
                  <motion.div
                    key={currentUser._id}
                    style={{ x: dragX }}
                    custom={exitDirection}
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1, x: 0, rotate: 0 }}
                    exit={{
                      opacity: 0,
                      x: exitDirection * 260,
                      rotate: exitDirection * 6,
                      transition: { duration: 0.32, ease: EASE_EDITORIAL },
                    }}
                    transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.45}
                    onDragEnd={(_, info) => {
                      if (info.offset.x > 110) {
                        handleAction("interested");
                      } else if (info.offset.x < -110) {
                        handleAction("ignored");
                      } else {
                        dragX.set(0);
                      }
                    }}
                    className="relative cursor-grab active:cursor-grabbing"
                  >
                    <motion.div
                      style={{ opacity: connectStampOpacity }}
                      className="pointer-events-none absolute top-6 right-6 z-20 border-2 border-[#E8400C] bg-[#0a0a0a]/90 px-3 py-1"
                    >
                      <span className="font-display text-2xl font-black text-[#E8400C] tracking-[0.06em]">
                        CONNECT
                      </span>
                    </motion.div>
                    <motion.div
                      style={{ opacity: passStampOpacity }}
                      className="pointer-events-none absolute top-6 left-6 z-20 border-2 border-[#EAE4D5] bg-[#0a0a0a]/90 px-3 py-1"
                    >
                      <span className="font-display text-2xl font-black text-[#EAE4D5] tracking-[0.06em]">
                        PASS
                      </span>
                    </motion.div>

                    <DeveloperCard
                      user={currentUser}
                      indexLabel={`DEV // ${currentUser._id.slice(-4).toUpperCase()}`}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-4 relative z-10">
                <EditorialButton
                  variant="ghost"
                  disabled={sending}
                  onClick={() => handleAction("ignored")}
                  className="py-4"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Pass</span>
                  <ArrowLeft className="w-3 h-3 opacity-40 hidden sm:inline" />
                </EditorialButton>
                <EditorialButton
                  variant="primary"
                  disabled={sending}
                  onClick={() => handleAction("interested")}
                  className="py-4"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Connect</span>
                  <ArrowRight className="w-3 h-3 opacity-70 hidden sm:inline" />
                </EditorialButton>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
              className="relative w-full max-w-lg editorial-panel p-10 text-center space-y-6 my-6"
            >
              <CornerTicks accent />
              <GhostNumber value="00" className="text-7xl block" />
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold">
                  {hasActiveFilters ? "NO MATCHING PROFILES" : "FEED EXHAUSTED"}
                </h2>
                <p className="text-sm text-[rgba(234,228,213,0.55)] font-light">
                  {hasActiveFilters
                    ? "Try clearing or loosening your active skill/age filters."
                    : "You have reviewed all available developers in your queue right now."}
                </p>
              </div>
              <div className="flex justify-center gap-3">
                {hasActiveFilters && (
                  <EditorialButton variant="ghost" onClick={clearFilters}>
                    Clear Filters
                  </EditorialButton>
                )}
                <EditorialButton
                  variant="primary"
                  onClick={() => {
                    setHasMore(true);
                    loadFeed(1, false, appliedFilters);
                  }}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Feed</span>
                </EditorialButton>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
