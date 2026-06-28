"use client";

import { CouncilorMeta } from "@/lib/types";

interface CouncilorCardProps {
  councilor: CouncilorMeta;
  text: string;
  isActive: boolean;
  isComplete: boolean;
  isSpeaking: boolean;
}

const ACCENT_STYLES: Record<string, { border: string; glow: string; dot: string; badge: string }> = {
  violet: {
    border: "border-violet-500",
    glow: "shadow-violet-500/20 shadow-xl",
    dot: "bg-violet-400",
    badge: "bg-violet-500/20 text-violet-300",
  },
  emerald: {
    border: "border-emerald-500",
    glow: "shadow-emerald-500/20 shadow-xl",
    dot: "bg-emerald-400",
    badge: "bg-emerald-500/20 text-emerald-300",
  },
  amber: {
    border: "border-amber-500",
    glow: "shadow-amber-500/20 shadow-xl",
    dot: "bg-amber-400",
    badge: "bg-amber-500/20 text-amber-300",
  },
  slate: {
    border: "border-slate-500",
    glow: "shadow-slate-500/20 shadow-xl",
    dot: "bg-slate-400",
    badge: "bg-slate-500/20 text-slate-300",
  },
};

export function CouncilorCard({ councilor, text, isActive, isComplete, isSpeaking }: CouncilorCardProps) {
  const accent = ACCENT_STYLES[councilor.accentColor] ?? ACCENT_STYLES.slate;
  const activeBorder = isActive ? accent.border : "border-zinc-800";
  const activeGlow = isActive ? accent.glow : "";
  const dimmed = !isActive && !isComplete && text.length === 0;

  return (
    <div
      className={`flex flex-col rounded-xl border bg-zinc-900 p-5 transition-all duration-500 ${activeBorder} ${activeGlow} ${dimmed ? "opacity-40" : "opacity-100"}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            {isSpeaking && (
              <span className={`inline-block h-2 w-2 rounded-full animate-pulse ${accent.dot}`} />
            )}
            <h2 className="text-lg font-bold text-zinc-100">{councilor.name}</h2>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">{councilor.personality}</p>
        </div>
        <span className={`text-xs rounded-md px-2 py-1 font-mono font-medium ${accent.badge}`}>
          {councilor.model}
        </span>
      </div>

      <div className="min-h-32 flex-1">
        {text.length > 0 ? (
          <p className="text-sm text-zinc-300 leading-relaxed">
            {text}
            {isSpeaking && (
              <span className="inline-block w-0.5 h-4 bg-zinc-400 ml-0.5 animate-pulse align-middle" />
            )}
          </p>
        ) : (
          <p className="text-sm text-zinc-600 italic">
            {isActive ? "Formulating response..." : "Awaiting turn..."}
          </p>
        )}
      </div>

      {isComplete && (
        <div className={`mt-4 pt-3 border-t border-zinc-800 text-xs font-medium ${accent.badge.split(" ")[1]}`}>
          ✓ Spoken
        </div>
      )}
    </div>
  );
}
