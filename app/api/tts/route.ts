import { ElevenLabsClient } from "elevenlabs";
import { CouncilorId } from "@/lib/types";

export const runtime = "nodejs";

const client = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

const VOICE_MAP: Record<CouncilorId, string | undefined> = {
  sage: process.env.ELEVENLABS_VOICE_SAGE,
  oracle: process.env.ELEVENLABS_VOICE_ORACLE,
  lens: process.env.ELEVENLABS_VOICE_LENS,
  moderator: process.env.ELEVENLABS_VOICE_MODERATOR,
};

export async function POST(req: Request) {
  const { text, councilor } = (await req.json()) as {
    text: string;
    councilor: CouncilorId;
  };

  const voiceId = VOICE_MAP[councilor];

  if (!voiceId) {
    return new Response(`No voice configured for councilor: ${councilor}`, {
      status: 400,
    });
  }

  const audioStream = await client.textToSpeech.convertAsStream(voiceId, {
    text,
    model_id: "eleven_turbo_v2_5",
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  });

  const chunks: Uint8Array[] = [];
  for await (const chunk of audioStream) {
    chunks.push(chunk);
  }
  const buffer = Buffer.concat(chunks);

  return new Response(buffer, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": buffer.length.toString(),
    },
  });
}
