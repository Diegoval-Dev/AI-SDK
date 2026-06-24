import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { COUNCILORS } from "@/lib/councilors";
import { CouncilorId, Verdict } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { dilemma, responses } = (await req.json()) as {
    dilemma: string;
    responses: Array<{ councilor: CouncilorId; text: string }>;
  };

  const transcript = responses
    .map((r) => `${COUNCILORS[r.councilor].name}: ${r.text}`)
    .join("\n\n");

  const { text } = await generateText({
    model: anthropic("claude-haiku-4-5-20251001"),
    system: COUNCILORS.moderator.systemPrompt,
    prompt: `Dilemma: ${dilemma}\n\nDebate transcript:\n${transcript}`,
    maxOutputTokens: 500,
  });

  let verdict: Verdict;

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    verdict = JSON.parse(jsonMatch[0]);
  } catch {
    verdict = {
      agreements: [],
      disagreements: [],
      recommendation: text,
      confidence: "low",
    };
  }

  return Response.json(verdict);
}
