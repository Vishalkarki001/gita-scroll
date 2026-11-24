# 🪔 Gita Scroll

Bhagavad Gita ko **Instagram reels ki tarah** scroll karo. Har shlok ka simple Hinglish matlab, "aaj ki life mein" lesson, mood ke hisaab se feed, **AI se poochho**, audio, streak aur WhatsApp-status share image.

**Content live:** Adhyay 2 (Sankhya Yog, 72), 3 (Karm Yog, 43), 18 (Moksh Sanyas Yog, 78) = **193 shlok**.

Built with **Next.js 16 (App Router, Cache Components) + React 19 + Tailwind CSS 4**, installable as a **PWA**.

## Features (MVP)

| Feature | Kya karta hai |
|---|---|
| **Reels feed** | Full-screen vertical swipe (CSS scroll-snap, `100dvh`), ↑/↓ or j/k on desktop, resumes where you left off |
| **Mood feed** | 10 moods (Stress, Gussa, Darr, Dukh, Motivation, Confusion, Focus, Failure, Overthinking, Shanti) |
| **Gita se poochho** | Write your problem → Claude picks 1–3 shloks *only from our catalog* + a short Hinglish reply. Crisis-aware (shows Tele-MANAS 14416 / 112). Works offline (keyword → mood) without an API key |
| **18 Adhyay** | Chapter list with per-chapter progress (2, 3, 18 live; the rest "jald aa raha hai") |
| **Matlab sheet** | Bottom sheet with full Hinglish meaning, without leaving the feed |
| **Suno (audio)** | Browser text-to-speech: Sanskrit (Hindi voice) and then the meaning |
| **Share image** | 1080×1920 story card generated in the browser → native share sheet / download |
| **Streak + daily goal** | A shlok counts as read after 1.5 s on screen. Goal: 5 shlok per day |
| **Saved** | Bookmark shloks and swipe through them later |
| **Shlok pages** | `/shlok/2/47`, with SEO metadata + an auto OG image for WhatsApp link previews |
| **PWA** | Manifest, icons, offline service worker, security headers |

## Setup

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY for the AI guide (optional)
npm run dev
```

## Design system: "Pothi"

The look is based on a hand-written Gita manuscript (pothi), not a generic app template.

- **Light ("Kaagaz")**: old paper `#f4ecdd`, black ink `#211a14`, sindoor red `#b5361b` for verse numbers and accents.
- **Dark ("Raat")**: diya-lit warm black `#15110d`, paper-coloured text, brighter sindoor `#ec6a40`.
- **Theme**: Light / Dark / follow the phone. It is applied by an inline `<head>` script before first paint, so there is no flash. Settings are on the Meri Yatra page.
- **Type**:
  - Rozha One for display text (Indian print poster style).
  - Mukta for body text (Ek Type).
  - Tiro Devanagari Sanskrit for shloks and Devanagari numerals.
- **Signature details**:
  - Each verse ends with a red `॥४७॥`, like manuscript verse numbers.
  - Manuscript corner frame and paper grain.
  - A diya streak: lit while the streak is alive, plus 5 diyas for the daily goal.
  - Mood icons instead of emoji.
- **Tokens**: all colours are semantic CSS variables in `src/app/globals.css` (`bg`, `surface`, `ink`, `muted`, `line`, `accent`…). Components never use raw colours.
- `assets/fonts/RozhaOne-Regular.ttf` (OFL, licence alongside) is used for the OG preview images.

## PWA

- Install card on the Meri Yatra page: the native prompt on Android/Chrome, and "Share → Add to Home Screen" steps on iPhone.
- Service worker: offline pages and an `/offline` fallback. When a new version is waiting, the app shows **"Naya version aaya — Refresh"** instead of silently keeping a stale build.

## Commands

```bash
npm run dev          # http://localhost:3000
npm run build        # production build (418 pages prerendered)
npm start
npm run check        # typecheck + lint + tests
npm test             # node:test (streak, content integrity for all chapters, AI matcher)
npm run icons        # regenerate app icons (needs Python Pillow)
```

## Folder structure

```
gita-scroll/
├── public/
│   ├── icons/                     # PWA icons (generated)
│   └── sw.js                      # service worker (offline)
├── scripts/
│   ├── import-sanskrit.mjs        # public-domain dataset → src/content/sanskrit/*.json
│   └── generate-icons.py          # diya app icon
├── src/
│   ├── app/                       # Routes only (thin pages)
│   │   ├── page.tsx               # /            For You reels feed
│   │   ├── mood/                  # /mood, /mood/[mood]
│   │   ├── chapters/              # /chapters, /chapters/[chapter]
│   │   ├── shlok/[chapter]/[verse]/  # detail page + opengraph-image
│   │   ├── ask/  api/ask/         # Gita se poochho (UI + Claude route)
│   │   ├── saved/  me/            # bookmarks, Meri Yatra (streak + settings)
│   │   ├── manifest.ts  layout.tsx  globals.css  not-found.tsx
│   ├── components/
│   │   ├── feed/                  # ShlokFeed (scroll engine), ShlokCard, FeedHeader, SavedFeed
│   │   ├── shlok/                 # ShlokText, ShlokActions (save/listen/share), MeaningSheet
│   │   ├── layout/                # BottomNav, PageHeader, StreakChip, MyJourney, ChapterProgress
│   │   ├── ask/                   # AskGita (question → answer UI)
│   │   └── pwa/                   # ServiceWorkerRegister
│   ├── content/                   # ✍️ ALL Gita content lives here
│   │   ├── sanskrit/chapter-XX.json   # generated, never hand-edit
│   │   ├── explanations/chapter-XX.ts # our Hinglish meaning + lesson + moods
│   │   ├── chapters.ts  moods.ts
│   ├── lib/
│   │   ├── gita.ts                # content API (server): getForYouFeed, getMoodShloks…
│   │   ├── ask/                   # claude.ts (Claude call), catalog.ts, local-matcher.ts (offline + crisis)
│   │   ├── store.ts               # localStorage store (useSyncExternalStore)
│   │   ├── streak.ts              # pure streak/day logic (unit-tested)
│   │   ├── share-card.ts          # canvas story image
│   │   ├── speech.ts              # text-to-speech
│   │   └── paths.ts  speakers.ts  fonts.ts  site.ts
│   └── types/gita.ts
└── tests/                         # node:test, no extra deps
```

## Adding a new chapter (e.g. Chapter 3)

1. Download the dataset (public domain, Unlicense) and import:
   ```bash
   curl -sSL -o /tmp/gita/verse.json https://raw.githubusercontent.com/gita/gita/main/data/verse.json
   npm run import:sanskrit -- /tmp/gita/verse.json 3
   ```
2. Create `src/content/explanations/chapter-03.ts` (copy the chapter-02 shape: `meaning`, `lesson` ≤ 90 chars, `moods`, `highlight`).
3. Register it in `SOURCES` in `src/lib/gita.ts`.
4. Run `npm run check`. The build throws if any verse is missing an explanation.

## Content & copyright

- **Sanskrit text + transliteration**: from [gita/gita](https://github.com/gita/gita) (Unlicense / public domain).
- **Hinglish meanings and lessons**: written fresh for this app. No published translation (Gita Press, ISKCON, etc.) is copied.
- ⚠️ Before a public launch, get the explanations reviewed once by a Gita scholar.

## Gita se poochho — how it works

- `POST /api/ask` → `src/lib/ask/claude.ts` calls **Claude Opus 5.5** (`claude-opus-5-5`, effort `medium`) with:
  - **Structured outputs** (`output_config.format` JSON schema) → always valid JSON, validated again with zod.
  - The full verse catalog in the system prompt with **prompt caching** (identical bytes every request → cheap repeat calls).
  - **Server-side refusal fallback** (`fallbacks: "default"`), returned ids are checked against the catalog (no invented verses).
- Safety: model sets `crisis`; a keyword check is a second safety net → UI shows Tele-MANAS (14416) and 112 first.
- No key / API error / refusal → **offline answer** from `local-matcher.ts` (keyword → mood → famous shloks).
- Rate limit: 12 questions / 10 min per IP (in-memory; use Upstash/Redis when running multiple instances).

## Deploy

Deploy on Vercel and set:
- `ANTHROPIC_API_KEY`: enables the AI guide.
- `NEXT_PUBLIC_SITE_URL=https://your-domain`: used for share links and OG images.

## Roadmap

- [x] Chapters 2, 3, 18
- [ ] Chapters 1, 4–17 content (same workflow)
- [x] "Gita se poochho" AI guide (framed as a guide, not as Krishna)
- [ ] Chat history for "Poochho" + follow-up questions
- [ ] Pre-recorded / TTS-generated audio files (better Sanskrit pronunciation)
- [ ] Video reels per shlok (via the concept/reel engine) for Instagram growth
- [ ] Login + cloud sync (Supabase), push notification for "Aaj ka shlok"
- [ ] Quiz, chapter badges, family streaks
- [ ] Premium (₹49–99/month) with **clear trial-end reminders** (the #1 complaint in other Gita apps)
