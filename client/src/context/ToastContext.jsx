import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_EDITORIAL } from "../lib/motion";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-[calc(100%-2rem)] md:w-auto">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
              className={`pointer-events-auto border px-4 py-3 backdrop-blur-md bg-[#0a0a0a]/95 ${
                toast.type === "error"
                  ? "border-[#E8400C]"
                  : "border-[rgba(255,255,255,0.14)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`h-[1px] w-4 shrink-0 ${
                    toast.type === "error" ? "bg-[#E8400C]" : "bg-[#EAE4D5]"
                  }`}
                />
                <p className="text-xs uppercase tracking-[0.18em] text-[#EAE4D5]">
                  {toast.message}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
