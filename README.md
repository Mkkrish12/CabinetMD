# CabinetMD

**Your AI Medication Safety Copilot.**

A polished, mobile-first healthcare hackathon demo — a calm, warm home for every medication in the house. CabinetMD helps a user (often an older adult, or a caregiver) build a digital medicine cabinet, understand what they take, stay on schedule, check daily safety, and get travel-ready.

> Demo data — not medical advice. For informational purposes only.

---

## How to run

```bash
npm install
npm run dev
```

Then open the printed URL (default http://localhost:5173/).

Other scripts:

```bash
npm run build     # type-check + production build
npm run preview   # preview the production build
```

The app opens straight into a preloaded cabinet for **Eleanor Whitfield** — it is never empty on first run. All state persists to `localStorage` (key `cabinetmd`), so it survives refresh.

---

## Gemma AI setup

CabinetMD runs on **Google's Gemma** and supports two backends. Pick one — if Gemma is unreachable, every feature gracefully falls back to built-in responses, so the app always works.

You can configure the provider either **in the app** (tap the **Gemma** pill → settings) or with a **`.env`** file (copy `.env.example` → `.env`). Env vars used:

| Variable | Purpose |
| --- | --- |
| `VITE_GEMMA_PROVIDER` | `ollama` (local) or `google` (hosted API) |
| `VITE_GEMMA_API_KEY` | Google AI Studio API key (provider = google) |
| `VITE_GOOGLE_MODEL` | Gemma model name, e.g. `gemma-3-27b-it` |
| `VITE_OLLAMA_URL` | Ollama endpoint (default `http://localhost:11434`) |
| `VITE_GEMMA_MODEL` / `VITE_GEMMA_VISION_MODEL` | Ollama model tags (default `gemma3`) |

> Security: `VITE_*` values are **inlined into the client bundle and are public**. Use a restricted/disposable key for demos, never a production secret.

---

### Option A — Google AI Studio API (hosted, key-based)

Call Gemma over HTTPS with an API key — no local install.

1. Get a key at **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)**.
2. Copy env and add your key:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_GEMMA_PROVIDER=google
   VITE_GEMMA_API_KEY=YOUR_KEY
   VITE_GOOGLE_MODEL=gemma-3-27b-it
   ```
3. Start the app (`npm run dev`). Or skip `.env` entirely: open the app → **Gemma** pill → set Provider = **Google API**, paste the key, **Test connection**.

The app calls:
```
POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}
```
with a `contents` payload (and `inline_data` image parts for label scanning). Available Gemma models include `gemma-3-27b-it`, `gemma-3-12b-it`, and `gemma-3-4b-it`.

---

### Option B — Ollama (local, on-device, no key)

#### 1. Install Ollama and pull Gemma

```bash
# after installing Ollama from https://ollama.com
ollama pull gemma3        # multimodal: text + vision (label scanning)
```

`gemma3` handles both text and images. You can use a smaller/faster tag (e.g. `gemma3:4b`) or a text-only model (`gemma2`) — just set it in the app's AI settings.

#### 2. Allow the browser to call Ollama (CORS)

The web app runs on `http://localhost:5173` and calls Ollama on `http://localhost:11434`, which is cross-origin. Allow it by setting `OLLAMA_ORIGINS` before starting Ollama:

- **Windows (PowerShell):**
  ```powershell
  setx OLLAMA_ORIGINS "*"
  # then fully quit Ollama (system tray) and relaunch it
  ```
- **macOS/Linux:**
  ```bash
  export OLLAMA_ORIGINS="*"
  ollama serve
  ```

#### 3. Connect in the app

Open the app, tap the **Gemma** pill (top-right of Home or Safety) → **Test connection**. Green means you're live. From there you can toggle Gemma on/off and change the endpoint / text model / vision model.

---

### What Gemma powers

| Feature | How Gemma is used |
| --- | --- |
| **Add by Voice** | Browser speech-to-text → Gemma extracts structured medication fields |
| **Scan Prescription** | Gemma 3 **vision** reads the uploaded label image |
| **Can I…?** chat | Gemma answers using your actual cabinet as context |
| **Medication Audit** | Gemma reviews meds for duplicates, interactions, expiry, low stock |
| **Today's Safety Brief** | Gemma generates food/coffee/alcohol/OTC/timing guidance |
| **Plain-language summaries** | Gemma writes a friendly one-liner for newly added meds |

> Note: Gemma is a text + vision model, so voice works as *speech-to-text (browser) → Gemma understanding*. Everything degrades gracefully to curated fallbacks when Gemma is offline.

---

## Demo script (2–3 minutes)

1. **Onboarding** — Welcome + a clear "this is a demo, sample data" disclaimer. Tap **Explore the demo** (fires confetti and loads the cabinet).
2. **Home** — "Good morning, Eleanor!" with a 5-card **Medication Brief** and a **Cabinet Summary** (8 meds · 3 reminders · 3 safety alerts · 1 expired).
3. **Cabinet** — 8 medication cards including an expired Amoxicillin. Tap **Lisinopril** to open its detail page and show the **24-month adherence chart**.
4. **Add** (center + button) — Show **Scan Medicine Cabinet**: upload any image → staged AI scan → 8 detected meds → *Add all*. (Also try **Add by Voice** and **Manual**.)
5. **Safety Copilot** — the headline feature:
   - **Brief**: Food / Coffee / Alcohol / OTC / Timing cards.
   - **Audit**: run the scan → red/yellow/green findings across 8 meds & 28 pairs.
   - **Can I…?**: tap *Can I eat grapefruit?* → a structured answer card.
   - **OTC Checker**: tap Tylenol/DayQuil → duplicate & interaction warnings.
6. **Reminders** — mark a dose **Skip** → a simulated "Alert sent to Emma (Daughter)" toast + family log entry.
7. **Travel** — pick **South Korea**, set dates → **Travel Readiness Report**, per-med authorization guidance, **Travel Supply** (12-day trip → 12 Lisinopril, 24 Metformin), and a checklist.

---

## Features

- **6 screens** in a thumb-friendly, 430px mobile frame: Home, Cabinet, Add, Safety, Reminders, Travel.
- **AI Safety Copilot** — daily safety brief, medication audit, "Can I…?" chat, OTC ingredient checker.
- **4 ways to add a medication** — scan cabinet, scan prescription (OCR), voice (Web Speech API + scripted fallback), manual — all with realistic staged "AI" loaders.
- **Travel intelligence** — country readiness rules, controlled-med guidance, supply calculator, packing checklist, shareable summary.
- **Seeded synthetic data** — patient profile, 8 medications, deterministic 24-month adherence history, family notification log.
- **Premium polish** — Framer Motion transitions, card micro-interactions, loading shimmer, confetti on cabinet build, warm empty/success states.
- **Persistent** — everything saved to `localStorage`; no backend, no auth.

## Tech stack

React + TypeScript · Vite · Tailwind CSS · Zustand (persist) · React Router · Framer Motion · Recharts · lucide-react · canvas-confetti · **Gemma (via Ollama)** for on-device AI.

## Project structure

```
src/
  components/      Reusable UI (AppShell, BottomNav, cards, PillIcon, ScanLoader, Toaster, MedForm…)
    ui/            Primitives (Button, Card, Badge, Input, Switch)
  data/mockData.ts Synthetic patient, meds, safety/audit/canI/OTC/travel content, adherence generator
  lib/             utils, severity styles, confetti, voice parsing
  pages/           Onboarding, Home, Cabinet, MedicationDetail, AddMedication, Safety, Reminders, Travel
  store/           Zustand app store (persisted) + toast store
  types.ts         Shared types
```

---

## Future roadmap

- Real OCR (label scanning) and on-device pill recognition.
- Live interaction/duplicate checking against a clinical drug database.
- Real reminders via push/SMS and true caregiver notifications.
- Pharmacy refill and Apple Health / Google Fit integrations.
- Accounts, multi-profile households, and secure cloud sync.
- Localization and full screen-reader accessibility pass.

## Known limitations

- **Not a medical device.** Nothing here is clinically validated or medical advice.
- AI features run on **Gemma via Ollama**; when Gemma is offline they fall back to curated built-in responses.
- Voice input uses the browser Web Speech API when available and falls back to a scripted transcript otherwise. Gemma then extracts the structured fields.
- Data is stored only in the browser's `localStorage` — no server, auth, or cross-device sync.
- Travel rules and drug guidance are illustrative examples, not official regulatory guidance.
