# 🪔 Gita Scroll

Read the Bhagavad Gita **like reels**. Every shlok comes with a simple meaning, a lesson for today, shloks for your mood, **Ask the Gita** (AI), audio, a daily streak and a share image for WhatsApp status.

- **The whole Gita:** 18 chapters, 701 shloks (this edition numbers Arjun's question as 13.1; editions that skip it count 700).
- **Languages:** English (default) and हिन्दी. The switcher changes the whole app — menus, moods, chapters, every meaning and lesson, and the AI's answers. The Sanskrit text is the same in both.
- **Every device:** a full-screen reel feed with a bottom menu on phones; a sidebar, a centred reel column and wider grids on tablets and desktops. Light and dark themes.
- **Public Gita library (no login, indexed by search engines):** a landing page at `/`, every chapter (`/bhagavad-gita/chapter-2`), every verse (`/bhagavad-gita/chapter-2/verse-47`) and topic pages (`/bhagavad-gita/for/stress`), in English and Hindi — 1,462 pages, with sitemap, structured data and `llms.txt`. Keyword map: [docs/SEO-KEYWORDS.md](docs/SEO-KEYWORDS.md).
- **The app is for members:** feed, moods, Ask, saved shloks, streak and admin open after logging in (email + password or Google). Progress and Ask conversations live in the account — on every phone.

Built with **Next.js 16 + React 19 + Tailwind CSS 4 + shadcn/ui (Radix)**, installable as a **PWA**.

## Features

| Feature | What it does |
|---|---|
| **Every shlok, in order** | Open a chapter → verse 1 to the last, like reels. Previous / next on every shlok page |
| **Reels feed** | Full-screen vertical swipe; on desktop ↑/↓ buttons and keys. Resumes where you left off |
| **Mood feed** | 10 moods — stress, anger, fear, grief, motivation, confusion, focus, failure, overthinking, peace |
| **Ask the Gita** | Describe your problem → 1–3 fitting shloks and a short answer. Follow-up questions, conversations saved in your account, 20 questions a day. Helplines (Tele-MANAS 14416 / 112) come first when someone is in distress |
| **Search** | By verse number (`2.47`, `BG 18:66`) or by words in meaning, lesson and transliteration |
| **Listen** | Sanskrit first, then the meaning, in a calm voice |
| **Share image** | 1080×1920 story card → share or download |
| **Streak + daily goal** | 5 shloks a day keeps the diya lit |
| **Account** | Sign up / log in (email + password or Google), forgot password, edit name and photo, change password, delete account. Strong passwords (8+ characters with a letter, a number and a special character). Every result shows as a toast |
| **Admin panel** | Its own sidebar: dashboard, users (search, filters, details, make admin, block, rename, delete) and activity |
| **PWA** | Install to the home screen; read offline |

## Design: "Pothi"

The look comes from a hand-written Gita manuscript (pothi), not a generic template.

- **Light ("Paper")**: old paper `#f4ecdd`, black ink `#211a14`, sindoor red `#b5361b`.
- **Dark ("Night")**: diya-lit warm black `#15110d`, paper-coloured text, brighter sindoor `#ec6a40`.
- **Fonts**: Rozha One (headings), Mukta (text), Tiro Devanagari Sanskrit (shloks).
- **Details**: a red `॥४७॥` at the end of every verse, manuscript corner frames and paper grain, diyas for the streak, hand-drawn mood icons.
- **Components**: shadcn/ui on Radix — sidebar, dropdown menus, dialogs, sheets, tooltips and Sonner toasts — in the Pothi colours.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run check   # typecheck + lint + tests
```

## Folder structure

```
src/
├── app/[lang]/        # every page, per language (feed, mood, chapters, shlok, search, ask, me, login, admin…)
├── components/        # feed, shlok, layout (sidebar, menus, headers), ask, account, auth, admin, ui (shadcn)
├── content/           # ✍️ the whole Gita
│   ├── sanskrit/          # original text (generated, never edited by hand)
│   ├── explanations/      # base explanations + moods + highlights
│   └── translations/      # English + Hindi meaning and lesson
├── i18n/              # languages: config + dictionaries/{en,hi}.ts
└── lib/               # content, search, streak, audio, share image, account helpers
tests/                 # node:test
```

## Content & copyright

- **Sanskrit text + transliteration**: [gita/gita](https://github.com/gita/gita) (Unlicense / public domain).
- **Meanings and lessons** (English and Hindi): written fresh for this app — not copied from any published translation (Gita Press, ISKCON, etc.).
- Rozha One (OFL) is used for share images, in `assets/fonts/`.

## Roadmap

- [x] The whole Gita, English + Hindi, search, Ask the Gita
- [x] Accounts, sync, profile, admin panel
- [x] Responsive design for every device, light and dark
- [ ] Launch
- [ ] Pre-recorded audio, a "Shlok of the day" notification
- [ ] Quiz, chapter badges, family streaks
