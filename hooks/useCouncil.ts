"use client";

import { useState, useCallback, useRef } from "react";
import { CouncilorId, CouncilorResponse, DebateStatus, StreamChunk, Verdict } from "@/lib/types";
import { DEBATE_ORDER } from "@/lib/councilors";

function makeInitialResponses(): CouncilorResponse[] {
  return DEBATE_ORDER.map((id) => ({ councilor: id, text: "", isComplete: false }));
}

async function fetchAndPlayTTS(text: string, councilor: CouncilorId): Promise<void> {
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, councilor }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    await new Promise<void>((resolve) => {
      audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
      audio.onerror = () => { URL.revokeObjectURL(url); resolve(); };
      audio.play().catch(resolve);
    });
  } catch {
    // TTS failure should not break the debate
  }
}

export function useCouncil() {
  const [status, setStatus] = useState<DebateStatus>("idle");
  const [responses, setResponses] = useState<CouncilorResponse[]>(makeInitialResponses());
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [activeCouncilor, setActiveCouncilor] = useState<CouncilorId | null>(null);
  const accumulated = useRef<Record<string, string>>({});
  const audioQueue = useRef<Promise<void>>(Promise.resolve());

  function enqueueTTS(text: string, councilor: CouncilorId) {
    audioQueue.current = audioQueue.current.then(() => fetchAndPlayTTS(text, councilor));
  }

  const startDebate = useCallback(async (dilemma: string) => {
    setStatus("sage-speaking");
    setActiveCouncilor("sage");
    setVerdict(null);
    setResponses(makeInitialResponses());
    accumulated.current = {};
    audioQueue.current = Promise.resolve();

    const res = await fetch("/api/council", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dilemma }),
    });

    if (!res.body) return;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let shouldSynthesize = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const payload = line.slice(6).trim();

        if (payload === "[DONE]") {
          shouldSynthesize = true;
          continue;
        }

        try {
          const chunk: StreamChunk = JSON.parse(payload);
          if ("error" in chunk) {
            setStatus("idle");
            return;
          }

          const { councilor } = chunk;

          if (!chunk.done) {
            accumulated.current[councilor] = (accumulated.current[councilor] ?? "") + chunk.chunk;
            setResponses((prev) =>
              prev.map((r) =>
                r.councilor === councilor ? { ...r, text: r.text + chunk.chunk } : r
              )
            );
          } else {
            setResponses((prev) =>
              prev.map((r) =>
                r.councilor === councilor ? { ...r, isComplete: true } : r
              )
            );

            enqueueTTS(accumulated.current[councilor] ?? "", councilor);

            const idx = DEBATE_ORDER.indexOf(councilor as (typeof DEBATE_ORDER)[number]);
            const next = DEBATE_ORDER[idx + 1];
            if (next) {
              setActiveCouncilor(next);
              setStatus(`${next}-speaking` as DebateStatus);
            }
          }
        } catch {
          // skip malformed chunk
        }
      }
    }

    if (!shouldSynthesize) return;

    setStatus("synthesizing");
    setActiveCouncilor("moderator");

    const finalResponses = DEBATE_ORDER.map((id) => ({
      councilor: id,
      text: accumulated.current[id] ?? "",
      isComplete: true,
    }));

    try {
      const synthRes = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dilemma, responses: finalResponses }),
      });
      const verdictData: Verdict = await synthRes.json();
      setVerdict(verdictData);
    } finally {
      setStatus("complete");
      setActiveCouncilor(null);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setResponses(makeInitialResponses());
    setVerdict(null);
    setActiveCouncilor(null);
    accumulated.current = {};
    audioQueue.current = Promise.resolve();
  }, []);

  return { status, responses, verdict, activeCouncilor, startDebate, reset };
}
