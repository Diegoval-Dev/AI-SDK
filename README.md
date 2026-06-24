# The Council — Multi-AI Deliberation Chamber

> Present a hard question. Watch Claude, GPT-4, and Gemini debate it in real time — each with their own voice, perspective, and personality. A moderator synthesizes the verdict.

## What it does

1. User submits a dilemma (typed or spoken via microphone)
2. Three AI "councilors" respond sequentially, each aware of the previous speakers
3. Each voice is rendered by ElevenLabs with a distinct character
4. UI highlights agreements and contradictions between models
5. A final synthesis round produces a structured verdict

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 15 (App Router) |
| AI Orchestration | Vercel AI SDK (`ai` package) |
| LLM — The Skeptic | Anthropic Claude (claude-sonnet-4-6) |
| LLM — The Optimist | OpenAI GPT-4o |
| LLM — The Analyst | Google Gemini 1.5 Pro |
| Voice Synthesis | ElevenLabs TTS (3 distinct voices) |
| Voice Input | Web Speech API |
| Styling | Tailwind CSS |
| Deployment | Vercel |

## Councilor Personas

| Councilor | Model | Personality | Voice Style |
|---|---|---|---|
| **Sage** | Claude Sonnet | Ethical, philosophical, cautious | Deep, measured |
| **Oracle** | GPT-4o | Pragmatic, solution-focused, optimistic | Clear, confident |
| **Lens** | Gemini Pro | Data-driven, analytical, contrarian | Crisp, precise |
| **Moderator** | Claude (synthesis) | Neutral, structured | Neutral |

## Project Structure

```
/
├── app/
│   ├── api/
│   │   ├── council/route.ts       # Main orchestration endpoint
│   │   ├── synthesize/route.ts    # Final verdict synthesis
│   │   └── tts/route.ts           # ElevenLabs TTS proxy
│   ├── council/page.tsx           # Main UI page
│   └── layout.tsx
├── components/
│   ├── CouncilChamber.tsx
│   ├── CouncilorCard.tsx
│   ├── DilemmaInput.tsx
│   ├── SpeechIndicator.tsx
│   ├── TranscriptPanel.tsx
│   └── VerdictPanel.tsx
├── lib/
│   ├── councilors.ts              # Persona definitions + system prompts
│   ├── elevenlabs.ts              # TTS client
│   ├── orchestrator.ts            # Debate flow logic
│   └── types.ts                   # Shared TypeScript types
└── hooks/
    ├── useCouncil.ts              # Main debate state hook
    └── useVoiceInput.ts           # Microphone + transcription hook
```

## Environment Variables

```env
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
ELEVENLABS_API_KEY=
ELEVENLABS_VOICE_SAGE=
ELEVENLABS_VOICE_ORACLE=
ELEVENLABS_VOICE_LENS=
ELEVENLABS_VOICE_MODERATOR=
```

## Getting Started

```bash
npm install
cp .env.example .env.local
# fill in your API keys
npm run dev
```
