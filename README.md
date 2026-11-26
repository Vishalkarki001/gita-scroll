# 🪔 Gita Scroll

Bhagavad Gita ko **Instagram reels ki tarah** scroll karo. Har shlok ka simple matlab, "aaj ki life mein" lesson, mood ke hisaab se feed, **Gita se poochho** (AI), audio, streak aur WhatsApp-status share image.

- **Poori Gita:** 18 adhyay, 701 shlok (is dataset mein 13.1, Arjun ka sawaal, bhi gina gaya hai; kai editions ise chhod ke 700 ginte hain).
- **3 bhashayein:** Hinglish (default), English aur हिन्दी. Upar ke switcher se poori app — menu, mood, adhyay, har shlok ka matlab + lesson, aur AI ke jawaab — us bhasha mein badal jaati hai. Sanskrit mool path har bhasha mein same rehta hai.
- **Har device pe:** phone pe reels jaisa full-screen feed aur neeche menu; tablet aur desktop pe side menu, beech mein reel column aur bade grids.
- **Sirf members ke liye:** login (email + password ya Google) ke baad hi app khulti hai. Streak, saved shlok, padhe hue shlok aur "Gita se poochho" ki baatein account mein rehti hain — har phone pe saath.

Built with **Next.js 16 + React 19 + Tailwind CSS 4**, installable as a **PWA**.

## Features

| Feature | Kya karta hai |
|---|---|
| **Har shlok, ek ek karke** | Adhyay kholo → shlok 1 se aakhri tak reels ki tarah. Har shlok page pe pichhla / agla |
| **Reels feed** | Full-screen vertical swipe. Desktop pe ↑/↓ buttons aur keys. Jahan chhoda tha wahi se shuru |
| **Mood feed** | 10 moods — Stress, Gussa, Darr, Dukh, Motivation, Confusion, Focus, Failure, Overthinking, Shanti |
| **Gita se poochho** | Apni problem likho → 1–3 sahi shlok aur chhota sa jawaab, app ki bhasha mein. Follow-up sawaal bhi; pichhli baatein account mein save, kabhi bhi khol ke aage poochho. Roz 20 sawaal. Mushkil waqt mein helpline (Tele-MANAS 14416 / 112) pehle dikhti hai |
| **18 Adhyay** | Saare adhyay, har adhyay ki progress ke saath |
| **Search** | Shlok number (`2.47`, `BG 18:66`) ya shabd se dhoondho — matlab, lesson aur transliteration mein |
| **Matlab sheet** | Feed chhode bina poora matlab |
| **Suno** | Pehle Sanskrit, phir matlab — shaant aawaaz mein |
| **Share image** | 1080×1920 story card → share ya download |
| **Streak + daily goal** | Roz 5 shlok, diya jalta rahe |
| **Saved** | Shlok bookmark karo, baad mein swipe karke padho |
| **Account** | Email + password ya Google se login, password bhool gaye, profile (naam + photo), password badlo, account delete. Saari baatein toast mein batayi jaati hain |
| **Shlok pages** | `/shlok/2/47` — WhatsApp link preview ke liye apni image ke saath |
| **PWA** | Home screen pe install, offline bhi padh sakte ho |

## Design: "Pothi"

Look ek haath se likhi Gita pothi (manuscript) se aata hai, kisi generic app template se nahi.

- **Light ("Kaagaz")**: purana kaagaz `#f4ecdd`, kaali syaahi `#211a14`, sindoor laal `#b5361b`.
- **Dark ("Raat")**: diye ki roshni wala garam kaala `#15110d`, kaagaz rang ka text, tez sindoor `#ec6a40`.
- **Theme**: Light / Dark / phone ke hisaab se — bina flash ke.
- **Fonts**: Rozha One (headings), Mukta (text), Tiro Devanagari Sanskrit (shlok aur Devanagari ank).
- **Details**: har shlok ke ant mein laal `॥४७॥`, pothi jaisa kona-frame aur kaagaz ka grain, streak ke liye diye, mood ke liye apne icons.
- **Responsive**: phone (bottom menu), tablet aur desktop (side menu, beech mein reel column, adhyay/mood grids) — sab ek hi design.

## Chalao (local)

```bash
npm install
npm run dev     # http://localhost:3000
npm run check   # typecheck + lint + tests
```

## Folder structure

```
src/
├── app/[lang]/        # har page, har bhasha ke liye (feed, mood, chapters, shlok, search, ask, me, login…)
├── components/        # feed, shlok, layout (menus, headers), ask, account, auth, ui
├── content/           # ✍️ poora Gita content
│   ├── sanskrit/          # mool path (generated, haath se edit nahi)
│   ├── explanations/      # Hinglish matlab + lesson + moods
│   └── translations/      # English + Hindi matlab + lesson
├── i18n/              # bhashayein: config + dictionaries/{hl,en,hi}.ts
└── lib/               # content, search, streak, audio, share image, account helpers
tests/                 # node:test
```

## Content & copyright

- **Sanskrit text + transliteration**: [gita/gita](https://github.com/gita/gita) (Unlicense / public domain).
- **Hinglish, English aur Hindi matlab aur lessons**: is app ke liye naye likhe gaye. Kisi published translation (Gita Press, ISKCON, etc.) se copy nahi.
- Rozha One font (OFL) share images ke liye `assets/fonts/` mein hai.

## Roadmap

- [x] Poori Gita, 3 bhashayein, search, Gita se poochho
- [x] Accounts, sync, profile, admin panel
- [x] Har device ke liye responsive design
- [ ] Live launch
- [ ] Pre-recorded audio, "Aaj ka shlok" notification
- [ ] Quiz, adhyay badges, family streaks
