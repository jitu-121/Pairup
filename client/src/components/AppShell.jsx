import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Inbox, Users, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EASE_EDITORIAL } from "../lib/motion";
import { EditorialButton, SectionTag } from "./EditorialPrimitives";

const FALLBACK_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjDWJp3jj9qzU2I-VHHBazKCizlOQKFofCT2NxVA_smXMdFuh1Nea6XQQ&s";

export default function AppShell({ children }) {
  const { user, logout, pendingRequestsCount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!showLogoutConfirm) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !loggingOut) {
        setShowLogoutConfirm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showLogoutConfirm, loggingOut]);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setShowLogoutConfirm(false);
      showToast("Signed out");
      navigate("/login");
    } catch (err) {
      showToast(err.message || "Logout failed", "error");
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems = [
    { to: "/", label: "Discover", icon: Compass, end: true },
    {
      to: "/requests",
      label: "Requests",
      icon: Inbox,
      badge: pendingRequestsCount,
    },
    { to: "/connections", label: "Connections", icon: Users },
    { to: "/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#EAE4D5] relative overflow-x-hidden flex flex-col">
      {/* Subtle dot-grid & ambient radial glow */}
      <div className="fixed inset-0 dot-grid-bg opacity-45 pointer-events-none" />
      <div className="fixed -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] ambient-glow pointer-events-none" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[rgba(255,255,255,0.07)]">
        <div className="max-w-6xl mx-auto px-5 md:px-10 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <span className="h-2 w-2 bg-[#E8400C] transition-transform duration-300 group-hover:scale-125" />
            <span className="font-display text-2xl font-black tracking-[-0.03em] text-[#EAE4D5]">
              PAIRUP
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-[11px] uppercase tracking-[0.24em] transition-colors duration-200 flex items-center gap-2 ${
                    isActive
                      ? "text-[#EAE4D5]"
                      : "text-[rgba(234,228,213,0.45)] hover:text-[#EAE4D5]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span className="px-1.5 py-0.5 text-[9px] tracking-[0.12em] bg-[#E8400C] text-[#0a0a0a] font-medium leading-none">
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute -bottom-[21px] left-0 right-0 h-[1px] bg-[#E8400C]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right user strip */}
          <div className="flex items-center gap-4">
            <Link
              to="/profile"
              className="hidden sm:flex items-center gap-3 group"
            >
              <img
                src={user?.photoUrl || FALLBACK_AVATAR}
                alt={user?.firstName || "User"}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_AVATAR;
                }}
                className="w-7 h-7 object-cover border border-[rgba(255,255,255,0.14)] grayscale group-hover:grayscale-0 transition-all duration-300"
              />
              <span className="text-[11px] uppercase tracking-[0.2em] text-[rgba(234,228,213,0.65)] group-hover:text-[#EAE4D5] transition-colors">
                {user?.firstName}
              </span>
            </Link>
            <button
              onClick={() => setShowLogoutConfirm(true)}
              title="Sign out"
              className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[rgba(234,228,213,0.45)] hover:text-[#E8400C] transition-colors cursor-pointer py-1 px-2 border border-transparent hover:border-[rgba(232,64,12,0.25)]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 pb-24 md:pb-12">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a0a]/95 backdrop-blur-md border-t border-[rgba(255,255,255,0.07)]">
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-1 text-[9px] uppercase tracking-[0.18em] transition-colors ${
                    isActive
                      ? "text-[#EAE4D5]"
                      : "text-[rgba(234,228,213,0.45)]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute top-0 left-4 right-4 h-[1px] bg-[#E8400C]" />
                    )}
                    <div className="relative">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                      {item.badge > 0 && (
                        <span className="absolute -top-1.5 -right-2 px-1 text-[8px] bg-[#E8400C] text-[#0a0a0a] font-medium leading-tight">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Exit Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !loggingOut && setShowLogoutConfirm(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md border border-[rgba(255,255,255,0.1)] bg-[#0a0a0a] p-7 sm:p-8 space-y-6"
            >
              <SectionTag label="SESSION // CONFIRM EXIT" />
              <div className="space-y-2">
                <h2 className="font-display text-4xl font-black tracking-[-0.03em]">
                  SIGN OUT?
                </h2>
                <p className="text-sm text-[rgba(234,228,213,0.55)] font-light">
                  You will be signed out of your current PairUp session and
                  returned to the login screen.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[rgba(255,255,255,0.07)]">
                <EditorialButton
                  variant="ghost"
                  disabled={loggingOut}
                  onClick={() => setShowLogoutConfirm(false)}
                >
                  Cancel
                </EditorialButton>
                <EditorialButton
                  variant="primary"
                  disabled={loggingOut}
                  onClick={handleConfirmLogout}
                >
                  {loggingOut ? "SIGNING OUT..." : "CONFIRM EXIT"}
                </EditorialButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
