"use client";

import { useAppSelector } from "@/store/hooks";
import { motion } from "framer-motion";

const DEFAULT_GRADIENT = "from-slate-900 via-slate-800 to-slate-900";

export function DynamicTheme({ children }: { children: React.ReactNode }) {
  const currentTrack = useAppSelector((s) => s.audio.currentTrack);
  const themeColor = currentTrack?.themeColor ?? null;

  return (
    <div className="relative min-h-screen">
      {/* Base gradient always visible */}
      <div className={`fixed inset-0 -z-10 bg-gradient-to-br ${DEFAULT_GRADIENT}`} />
      {/* Dynamic overlay - smooth 3s fade when track/color changes */}
      {themeColor && (
        <motion.div
          key={currentTrack?.id ?? "none"}
          className="fixed inset-0 -z-10 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 3, ease: "easeInOut" }}
          style={{
            background: `linear-gradient(135deg, ${themeColor}28 0%, ${themeColor}55 50%, ${themeColor}28 100%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}
