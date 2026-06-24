# The Council — Build Plan

## Phase 1 — Foundation (Day 1-2)
Get the scaffold running with one real API call end-to-end.

### Tasks
- [ ] `npx create-next-app@latest the-council` with TypeScript + Tailwind + App Router
- [ ] Install AI SDK: `ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`
- [ ] Install ElevenLabs: `elevenlabs`
- [ ] Set up `.env.local` with all API keys
- [ ] Define types in `lib/types.ts` (CouncilorId, DebateRound, CouncilorResponse)
- [ ] Define councilor personas in `lib/councilors.ts` (system prompts, voice IDs, metadata)
- [ ] Build `/api/council/route.ts` — calls ONE model, streams response back
- [ ] Verify streaming works in the browser (basic `fetch` test)

**Exit criteria:** Claude responds to a question, streamed, visible in browser console.

---

## Phase 2 — Orchestration (Day 3-4)
Chain the three models so each sees what the previous said.

### Tasks
- [ ] Extend `/api/council/route.ts` to support sequential calls: Sage → Oracle → Lens
- [ ] Each call receives previous responses as context in its messages
- [ ] Use Server-Sent Events or `ReadableStream` to send each councilor's chunk as it arrives
- [ ] Add `CouncilorId` header per stream chunk so frontend knows who's speaking
- [ ] Build `hooks/useCouncil.ts` to manage debate state (rounds, per-councilor buffers)
- [ ] Test: full 3-model debate runs, text appears correctly separated

**Exit criteria:** All three models debate sequentially, output is clearly labeled per model.

---

## Phase 3 — Voice Output (Day 5-6)
Give each councilor a unique voice.

### Tasks
- [ ] Build `/api/tts/route.ts` — receives `{ text, councilor }`, returns ElevenLabs audio stream
- [ ] Map councilor IDs to ElevenLabs voice IDs in `lib/councilors.ts`
- [ ] Build `lib/elevenlabs.ts` wrapper for TTS calls
- [ ] In `useCouncil.ts`: after each councilor's text is complete, trigger TTS call
- [ ] Queue audio playback so voices don't overlap
- [ ] Add `SpeechIndicator` component — animated ring around councilor card when speaking
- [ ] Test: Sage speaks in Voice A, Oracle in Voice B, Lens in Voice C

**Exit criteria:** Three councilors speak in distinct voices, sequentially, no overlap.

---

## Phase 4 — Voice Input (Day 7)
Let user speak their dilemma instead of typing.

### Tasks
- [ ] Build `hooks/useVoiceInput.ts` using Web Speech API (fast) OR ElevenLabs STT (accurate)
- [ ] Build `DilemmaInput.tsx` with toggle: text mode / voice mode
- [ ] Show live transcription preview while user speaks
- [ ] On stop: transcribed text fills the input and auto-submits or waits for confirm
- [ ] Handle browser permission for microphone

**Decision point:** Web Speech API = free, instant, no server. ElevenLabs STT = better accuracy, costs tokens. Start with Web Speech API, upgrade later.

**Exit criteria:** User speaks, text appears, council debates it.

---

## Phase 5 — Synthesis (Day 8)
Final verdict from the moderator.

### Tasks
- [ ] Build `/api/synthesize/route.ts` — receives full debate transcript, returns structured verdict
- [ ] System prompt: neutral moderator, extract key agreements, key disagreements, final recommendation
- [ ] Return structured JSON: `{ agreements: string[], disagreements: string[], verdict: string, confidence: "low"|"medium"|"high" }`
- [ ] Build `VerdictPanel.tsx` to display synthesis
- [ ] Add ElevenLabs TTS for moderator voice (neutral voice)

**Exit criteria:** After debate, moderator summarizes with a structured verdict and reads it aloud.

---

## Phase 6 — UI Polish (Day 9-10)
Make it look like a portfolio piece.

### Tasks
- [ ] `CouncilChamber.tsx` — three councilor cards arranged in arc/triangle layout
- [ ] Active speaker highlighted, others dimmed
- [ ] Typing animation on streaming text
- [ ] Agreement detection: if two+ councilors share a view, highlight in green
- [ ] Contradiction detection: opposing views highlighted in amber/red
- [ ] `TranscriptPanel.tsx` — full debate log, collapsible
- [ ] Smooth audio → text sync (fade in text as voice plays)
- [ ] Mobile responsive layout
- [ ] Dark theme (default)

---

## Phase 7 — Deploy (Day 11)
Ship to Vercel.

### Tasks
- [ ] Set all env vars in Vercel dashboard
- [ ] Test ElevenLabs audio streaming on Vercel (edge vs Node runtime consideration)
- [ ] Add rate limiting (simple in-memory or Upstash) to protect API keys
- [ ] Add loading/error states for all API calls
- [ ] Record demo video for portfolio

---

## Key Technical Decisions

### Streaming Architecture
Use `ReadableStream` in the route handler. Encode each chunk with a prefix:
```
data: {"councilor":"sage","chunk":"The ethical implications..."}
data: {"councilor":"oracle","chunk":"From a practical standpoint..."}
```
Frontend parses with `EventSource` or manual fetch + reader.

### Debate Context Format
Each councilor receives:
```
[System: your persona prompt]
[User: the dilemma]
[Previous: Sage said: "..."]   ← only for Oracle and Lens
[Previous: Oracle said: "..."] ← only for Lens
```

### TTS Timing
Stream text to screen immediately. Only call TTS when a full sentence is complete (detect `.`, `?`, `!`). This gives faster perceived response while keeping audio natural.

### Agreement/Contradiction Detection
After all three respond, run a lightweight 4th call:
```
Given these three responses, identify: shared positions, opposing positions. Return JSON only.
```
Use Claude Haiku or GPT-4o-mini to keep cost low.

---

## Risks & Mitigations

| Risk | Mitigation |
|---|---|
| API costs add up fast during dev | Use mock responses in dev, gate real calls behind a flag |
| ElevenLabs rate limits | Cache TTS audio for identical phrases |
| Latency (3 sequential LLM calls) | Show each response as it arrives, don't wait for all three |
| Browser autoplay blocked for audio | Require user interaction before first audio plays |

---

## Milestones

| Phase | What you can demo |
|---|---|
| 1 | "I connected to Claude" |
| 2 | "Three AIs debate my question" |
| 3 | "They speak in different voices" |
| 4 | "I can speak to them" |
| 5 | "They reach a verdict" |
| 6 | "It looks impressive" |
| 7 | "Here's the URL" |
