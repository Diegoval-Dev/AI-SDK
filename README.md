# The Council — Multi-AI Deliberation Chamber

> Present a hard question. Watch Claude, GPT, and Gemini debate it in real time — each with their own voice, perspective, and personality. A moderator synthesizes the verdict.

## What it does

1. User submits a dilemma (typed)
2. Three AI councilors respond sequentially — each sees what the previous ones said
3. Each response is spoken aloud via ElevenLabs with a distinct voice, in order, without overlap
4. A moderator (Claude Haiku) synthesizes agreements, disagreements, and a final recommendation

## Demo flow

```
User: "Is it ethical to use AI to replace human jobs?"

Sage (Claude)  → ethical analysis, streamed live → spoken aloud
GPT (GPT-4o)   → pragmatic take, streamed live   → spoken aloud
Lens (Gemini)  → contrarian data critique        → spoken aloud
Moderator      → structured JSON verdict         → displayed
```

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 16 (App Router) |
| AI Orchestration | Vercel AI SDK v6 |
| Sage | Anthropic `claude-sonnet-4-6` |
| GPT | OpenAI `gpt-4o` |
| Lens | Google `gemini-2.5-flash` |
| Moderator (synthesis) | Anthropic `claude-haiku-4-5` |
| Voice Synthesis | ElevenLabs TTS — 4 distinct voice IDs |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel |

## Councilor Personas

| Councilor | Model | Personality |
|---|---|---|
| **Sage** | Claude Sonnet | Ethical philosopher — questions assumptions, weighs moral consequences |
| **GPT** | GPT-4o | Pragmatic strategist — solution-focused, optimistic about outcomes |
| **Lens** | Gemini 2.5 Flash | Contrarian analyst — finds flaws, challenges both others |
| **Moderator** | Claude Haiku | Neutral synthesizer — extracts agreements, disagreements, recommendation |

## Architecture

### Streaming debate flow

```
POST /api/council { dilemma }
  → streams Sage response (SSE chunks)
  → streams GPT response (SSE chunks, sees Sage's text)
  → streams Lens response (SSE chunks, sees Sage + GPT)
  → sends [DONE]

Client useCouncil hook:
  → renders each chunk to screen in real time
  → on councilor done: enqueues ElevenLabs TTS call
  → audio queue plays voices sequentially, never overlapping
  → on [DONE]: POST /api/synthesize → displays verdict
```

### SSE chunk format

```json
{ "councilor": "sage", "chunk": "The ethical question here...", "done": false }
{ "councilor": "sage", "chunk": "", "done": true }
```

## Project Structure

```
/
├── app/
│   ├── api/
│   │   ├── council/route.ts       # SSE orchestration: calls 3 models sequentially
│   │   ├── synthesize/route.ts    # Moderator verdict: returns structured JSON
│   │   └── tts/route.ts           # ElevenLabs TTS proxy: text → audio stream
│   ├── council/page.tsx           # Main page (Server Component shell)
│   └── page.tsx                   # Redirects to /council
├── components/
│   ├── CouncilChamber.tsx         # Root client component, assembles UI
│   ├── CouncilorCard.tsx          # Per-councilor card with streaming text
│   ├── DilemmaInput.tsx           # Textarea + submit with example dilemmas
│   └── VerdictPanel.tsx           # Moderator verdict display
├── hooks/
│   └── useCouncil.ts              # SSE parser, debate state, TTS audio queue
└── lib/
    ├── councilors.ts              # Personas: system prompts, models, voice IDs, colors
    └── types.ts                   # Shared TypeScript types
```

## Environment Variables

```env
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
ELEVENLABS_API_KEY=

# Voice IDs from elevenlabs.io/voice-library (filter by Spanish)
ELEVENLABS_VOICE_SAGE=
ELEVENLABS_VOICE_ORACLE=
ELEVENLABS_VOICE_LENS=
ELEVENLABS_VOICE_MODERATOR=
```

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in all API keys and ElevenLabs voice IDs
npm run dev
# Open http://localhost:3000
```

## Completed

- [x] SSE streaming from 3 models sequentially
- [x] Each model sees previous responses as context
- [x] ElevenLabs TTS — sequential audio queue, no overlap
- [x] Structured verdict via moderator model
- [x] Streaming text UI with per-councilor cards and active state

## Roadmap

- [ ] Voice input — speak your dilemma via microphone (Web Speech API)
- [ ] Agreement/contradiction highlighting between councilor responses
- [ ] Moderator voice via ElevenLabs
- [ ] Session history
- [ ] Vercel deployment
