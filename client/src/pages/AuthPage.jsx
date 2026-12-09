import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EASE_EDITORIAL, fadeUp } from "../lib/motion";
import {
  CornerTicks,
  EditorialButton,
  GhostNumber,
  Hairline,
  SectionTag,
  StackTicker,
} from "../components/EditorialPrimitives";

function checkPasswordRules(pw) {
  return [
    { label: "8+ characters", ok: pw.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(pw) },
    { label: "Lowercase", ok: /[a-z]/.test(pw) },
    { label: "Number", ok: /[0-9]/.test(pw) },
    { label: "Symbol", ok: /[^A-Za-z0-9]/.test(pw) },
  ];
}

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailId, setEmailId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { login, signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const rules = checkPasswordRules(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login({ emailId, password });
        showToast("Welcome back");
        navigate("/");
      } else {
        await signup({ firstName, lastName, emailId, password });
        showToast("Account created — complete your profile");
        navigate("/profile");
      }
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#EAE4D5] relative overflow-hidden flex flex-col justify-between">
      <div className="fixed inset-0 dot-grid-bg opacity-50 pointer-events-none" />
      <div className="fixed -top-24 right-[-10%] w-[680px] h-[520px] ambient-glow pointer-events-none" />
      <div className="fixed bottom-[-20%] left-[-10%] w-[520px] h-[420px] ambient-glow opacity-60 pointer-events-none" />

      {/* Top Strip */}
      <header className="relative z-10 border-b border-[rgba(255,255,255,0.08)] bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 bg-[#E8400C]" />
            <span className="font-display text-2xl font-black tracking-[-0.03em]">
              PAIRUP
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="h-[1px] w-6 bg-[#E8400C] hidden sm:inline-block" />
            <span className="micro-label hidden sm:inline">
              DEV MATCHING NETWORK — V1.0
            </span>
          </div>
        </div>
      </header>

      {/* Main Split Editorial Layout */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 md:px-10 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center flex-1">
        {/* Left Editorial Manifesto */}
        <div className="lg:col-span-6 space-y-8 relative">
          <GhostNumber
            value="01"
            className="text-[130px] md:text-[190px] absolute -top-14 -left-3 opacity-45"
          />

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.05}
            className="relative"
          >
            <SectionTag index="00" label="ENGINEERING MATCH NETWORK" />
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.12}
            className="font-display text-6xl sm:text-7xl md:text-8xl font-black tracking-[-0.03em] leading-[0.86] relative"
          >
            SHIP WITH
            <br />
            THE RIGHT
            <br />
            <span className="text-[#E8400C]">BUILDERS.</span>
          </motion.h1>

          <Hairline delay={0.2} accent />

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.25}
            className="text-sm md:text-base text-[rgba(234,228,213,0.6)] max-w-md font-light leading-[1.8]"
          >
            Discover engineers by stack, bio, and craft. Swipe through real
            builder profiles, review incoming requests, and form focused
            technical connections—without the noise.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.32}
            className="grid grid-cols-3 gap-6 pt-5 border-t border-[rgba(255,255,255,0.08)] max-w-md"
          >
            <div>
              <p className="font-display text-3xl font-black text-[#EAE4D5]">
                01
              </p>
              <p className="micro-label mt-1">CURATED FEED</p>
            </div>
            <div>
              <p className="font-display text-3xl font-black text-[#EAE4D5]">
                02
              </p>
              <p className="micro-label mt-1">SKILL TAGS</p>
            </div>
            <div>
              <p className="font-display text-3xl font-black text-[#E8400C]">
                03
              </p>
              <p className="micro-label mt-1">DIRECT MATCH</p>
            </div>
          </motion.div>
        </div>

        {/* Right Form Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: EASE_EDITORIAL }}
          className="lg:col-span-6 relative"
        >
          <div className="relative editorial-panel p-7 sm:p-10 backdrop-blur-sm">
            <CornerTicks accent />

            {/* Mode Switcher */}
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-5 mb-8">
              <div className="flex gap-7">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`text-[11px] uppercase tracking-[0.26em] pb-1.5 border-b-2 transition-colors cursor-pointer ${
                    mode === "login"
                      ? "text-[#EAE4D5] border-[#E8400C]"
                      : "text-[rgba(234,228,213,0.45)] border-transparent hover:text-[#EAE4D5]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError("");
                  }}
                  className={`text-[11px] uppercase tracking-[0.26em] pb-1.5 border-b-2 transition-colors cursor-pointer ${
                    mode === "signup"
                      ? "text-[#EAE4D5] border-[#E8400C]"
                      : "text-[rgba(234,228,213,0.45)] border-transparent hover:text-[#EAE4D5]"
                  }`}
                >
                  Create Account
                </button>
              </div>
              <span className="micro-label text-[#E8400C]">
                {mode === "login" ? "ACCESS" : "REGISTER"}
              </span>
            </div>

            {error && (
              <div className="mb-6 border border-[#E8400C] bg-[#E8400C]/10 px-4 py-3 text-xs text-[#EAE4D5] tracking-wide">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {mode === "signup" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="micro-label block mb-2">First Name</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={50}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ada"
                      className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2.5 text-sm text-[#EAE4D5] placeholder:text-[rgba(234,228,213,0.25)] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="micro-label block mb-2">Last Name</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={50}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Lovelace"
                      className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2.5 text-sm text-[#EAE4D5] placeholder:text-[rgba(234,228,213,0.25)] transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="micro-label block mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  value={emailId}
                  onChange={(e) => setEmailId(e.target.value)}
                  placeholder="dev@pairup.io"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2.5 text-sm text-[#EAE4D5] placeholder:text-[rgba(234,228,213,0.25)] transition-colors"
                />
              </div>

              <div>
                <label className="micro-label block mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-transparent border-b border-[rgba(255,255,255,0.16)] focus:border-[#E8400C] outline-none py-2.5 pr-10 text-sm text-[#EAE4D5] placeholder:text-[rgba(234,228,213,0.25)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[rgba(234,228,213,0.45)] hover:text-[#EAE4D5] cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {mode === "signup" && (
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
                    {rules.map((r) => (
                      <span
                        key={r.label}
                        className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] ${
                          r.ok
                            ? "text-[#EAE4D5]"
                            : "text-[rgba(234,228,213,0.35)]"
                        }`}
                      >
                        <Check
                          className={`w-3 h-3 ${
                            r.ok ? "text-[#E8400C]" : "opacity-30"
                          }`}
                        />
                        {r.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4">
                <EditorialButton
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="w-full"
                >
                  <span>
                    {submitting
                      ? "PROCESSING..."
                      : mode === "login"
                      ? "ENTER PAIRUP"
                      : "CREATE ACCOUNT"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </EditorialButton>
              </div>
            </form>
          </div>
        </motion.div>
      </main>

      {/* Live Stack Marquee + Footer */}
      <div className="relative z-10">
        <StackTicker />
        <footer className="py-3.5 px-6 md:px-10">
          <div className="max-w-6xl mx-auto flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-[rgba(234,228,213,0.35)]">
            <span>PAIRUP // EDITORIAL BUILD</span>
            <span>COOKIES & JWT AUTH</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
