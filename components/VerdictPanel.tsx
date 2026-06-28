"use client";

import { Verdict } from "@/lib/types";

interface VerdictPanelProps {
  verdict: Verdict;
  onReset: () => void;
}

const CONFIDENCE_STYLES: Record<Verdict["confidence"], string> = {
  low: "text-red-400 bg-red-500/10 border-red-500/30",
  medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  high: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
};

export function VerdictPanel({ verdict, onReset }: VerdictPanelProps) {
  return (
    <div className="w-full rounded-xl border border-zinc-700 bg-zinc-900 p-6 space-y-5 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-zinc-100 tracking-wide uppercase text-sm">
          Moderator&apos;s Verdict
        </h3>
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full border ${CONFIDENCE_STYLES[verdict.confidence]}`}
        >
          {verdict.confidence} confidence
        </span>
      </div>

      {verdict.agreements.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
            Points of Agreement
          </p>
          <ul className="space-y-1.5">
            {verdict.agreements.map((point, i) => (
              <li key={i} className="flex gap-2 text-sm text-zinc-300">
                <span className="text-emerald-500 mt-0.5">↑</span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      {verdict.disagreements.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
            Points of Contention
          </p>
          <ul className="space-y-1.5">
            {verdict.disagreements.map((point, i) => (
              <li key={i} className="flex gap-2 text-sm text-zinc-300">
                <span className="text-amber-500 mt-0.5">↕</span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-4 border-t border-zinc-800">
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Recommendation
        </p>
        <p className="text-sm text-zinc-200 leading-relaxed">{verdict.recommendation}</p>
      </div>

      <button
        onClick={onReset}
        className="w-full mt-2 rounded-lg border border-zinc-700 py-2.5 text-sm text-zinc-400 hover:text-zinc-100 hover:border-zinc-500 transition-colors"
      >
        New Dilemma
      </button>
    </div>
  );
}
