export type CouncilorId = "sage" | "oracle" | "lens" | "moderator";

export type DebateStatus =
  | "idle"
  | "sage-speaking"
  | "oracle-speaking"
  | "lens-speaking"
  | "synthesizing"
  | "complete";

export interface CouncilorResponse {
  councilor: CouncilorId;
  text: string;
  isComplete: boolean;
}

export interface DebateRound {
  dilemma: string;
  responses: CouncilorResponse[];
  verdict: Verdict | null;
  status: DebateStatus;
}

export interface Verdict {
  agreements: string[];
  disagreements: string[];
  recommendation: string;
  confidence: "low" | "medium" | "high";
}

export interface CouncilorMeta {
  id: CouncilorId;
  name: string;
  model: string;
  personality: string;
  systemPrompt: string;
  voiceEnvKey: string;
  color: string;
  accentColor: string;
}

export interface StreamChunk {
  councilor: CouncilorId;
  chunk: string;
  done: boolean;
}
