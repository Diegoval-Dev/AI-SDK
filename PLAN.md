# The Council — Build Plan

## Phase 1 — Foundation ✅
Scaffold + one real API call end-to-end.

### Tasks
- [x] `npx create-next-app@latest` with TypeScript + Tailwind + App Router
- [x] Install AI SDK: `ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`
- [x] Install ElevenLabs: `elevenlabs`
- [x] Set up `.env.local` with all API keys
- [x] Define types in `lib/types.ts`
- [x] Define councilor personas in `lib/councilors.ts`
- [x] Build `/api/council/route.ts` — streaming via SSE
- [x] Verify streaming works (curl test confirmed)

**Notes:** Gemini required `gemini-2.5-flash` (2.0 deprecated). AI SDK v6 uses `maxOutputTokens` not `maxTokens`. Gemini 2.5 Flash needs `thinkingBudget: 0` + higher token limit or response is truncated.

---

## Phase 2 — Orchestration + UI ✅
Three models debate sequentially. Frontend renders it live.

### Tasks
- [x] Sequential SSE stream: Sage → GPT → Lens, each with previous context
- [x] `hooks/useCouncil.ts` — SSE parser + per-councilor state
- [x] `components/CouncilChamber.tsx` — root client component
- [x] `components/CouncilorCard.tsx` — streaming text, active glow, color accents
- [x] `components/DilemmaInput.tsx` — textarea + example dilemmas
- [x] `components/VerdictPanel.tsx` — structured moderator verdict
- [x] `app/council/page.tsx` — main page
- [x] Redirect `/` → `/council`

---

## Phase 3 — Voice Output ✅
Each councilor speaks with a distinct ElevenLabs voice.

### Tasks
- [x] `/api/tts/route.ts` — ElevenLabs TTS proxy, streams audio buffer
- [x] `useCouncil.ts` — audio queue: fetch TTS on councilor done, play sequentially
- [x] No voice overlap — queue chains promises
- [x] TTS failure is silent (does not break debate flow)
- [x] Spanish voices configured via `ELEVENLABS_VOICE_*` env vars

**Notes:** Audio plays concurrently with next councilor's text streaming — good UX. Browser autoplay works because user gesture (button click) precedes audio.

---

## Phase 4 — Voice Input
Let user speak their dilemma instead of typing.

### Tasks
- [ ] Build `hooks/useVoiceInput.ts` using Web Speech API
- [ ] Add mic button to `DilemmaInput.tsx`
- [ ] Show live transcription preview while user speaks
- [ ] On stop: transcribed text fills input, user confirms before submitting
- [ ] Handle microphone permission denial gracefully

**Decision:** Web Speech API (free, instant, no server) over ElevenLabs STT. Upgrade later if accuracy is insufficient.

---

## Phase 5 — Synthesis Polish
Moderator verdict improvements.

### Tasks
- [ ] ElevenLabs TTS for moderator voice after verdict displays
- [ ] Better JSON parsing fallback if Claude Haiku returns malformed JSON
- [ ] Confidence badge styling improvements

---

## Phase 6 — UI Polish
Make it portfolio-worthy visually.

### Tasks
- [ ] Agreement/contradiction detection between councilor responses
- [ ] Highlight shared positions in green, opposing in amber
- [ ] Smooth fade-in for VerdictPanel
- [ ] Mobile layout improvements
- [ ] Loading skeleton while first councilor warms up

---

## Phase 7 — Deploy
Ship to Vercel.

### Tasks
- [ ] Set all env vars in Vercel dashboard
- [ ] Test ElevenLabs audio streaming on Vercel (Node runtime confirmed)
- [ ] Add basic rate limiting to protect API keys
- [ ] Record demo video for portfolio

---

## Key Technical Decisions

| Decision | Choice | Reason |
|---|---|---|
| Streaming format | SSE (`data: JSON\n\n`) | Simple, native fetch + ReadableStream |
| Gemini model | `gemini-2.5-flash` | 2.0-flash deprecated |
| Gemini thinking | `thinkingBudget: 0` | Prevent thinking tokens eating output budget |
| Audio queuing | Promise chain | Simple, no library needed, guarantees order |
| TTS timing | After full response | Sentence-level chunking adds complexity, full response sounds better |
| Voice input | Web Speech API | Free, instant, no latency |

## Risks & Mitigations

| Risk | Status | Mitigation |
|---|---|---|
| API costs during dev | Active | Use short dilemmas; test curl before UI |
| ElevenLabs rate limits | Monitoring | Cache is not needed at current volume |
| Latency (3 sequential LLM calls) | Acceptable | Text streams immediately; ~15-20s total |
| Browser autoplay blocked | Resolved | User gesture (button click) precedes all audio |
