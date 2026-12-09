import { motion } from "framer-motion";
import { EASE_EDITORIAL, hairlineDraw } from "../lib/motion";

export function SectionTag({ index, label, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-[1px] w-6 bg-[#E8400C] shrink-0" />
      <span className="micro-label">
        {index ? `${index} / ` : ""}
        {label}
      </span>
    </div>
  );
}

export function Hairline({ delay = 0, accent = false, className = "" }) {
  return (
    <motion.div
      variants={hairlineDraw}
      initial="hidden"
      animate="visible"
      custom={delay}
      className={`h-[1px] w-full ${
        accent
          ? "bg-[rgba(232,64,12,0.3)]"
          : "bg-[rgba(255,255,255,0.08)]"
      } ${className}`}
    />
  );
}

export function GhostNumber({ value, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`ghost-number pointer-events-none select-none ${className}`}
    >
      {value}
    </span>
  );
}

export function CornerTicks({ accent = false }) {
  const color = accent
    ? "border-[#E8400C]"
    : "border-[rgba(234,228,213,0.35)]";
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -left-[1px] w-2.5 h-2.5 border-t border-l ${color}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -right-[1px] w-2.5 h-2.5 border-t border-r ${color}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[1px] -left-[1px] w-2.5 h-2.5 border-b border-l ${color}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[1px] -right-[1px] w-2.5 h-2.5 border-b border-r ${color}`}
      />
    </>
  );
}

const TICKER_ITEMS = [
  "REACT",
  "NODE.JS",
  "TYPESCRIPT",
  "RUST",
  "GO",
  "MONGODB",
  "KUBERNETES",
  "NEXT.JS",
  "POSTGRESQL",
  "DOCKER",
  "GRAPHQL",
  "PYTHON",
];

export function StackTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden border-y border-[rgba(255,255,255,0.07)] bg-[rgba(255,255,255,0.015)] py-2.5 select-none">
      <div className="animate-ticker">
        {doubled.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center">
            <span className="px-5 text-[10px] uppercase tracking-[0.32em] text-[rgba(234,228,213,0.5)]">
              {item}
            </span>
            <span className="h-1 w-1 bg-[#E8400C]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EditorialButton({
  children,
  variant = "primary",
  className = "",
  disabled = false,
  type = "button",
  onClick,
  ...props
}) {
  const base =
    "relative inline-flex items-center justify-center gap-2 uppercase tracking-[0.22em] text-[11px] font-normal transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "border border-[#E8400C] bg-[#E8400C] text-[#0a0a0a] font-medium px-6 py-3.5 hover:bg-[#E8470A] hover:shadow-[0_0_28px_rgba(232,64,12,0.35)]",
    ghost:
      "border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.02)] text-[#EAE4D5] px-6 py-3.5 hover:border-[#E8400C] hover:text-[#E8400C] hover:bg-[rgba(232,64,12,0.05)]",
    text: "text-[rgba(234,228,213,0.65)] pb-1 border-b border-transparent hover:text-[#EAE4D5] hover:border-[#E8400C]",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
