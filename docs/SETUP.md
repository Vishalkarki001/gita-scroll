# Gita Scroll — owner setup & operations

Notes for running and operating the project (database, admin, security, load tests, deploy). The README only describes the app itself.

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
- **Members-only app.** The proxy (`src/proxy.ts`) checks the session on every page and every `/content/…`
  file; signed out → `/login?next=…` (content: 401). Only `/login`, `/offline` and link-preview images are
  public (`src/lib/auth-routes.ts`). `/api/ask` checks the session itself.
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
2. **Authentication → Emails → Templates** (open each, switch the editor to source/HTML, replace everything):
   - *Confirm signup* — subject `Confirm your email for Gita Scroll`, body `supabase/email-templates/confirm-signup.html`
   - *Reset password* — subject `Reset your Gita Scroll password`, body `supabase/email-templates/reset-password.html`
   (links use `token_hash`, so they work on any phone).
3. **Authentication → Sign In / Providers → Email:** Minimum password length **8**, Password requirements
   **Letters and digits** (the app also asks for a special character).
4. **Before launch — Authentication → Emails → SMTP:** add your own SMTP (e.g. Resend). Supabase's built-in email is
   only for testing (very low hourly limit, generic sender).
5. **Google login:** Google Cloud project "Gita Scroll" → OAuth client (Web), redirect URI
   `https://<project-ref>.supabase.co/auth/v1/callback`; then Authentication → Providers → Google, paste ID + secret.
   While the Google consent screen is in "Testing", only listed test users can sign in; publishing needs a home page,
   privacy policy and terms on the live domain.
6. **Make yourself admin** (SQL editor): `update public.profiles set role = 'admin' where email = 'you@example.com';`
   After that, admins make other admins from the admin panel.
7. **GitHub → Settings → Secrets → Actions:** `SUPABASE_DB_PASSWORD`, so `.github/workflows/supabase-migrations.yml`
   applies new migrations on every push to `main`.

**Visitors (admin):** public pages send a cookie-free page view to `/api/v`; the server signs it and the
database (`log_visit`) only accepts signed views. The secret is `sha256("gita-scroll/visits|" + ANTHROPIC_API_KEY)`
(src/lib/visits-secret.ts), stored in the database as `private.app_secrets` (name `visits`) — nothing extra to set
in Vercel. **If you rotate the Anthropic key, update that row** (or set `VISITS_SECRET` everywhere), otherwise
visits stop being recorded. Rows older than 90 days are cleaned nightly
when the `pg_cron` extension is enabled (Database → Extensions).

**Languages:** English is the default (plain URLs); Hindi lives under `/hi/…`. Old Hinglish `/hl/…` links redirect to
English. A Hindi choice is remembered in the `gita-lang` cookie.

## Commands

```bash
npm run dev          # http://localhost:3000
npm run build        # production build (~2,350 pages prerendered: 3 languages × 701 shloks + feeds)
npm start
npm run check        # typecheck + lint + tests
npm test             # node:test (streak, content + translations, search, i18n, accounts/merge, AI matcher)
npm run test:rls     # security test against the real Supabase: 55 checks (needs .env with the secret key)
npm run test:attack  # attacker-style HTTP checks against a running server (BASE=…; default localhost:3123)
npm run test:ui      # browser test in installed Chrome: login, menus, profile, settings, theme, Hindi, admin
npm run loadtest:site            # k6: members reading (BASE=…, PEAK=…, COOKIE=<session cookie>; without COOKIE: signed-out visitors)
RATE=100 npm run loadtest:db     # k6: signed-in readers' batched writes to Supabase
npm run icons        # regenerate app icons (needs Python Pillow)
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

## Gita se poochho — how it works

- Members only: `/api/ask` verifies the session (JWT) itself. Conversations are saved in the account
  (`ask_chats`, `ask_turns`), readable and deletable only by their owner (RLS).
- **Limits (database, `supabase/migrations/20261126040000_ask_chats.sql`):** 20 questions per person per day
  (India time) and 20 per conversation — `ask_daily_limit()` / `ask_chat_limit()`. `ask_begin()` checks and
  saves each question in one locked step, so parallel requests can't pass the limit and nobody can insert
  questions directly. To change the limit, add a migration that replaces those two functions.
- `POST /api/ask` (`{ question, lang, chatId? }`) → `src/lib/ask/claude.ts` calls **Claude Opus 5.5** (`claude-opus-5-5`, effort `medium`) with:
  - **Structured outputs** (`output_config.format` JSON schema) → always valid JSON, validated again with zod.
  - The full verse catalog in the system prompt with **prompt caching** (identical bytes every request → cheap repeat calls).
  - **Server-side refusal fallback** (`fallbacks: "default"`), returned ids are checked against the catalog (no invented verses).
  - **Reply language** as a mid-conversation system message after the user's question, so the cached prompt is shared by all three languages.
  - **Follow-ups:** up to 4 earlier turns of the saved conversation are loaded from the database and sent as plain
    text (no thinking blocks). Each saved answer carries a server HMAC (`ask_turns.sig`); only signed answers are
    sent to the model, so text written into a turn some other way can't steer it.
- Cost (Opus 5.5, ~70K-token cached catalog): roughly $0.04–0.05 per question once the cache is warm; the first question after ~5 idle minutes rewrites the cache (~$0.35).
- Safety: model sets `crisis`; a keyword check is a second safety net → UI shows Tele-MANAS (14416) and 112 first.
- No key / API error / refusal → **offline answer** from `local-matcher.ts` (keyword → mood → famous shloks).
- Extra guards: 12 questions / 10 min per IP and `ASK_DAILY_AI_LIMIT` (default 500) AI answers per server
  instance per day (both in memory); after that, offline answers.

## Deploy

Deploy on Vercel and set:
- `ANTHROPIC_API_KEY`: enables the AI guide.
- `NEXT_PUBLIC_SITE_URL=https://your-domain`: used for share links and OG images.
