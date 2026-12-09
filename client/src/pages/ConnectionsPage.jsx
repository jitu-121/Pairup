import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowRight, MessageSquare, Github, Globe } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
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

const FALLBACK_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjDWJp3jj9qzU2I-VHHBazKCizlOQKFofCT2NxVA_smXMdFuh1Nea6XQQ&s";

export default function ConnectionsPage() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeSkill, setActiveSkill] = useState("ALL");
  const [selectedUser, setSelectedUser] = useState(null);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.getConnections();
        if (mounted) {
          setConnections(Array.isArray(res?.data) ? res.data : []);
        }
      } catch (err) {
        if (mounted) showToast(err.message || "Failed to load connections", "error");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const allSkills = useMemo(() => {
    const set = new Set();
    connections.forEach((c) => {
      if (Array.isArray(c.skills)) {
        c.skills.forEach((s) => s && set.add(s));
      }
    });
    return ["ALL", ...Array.from(set).slice(0, 12)];
  }, [connections]);

  const filtered = useMemo(() => {
    return connections.filter((c) => {
      const name = `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase();
      const matchesQuery = name.includes(query.trim().toLowerCase());
      const matchesSkill =
        activeSkill === "ALL" ||
        (Array.isArray(c.skills) && c.skills.includes(activeSkill));
      return matchesQuery && matchesSkill;
    });
  }, [connections, query, activeSkill]);

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-10 pt-8 md:pt-12">
      <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
        <GhostNumber
          value="03"
          className="text-[96px] md:text-[140px] absolute -top-6 right-0 opacity-30 hidden sm:block"
        />
        <div>
          <SectionTag index="03" label="ACCEPTED NETWORK" />
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl md:text-6xl font-black tracking-[-0.03em] mt-3"
          >
            CONNECTIONS
          </motion.h1>
        </div>
        <span className="micro-label">{connections.length} TOTAL MATCHES</span>
      </div>

      <Hairline accent />

      {/* Search & Skill Filters */}
      {!loading && connections.length > 0 && (
        <div className="mt-8 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-3.5 h-3.5 text-[rgba(234,228,213,0.45)] absolute left-0 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by developer name..."
              className="w-full bg-transparent border-b border-[rgba(255,255,255,0.12)] focus:border-[#E8400C] outline-none py-2.5 pl-6 text-sm text-[#EAE4D5] placeholder:text-[rgba(234,228,213,0.3)] transition-colors"
            />
          </div>

          {allSkills.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {allSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setActiveSkill(skill)}
                  className={`px-3 py-1 text-[10px] uppercase tracking-[0.2em] border transition-colors cursor-pointer ${
                    activeSkill === skill
                      ? "border-[#E8400C] bg-[#E8400C]/15 text-[#EAE4D5]"
                      : "border-[rgba(255,255,255,0.08)] text-[rgba(234,228,213,0.5)] hover:border-[rgba(255,255,255,0.2)]"
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Grid */}
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 border border-[rgba(255,255,255,0.07)] bg-[rgba(255,255,255,0.02)] animate-pulse"
              />
            ))}
          </div>
        ) : connections.length === 0 ? (
          <div className="border border-[rgba(255,255,255,0.07)] bg-[rgba(255,255,255,0.02)] p-12 text-center space-y-5 max-w-lg mx-auto my-8">
            <GhostNumber value="00" className="text-7xl block" />
            <h2 className="font-display text-3xl font-bold">
              NO CONNECTIONS YET
            </h2>
            <p className="text-sm text-[rgba(234,228,213,0.55)] font-light">
              Start swiping in the feed or accept incoming requests to build
              your developer circle.
            </p>
            <Link to="/" className="inline-block">
              <EditorialButton variant="primary">
                <span>Explore Feed</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </EditorialButton>
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-[rgba(234,228,213,0.5)] py-12">
            No connections match your current filter.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((person) => {
              const fullName = [person.firstName, person.lastName]
                .filter(Boolean)
                .join(" ");
              const skills = Array.isArray(person.skills) ? person.skills : [];

              return (
                <motion.button
                  key={person._id}
                  type="button"
                  onClick={() => setSelectedUser(person)}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                  className="relative text-left editorial-panel hover:border-[rgba(232,64,12,0.55)] p-5 transition-colors cursor-pointer flex flex-col justify-between gap-4 group"
                >
                  <CornerTicks />
                  <div className="flex items-start gap-4">
                    <img
                      src={person.photoUrl || FALLBACK_AVATAR}
                      alt={fullName}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_AVATAR;
                      }}
                      className="w-16 h-16 object-cover border border-[rgba(255,255,255,0.14)] shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl font-bold tracking-[-0.02em] leading-[0.95] truncate">
                        {fullName}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5">
                        {person.age && (
                          <span className="micro-label text-[#E8400C]">
                            AGE {person.age}
                          </span>
                        )}
                        {person.gender && (
                          <span className="micro-label">{person.gender}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[rgba(234,228,213,0.55)] line-clamp-2 leading-relaxed">
                    {person.about || "No bio provided."}
                  </p>

                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[rgba(255,255,255,0.06)]">
                      {skills.slice(0, 4).map((s, idx) => (
                        <span
                          key={`${s}-${idx}`}
                          className="px-2 py-0.5 text-[9px] uppercase tracking-[0.16em] border border-[rgba(255,255,255,0.1)] text-[rgba(234,228,213,0.75)]"
                        >
                          {s}
                        </span>
                      ))}
                      {skills.length > 4 && (
                        <span className="text-[9px] uppercase tracking-[0.16em] text-[rgba(234,228,213,0.45)] self-center">
                          +{skills.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-[rgba(255,255,255,0.06)] flex items-center justify-between">
                    <span className="micro-label">VIEW PROFILE</span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/chat/${person._id}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.stopPropagation();
                          navigate(`/chat/${person._id}`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#E8400C] hover:underline"
                    >
                      <MessageSquare className="w-3 h-3" />
                      Chat
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail Side Drawer */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedUser(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.38, ease: EASE_EDITORIAL }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0a0a0a] border-l border-[rgba(255,255,255,0.1)] h-full overflow-y-auto p-6 sm:p-8 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.07)] pb-4">
                  <SectionTag label="CONNECTION PROFILE" />
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="p-1.5 text-[rgba(234,228,213,0.5)] hover:text-[#E8400C] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <img
                  src={selectedUser.photoUrl || FALLBACK_AVATAR}
                  alt={selectedUser.firstName}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                  className="w-full aspect-[4/3] object-cover border border-[rgba(255,255,255,0.14)]"
                />

                <div>
                  <h2 className="font-display text-4xl font-black tracking-[-0.03em]">
                    {[selectedUser.firstName, selectedUser.lastName]
                      .filter(Boolean)
                      .join(" ")}
                  </h2>
                  {selectedUser.headline && (
                    <p className="text-xs text-[#EAE4D5]/75 mt-1">
                      {selectedUser.headline}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    {selectedUser.age && (
                      <span className="micro-label text-[#E8400C]">
                        AGE {selectedUser.age}
                      </span>
                    )}
                    {selectedUser.gender && (
                      <span className="micro-label">{selectedUser.gender}</span>
                    )}
                  </div>
                </div>

                {(selectedUser.githubUrl || selectedUser.portfolioUrl) && (
                  <div className="flex flex-wrap gap-3">
                    {selectedUser.githubUrl && (
                      <a
                        href={selectedUser.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] border border-[rgba(255,255,255,0.14)] hover:border-[#E8400C] hover:text-[#E8400C] transition-colors"
                      >
                        <Github className="w-3 h-3" />
                        GitHub
                      </a>
                    )}
                    {selectedUser.portfolioUrl && (
                      <a
                        href={selectedUser.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] border border-[rgba(255,255,255,0.14)] hover:border-[#E8400C] hover:text-[#E8400C] transition-colors"
                      >
                        <Globe className="w-3 h-3" />
                        Portfolio
                      </a>
                    )}
                  </div>
                )}

                <div className="border-t border-[rgba(255,255,255,0.07)] pt-4">
                  <span className="micro-label block mb-2">ABOUT</span>
                  <p className="text-sm text-[rgba(234,228,213,0.7)] font-light leading-[1.8]">
                    {selectedUser.about || "No bio added."}
                  </p>
                </div>

                <div className="border-t border-[rgba(255,255,255,0.07)] pt-4">
                  <span className="micro-label block mb-3">STACK & SKILLS</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedUser.skills || []).map((s, idx) => (
                      <span
                        key={`${s}-${idx}`}
                        className="px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-[rgba(255,255,255,0.07)]">
                <EditorialButton
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    const id = selectedUser._id;
                    setSelectedUser(null);
                    navigate(`/chat/${id}`);
                  }}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Open Chat</span>
                </EditorialButton>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
