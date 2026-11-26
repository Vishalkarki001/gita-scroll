# 🪔 Gita Scroll

Bhagavad Gita ko **Instagram reels ki tarah** scroll karo. Har shlok ka simple Hinglish matlab, "aaj ki life mein" lesson, mood ke hisaab se feed, **AI se poochho**, audio, streak aur WhatsApp-status share image.

**Content live:** poori Gita — **18 adhyay, 701 shlok** (is dataset mein 13.1, Arjun ka sawaal, bhi gina gaya hai; kai editions ise chhod ke 700 ginte hain).

**Bhashayein:** Hinglish (default, `/`), English (`/en/…`) aur हिन्दी (`/hi/…`). Upar ke switcher se poori app — menu, mood, adhyay, har shlok ka matlab + lesson, aur AI ke jawaab — us bhasha mein badal jaati hai. Sanskrit mool path har bhasha mein same rehta hai.

Built with **Next.js 16 (App Router, Cache Components) + React 19 + Tailwind CSS 4**, installable as a **PWA**.

## Features (MVP)

| Feature | Kya karta hai |
|---|---|
| **Reels feed** | Full-screen vertical swipe (CSS scroll-snap, `100dvh`), ↑/↓ or j/k on desktop, resumes where you left off |
| **Mood feed** | 10 moods (Stress, Gussa, Darr, Dukh, Motivation, Confusion, Focus, Failure, Overthinking, Shanti) |
| **Gita se poochho** | Write your problem → Claude picks 1–3 shloks *only from our catalog* + a short reply in the app's language. **Follow-up questions** in the same thread, and **conversation history** kept only on the phone. Crisis-aware (shows Tele-MANAS 14416 / 112). Works offline (keyword → mood) without an API key |
| **18 Adhyay** | All 18 chapters with per-chapter progress |
| **Search** | Jump by verse number (`2.47`, `BG 18:66`) or search words across meaning, lesson and transliteration |
| **3 languages** | Hinglish / English / हिन्दी switcher in every header + Settings; the choice is remembered (cookie) |
| **Matlab sheet** | Bottom sheet with full Hinglish meaning, without leaving the feed |
| **Suno (audio)** | Browser text-to-speech: Sanskrit (Hindi voice) and then the meaning |
| **Share image** | 1080×1920 story card generated in the browser → native share sheet / download |
| **Streak + daily goal** | A shlok counts as read after 1.5 s on screen. Goal: 5 shlok per day |
| **Saved** | Bookmark shloks and swipe through them later |
| **Shlok pages** | `/shlok/2/47`, with SEO metadata + an auto OG image for WhatsApp link previews |
| **PWA** | Manifest, icons, offline service worker (pages + per-chapter content), security headers |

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

## Accounts, database & admin (Supabase)

Reading the Gita never needs an account. Signing in keeps the streak, saved shloks, read shloks and settings
in the account, on every phone. Same pattern as RepUp: **Supabase Auth + supabase-js + Row Level Security +
SQL migrations** (no ORM).

| Piece | Where |
|---|---|
| Login, sign-up, forgot / reset password, Google | `src/components/auth/*`, `/login`, `/reset-password`, `src/app/api/auth/callback/route.ts` |
| Profile (name, photo 256 px WebP, password, delete account) | `src/components/account/*`, `src/lib/account.ts` |
| Sync (merge on sign-in, then live writes; reads batched every ~30 s) | `src/lib/sync.ts`, `src/lib/progress-merge.ts` |
| Validation (zod) | `src/lib/auth-validation.ts` (+ database `check` constraints) |
| Admin panel (dashboard, users, logins, activity, block / rename / delete) | `/admin`, `src/components/admin/*`, `src/lib/admin-api.ts` |
| Database schema, RLS, functions | `supabase/migrations/*.sql` |
| Branded auth emails | `supabase/email-templates/*.html` |

**Security model**
- **Database = the real gate.** Every table has RLS ("only your own rows"); anonymous visitors get no access at all.
  Users may update only specific columns; ids, photo URLs and sizes are checked by `check` constraints.
- **Proxy = the front door** (`src/proxy.ts`). Verifies and refreshes the session JWT (`getClaims`), keeps
  `/reset-password` and `/admin` for signed-in users, checks the admin role in the database for `/admin`, and marks
  signed-in responses `private, no-store`.
- **Admins** only through database functions that check `is_admin()` themselves; every admin action goes to
  `admin_audit`. A user can't make themselves admin (no column privilege + a trigger). The last admin can't be
  removed; deleting a user needs their exact email.
- The secret key is **never** used by the app (only by local scripts).

**Supabase dashboard — one-time setup (by the owner)**
1. **Authentication → URL Configuration:** Site URL = your live URL (now `http://localhost:3000`); Redirect URLs:
   `http://localhost:3000/**` and later `https://<your-domain>/**`.
2. **Authentication → Emails → Templates:** paste `supabase/email-templates/confirm-signup.html` into *Confirm signup*
   and `reset-password.html` into *Reset password* (links use `token_hash`, so they work on any phone).
3. **Authentication → Providers → Email:** minimum password length **8**.
4. **Before launch — Authentication → Emails → SMTP:** add your own SMTP (e.g. Resend). Supabase's built-in email is
   only for testing (very low hourly limit).
5. **Google login (optional):** Google Cloud Console → OAuth client (Web), redirect URI
   `https://<project-ref>.supabase.co/auth/v1/callback`; then Authentication → Providers → Google, paste ID + secret.
6. **Make yourself admin** (SQL editor): `update public.profiles set role = 'admin' where email = 'you@example.com';`
7. **GitHub → Settings → Secrets → Actions:** `SUPABASE_DB_PASSWORD`, so `.github/workflows/supabase-migrations.yml`
   applies new migrations on every push to `main`.

## Commands

```bash
npm run dev          # http://localhost:3000
npm run build        # production build (~2,350 pages prerendered: 3 languages × 701 shloks + feeds)
npm start
npm run check        # typecheck + lint + tests
npm test             # node:test (streak, content + translations, search, i18n, accounts/merge, AI matcher)
npm run test:rls     # security test against the real Supabase: 55 checks (needs .env with the secret key)
npm run loadtest:site            # k6: anonymous readers (BASE=…, PEAK=…)
RATE=100 npm run loadtest:db     # k6: signed-in readers' batched writes to Supabase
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
│   ├── proxy.ts                   # language routing: / → hidden /hl, /en, /hi; remembers the choice
│   ├── i18n/                      # config (languages, localize), dictionaries/{hl,en,hi}.ts, server + client helpers
│   ├── app/
│   │   ├── [lang]/                # every page, once per language (root layout lives here)
│   │   │   ├── page.tsx           # /            For You reels feed
│   │   │   ├── mood/  chapters/   # /mood, /mood/[mood], /chapters, /chapters/[chapter]
│   │   │   ├── shlok/[chapter]/[verse]/  # detail page + opengraph-image
│   │   │   ├── search/  ask/      # Shlok dhoondho, Gita se poochho
│   │   │   ├── saved/  me/  offline/  not-found.tsx
│   │   ├── content/[lang]/[chapter]/  # static JSON per adhyay + language (feeds load these on demand)
│   │   ├── api/ask/               # Claude route
│   │   ├── manifest.ts  globals.css
│   ├── components/
│   │   ├── feed/                  # ShlokFeed (scroll engine), ShlokCard, FeedHeader, SavedFeed
│   │   ├── shlok/                 # ShlokText, ShlokActions (save/listen/share), MeaningSheet
│   │   ├── layout/                # BottomNav, PageHeader, StreakChip, MyJourney, ChapterProgress
│   │   ├── ask/                   # AskGita (question → answer UI)
│   │   └── pwa/                   # ServiceWorkerRegister
│   ├── content/                   # ✍️ ALL Gita content lives here
│   │   ├── sanskrit/chapter-XX.json   # generated, never hand-edit
│   │   ├── explanations/chapter-XX.ts # our Hinglish meaning + lesson + moods (the base)
│   │   ├── translations/{en,hi}/chapter-XX.ts # English + Hindi meaning + lesson
│   │   ├── chapters.ts  moods.ts  i18n.ts     # i18n.ts: chapter/mood/speaker text in en + hi
│   ├── lib/
│   │   ├── gita.ts                # content API (server): getForYouFeed, getMoodShloks…
│   │   ├── ask/                   # claude.ts (Claude call), catalog.ts, local-matcher.ts (offline + crisis)
│   │   ├── store.ts               # localStorage store (useSyncExternalStore)
│   │   ├── content-client.ts      # browser cache of /content/[lang]/[chapter] files
│   │   ├── search.ts  continuation.ts  # search + "sentence continues in 12.14" helpers
│   │   ├── streak.ts              # pure streak/day logic (unit-tested)
│   │   ├── share-card.ts          # canvas story image
│   │   ├── speech.ts              # text-to-speech
│   │   └── paths.ts  speakers.ts  fonts.ts  site.ts
│   └── types/gita.ts
└── tests/                         # node:test, no extra deps
```

## Content workflow

1. Sanskrit + transliteration (public domain, Unlicense) is imported for all 18 chapters:
   ```bash
   curl -sSL -o /some/dir/verse.json https://raw.githubusercontent.com/gita/gita/main/data/verse.json
   npm run import:sanskrit -- /some/dir/verse.json 1 2 3 … 18
   ```
   `scripts/import-sanskrit.mjs` fixes known source errors (lines drifting between verses, missing ॐ in 17.23, unsplit lines); tests keep them fixed.
2. `src/content/explanations/chapter-XX.ts` is the Hinglish base: `meaning`, `lesson` (≤ 90 chars), `moods`, `highlight`.
3. `src/content/translations/{en,hi}/chapter-XX.ts` hold the English and Hindi `meaning` + `lesson` for the same verses.
   A meaning that starts/ends with "…" or "—" continues in the neighbouring verse; translations keep the same markers.
4. Run `npm run check`. Tests fail if any verse is missing in any language, a lesson is too long, or markers don't match.

## Content & copyright

- **Sanskrit text + transliteration**: from [gita/gita](https://github.com/gita/gita) (Unlicense / public domain).
- **Hinglish meanings and lessons**: written fresh for this app. No published translation (Gita Press, ISKCON, etc.) is copied.
- ⚠️ Before a public launch, get the explanations reviewed once by a Gita scholar, and the Hindi read once by a native editor.

## Gita se poochho — how it works

- `POST /api/ask` (`{ question, lang, history }`) → `src/lib/ask/claude.ts` calls **Claude Opus 5.5** (`claude-opus-5-5`, effort `medium`) with:
  - **Structured outputs** (`output_config.format` JSON schema) → always valid JSON, validated again with zod.
  - The full verse catalog in the system prompt with **prompt caching** (identical bytes every request → cheap repeat calls).
  - **Server-side refusal fallback** (`fallbacks: "default"`), returned ids are checked against the catalog (no invented verses).
  - **Reply language** as a mid-conversation system message after the user's question, so the cached prompt is shared by all three languages.
  - **Follow-ups:** up to 4 earlier turns are sent back as plain text (no thinking blocks), validated with zod on the server.
- Cost (Opus 5.5, ~70K-token cached catalog): roughly $0.04–0.05 per question once the cache is warm; the first question after ~5 idle minutes rewrites the cache (~$0.35).
- Safety: model sets `crisis`; a keyword check is a second safety net → UI shows Tele-MANAS (14416) and 112 first.
- No key / API error / refusal → **offline answer** from `local-matcher.ts` (keyword → mood → famous shloks).
- Rate limit: 12 questions / 10 min per IP (in-memory; use Upstash/Redis when running multiple instances).

## Deploy

Deploy on Vercel and set:
- `ANTHROPIC_API_KEY`: enables the AI guide.
- `NEXT_PUBLIC_SITE_URL=https://your-domain`: used for share links and OG images.

## Roadmap

**Phase 1 — core app (done)**
- [x] All 18 chapters, 701 shloks (Sanskrit + Hinglish meaning + lesson + moods)
- [x] English + हिन्दी versions of the whole app and all content, with a language switcher
- [x] "Gita se poochho" with follow-up questions and on-device history
- [x] Search, per-chapter content loading, offline content cache

**Phase 2 — accounts + database (done)**
- [x] Supabase Auth: email + password, forgot / reset password, Google (switch on in the dashboard)
- [x] Profile: name, photo, password change, delete account
- [x] Sync: streak, read shloks, saved shloks, settings (Ask history stays on the phone by design)
- [x] Admin panel: dashboard, users, sign-ins, activity, audit log
- [x] Security: RLS + proxy + 55-check security test, gitleaks, database linter

**Phase 3 — launch**
- [ ] Push to GitHub, deploy on Vercel (`ANTHROPIC_API_KEY`, `NEXT_PUBLIC_SITE_URL`)

**Later**
- [ ] Pre-recorded audio (better Sanskrit pronunciation), push notification for "Aaj ka shlok"
- [ ] Quiz, chapter badges, family streaks
- [ ] Premium (₹49–99/month) with **clear trial-end reminders** (the #1 complaint in other Gita apps)
