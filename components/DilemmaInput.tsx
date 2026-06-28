"use client";

import { useState, FormEvent } from "react";
import { DebateStatus } from "@/lib/types";

interface DilemmaInputProps {
  onSubmit: (dilemma: string) => void;
  status: DebateStatus;
}

const PLACEHOLDER_EXAMPLES = [
  "Should humanity prioritize colonizing Mars or solving problems on Earth first?",
  "Is it ethical to use AI to replace human jobs?",
  "Should social media platforms be held legally responsible for the content users post?",
  "Is universal basic income a solution or a trap?",
];

export function DilemmaInput({ onSubmit, status }: DilemmaInputProps) {
  const [value, setValue] = useState("");
  const isDebating = status !== "idle" && status !== "complete";

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || isDebating) return;
    onSubmit(value.trim());
  }

  function handleExample() {
    const random = PLACEHOLDER_EXAMPLES[Math.floor(Math.random() * PLACEHOLDER_EXAMPLES.length)];
    setValue(random);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={isDebating}
          rows={3}
          placeholder="Present your dilemma to the council..."
          className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-4 text-zinc-100 placeholder-zinc-500 text-base leading-relaxed focus:outline-none focus:border-zinc-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        />
      </div>
      <div className="flex items-center justify-between mt-3">
        <button
          type="button"
          onClick={handleExample}
          disabled={isDebating}
          className="text-sm text-zinc-500 hover:text-zinc-300 disabled:opacity-30 transition-colors"
        >
          Try an example →
        </button>
        <button
          type="submit"
          disabled={!value.trim() || isDebating}
          className="rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          {isDebating ? "Deliberating..." : "Convene the Council"}
        </button>
      </div>
    </form>
  );
}
