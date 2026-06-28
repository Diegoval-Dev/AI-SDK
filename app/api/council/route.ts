import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { COUNCILORS, DEBATE_ORDER } from "@/lib/councilors";
import { CouncilorId, StreamChunk } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function getModel(councilor: (typeof COUNCILORS)[string]) {
  if (councilor.id === "sage" || councilor.id === "moderator") {
    return anthropic(councilor.model);
  }
  if (councilor.id === "oracle") {
    return openai(councilor.model);
  }
  return google(councilor.model);
}

function buildMessages(
  dilemma: string,
  previousResponses: Array<{ councilor: CouncilorId; text: string }>
) {
  const contextBlock =
    previousResponses.length > 0
      ? previousResponses
          .map((r) => `${COUNCILORS[r.councilor].name} said: "${r.text}"`)
          .join("\n")
      : null;

  const userContent = contextBlock
    ? `The dilemma: ${dilemma}\n\nWhat the council has said so far:\n${contextBlock}\n\nNow give your perspective.`
    : `The dilemma: ${dilemma}\n\nYou speak first. Give your perspective.`;

  return [{ role: "user" as const, content: userContent }];
}

function encodeChunk(chunk: StreamChunk): string {
  return `data: ${JSON.stringify(chunk)}\n\n`;
}

export async function POST(req: Request) {
  const { dilemma } = await req.json();

  if (!dilemma || typeof dilemma !== "string" || dilemma.trim().length === 0) {
    return new Response("Missing dilemma", { status: 400 });
  }

  const encoder = new TextEncoder();
  const previousResponses: Array<{ councilor: CouncilorId; text: string }> = [];

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for (const councilor_id of DEBATE_ORDER) {
          const councilor = COUNCILORS[councilor_id];
          const model = getModel(councilor);
          const messages = buildMessages(dilemma, previousResponses);

          const isGemini = councilor_id === "lens";
          const { textStream } = streamText({
            model,
            system: councilor.systemPrompt,
            messages,
            maxOutputTokens: isGemini ? 1024 : 300,
            ...(isGemini && { providerOptions: { google: { thinkingConfig: { thinkingBudget: 0 } } } }),
          });

          let fullText = "";

          for await (const chunk of textStream) {
            fullText += chunk;
            const payload = encodeChunk({
              councilor: councilor_id,
              chunk,
              done: false,
            });
            controller.enqueue(encoder.encode(payload));
          }

          previousResponses.push({ councilor: councilor_id, text: fullText });

          controller.enqueue(
            encoder.encode(
              encodeChunk({ councilor: councilor_id, chunk: "", done: true })
            )
          );
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
