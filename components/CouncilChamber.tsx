"use client";

import { useCouncil } from "@/hooks/useCouncil";
import { COUNCILORS, DEBATE_ORDER } from "@/lib/councilors";
import { CouncilorCard } from "./CouncilorCard";
import { DilemmaInput } from "./DilemmaInput";
import { VerdictPanel } from "./VerdictPanel";

const STATUS_LABEL: Record<string, string> = {
  idle: "",
  "sage-speaking": "Sage is deliberating...",
  "oracle-speaking": "Oracle is deliberating...",
  "lens-speaking": "Lens is deliberating...",
  synthesizing: "Moderator is synthesizing the verdict...",
  complete: "The council has spoken.",
};

export function CouncilChamber() {
  const { status, responses, verdict, activeCouncilor, startDebate, reset } = useCouncil();

  const isDebating = status !== "idle" && status !== "complete";

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center px-4 py-12 gap-10">
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-zinc-100">THE COUNCIL</h1>
        <p className="text-zinc-500 text-base">
          Three AI minds. One dilemma. No easy answers.
        </p>
      </header>

      {(status === "idle" || isDebating) && (
        <DilemmaInput onSubmit={startDebate} status={status} />
      )}

      {status !== "idle" && (
        <>
          {STATUS_LABEL[status] && (
            <p className="text-sm text-zinc-500 animate-pulse">{STATUS_LABEL[status]}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-5xl">
            {DEBATE_ORDER.map((id) => {
              const meta = COUNCILORS[id];
              const response = responses.find((r) => r.councilor === id);
              const isActive = activeCouncilor === id;
              const isSpeaking = isActive && isDebating;

              return (
                <CouncilorCard
                  key={id}
                  councilor={meta}
                  text={response?.text ?? ""}
                  isActive={isActive || (response?.isComplete ?? false)}
                  isComplete={response?.isComplete ?? false}
                  isSpeaking={isSpeaking}
                />
              );
            })}
          </div>

          {status === "complete" && verdict && (
            <div className="w-full max-w-2xl">
              <VerdictPanel verdict={verdict} onReset={reset} />
            </div>
          )}

          {status === "complete" && !verdict && (
            <button
              onClick={reset}
              className="rounded-lg border border-zinc-700 px-6 py-2.5 text-sm text-zinc-400 hover:text-zinc-100 hover:border-zinc-500 transition-colors"
            >
              New Dilemma
            </button>
          )}
        </>
      )}
    </div>
  );
}
