// Attacker-style HTTP checks against a running server: login bypass, forged/tampered sessions,
// other people's data, cross-site requests, open redirects, public-library 404s, security headers.
// Creates two throw-away users (deleted at the end). Prints PASS/FAIL only — never keys.
//
//   npm run build && npx next start -p 3123      (in another terminal)
//   npm run test:attack                          (BASE=https://your-site to test the live site)
import { chromium, request } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const BASE = process.env.BASE || "http://localhost:3123";
const R = [];
const ok = (n, c, x = "") => R.push(`${c ? "PASS" : "FAIL"}  ${n}${x ? "  — " + x : ""}`);
const loc = (r) => r.headers()["location"] ?? "";
const toLogin = (r) => [307, 308].includes(r.status()) && /\/login/.test(loc(r));

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const mk = async () => {
  const email = `atk-${randomUUID().slice(0, 8)}@gita-scroll.test`;
  const password = "Gita-Scroll-" + randomUUID().slice(0, 6) + "!1";
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  return { id: data.user.id, email, password };
};

const A = await mk();
const V = await mk();
const browser = await chromium.launch({ channel: "chrome" });
const anon = await request.newContext({ baseURL: BASE, maxRedirects: 0 });
try {
  // ---- signed out ----
  for (const u of ["/chapters", "/chapters/2", "/shlok/2/47", "/hi/shlok/2/47.0", "/en/chapters/2.0", "/me", "/saved", "/ask", "/admin", "/hi/admin"]) {
    let r = await anon.get(u);
    if (r.status() === 308) r = await anon.get(loc(r)); // /en/… → clean URL first
    ok(`signed out ${u} → login`, toLogin(r), `${r.status()} ${loc(r)}`);
  }
  const land = await anon.get("/");
  const landBody = await land.text();
  ok("signed out / → public landing page", land.status() === 200 && !landBody.includes('data-slot="sidebar"'), String(land.status()));
  ok("public verse page open to everyone", (await anon.get("/bhagavad-gita/chapter-2/verse-47")).status() === 200);
  ok("made-up library URL → real 404", (await anon.get("/bhagavad-gita/chapter-99/verse-1")).status() === 404);
  ok("signed out /content → 401", (await anon.get("/content/en/2")).status() === 401);
  for (const [m, u] of [["GET", "/api/ask"], ["POST", "/api/ask"], ["DELETE", "/api/ask?all=1"]]) {
    const r = await anon.fetch(u, { method: m, headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" }, data: m === "POST" ? { question: "Exam stress hai" } : undefined });
    ok(`signed out ${m} /api/ask → 401`, r.status() === 401, String(r.status()));
  }
  const forged = await anon.get("/chapters", { headers: { cookie: "sb-x-auth-token=base64-eyJhY2Nlc3NfdG9rZW4iOiJmYWtlIn0" } });
  ok("forged session cookie → login", toLogin(forged), `${forged.status()} ${loc(forged)}`);

  // ---- a real session (browser login), then tamper with it ----
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(BASE + "/login", { waitUntil: "networkidle" });
  await p.getByLabel("Email").fill(A.email);
  await p.getByLabel("Password", { exact: true }).fill(A.password);
  await p.getByRole("button", { name: "Log in" }).click();
  await p.waitForURL((u) => u.pathname === "/", { timeout: 30000 });
  const auth = (await ctx.cookies()).filter((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
  const me = await request.newContext({ baseURL: BASE, maxRedirects: 0, extraHTTPHeaders: { cookie: auth.map((c) => `${c.name}=${c.value}`).join("; ") } });
  ok("valid session opens pages (sanity)", (await me.get("/chapters")).status() === 200);
  const sess = JSON.parse(Buffer.from(auth.map((c) => c.value).join("").replace(/^base64-/, ""), "base64").toString());
  const [h, pl, sig] = sess.access_token.split(".");
  const payload = JSON.parse(Buffer.from(pl, "base64url").toString());
  Object.assign(payload, { sub: V.id, role: "service_role" });
  sess.access_token = [h, Buffer.from(JSON.stringify(payload)).toString("base64url"), sig].join(".");
  sess.refresh_token = "x";
  const tam = await request.newContext({ baseURL: BASE, maxRedirects: 0, extraHTTPHeaders: { cookie: `${auth[0].name.replace(/\.\d+$/, "")}=base64-${Buffer.from(JSON.stringify(sess)).toString("base64")}` } });
  ok("tampered JWT (other user / service_role) → login", toLogin(await tam.get("/chapters")));
  ok("tampered JWT → /api/ask 401", (await tam.fetch("/api/ask")).status() === 401);

  // ---- signed-in normal user vs someone else's data ----
  const adm = await me.get("/admin");
  ok("normal user /admin → sent away", [307, 308].includes(adm.status()) && !/\/admin/.test(loc(adm)), `${adm.status()} ${loc(adm)}`);
  const vc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  await vc.auth.signInWithPassword({ email: V.email, password: V.password });
  const victimChat = (await vc.rpc("ask_begin", { p_chat: null, p_question: "Victim ka private sawaal" })).data?.chat_id;
  const read = await (await me.get(`/api/ask?chat=${victimChat}`)).json().catch(() => ({}));
  ok("can't read another user's chat", Array.isArray(read.turns) && read.turns.length === 0);
  const json = { "content-type": "application/json", "sec-fetch-site": "same-origin" };
  ok("can't add to another user's chat", (await me.fetch("/api/ask", { method: "POST", headers: json, data: { question: "Continue victim chat", chatId: victimChat } })).status() === 404);
  await me.fetch(`/api/ask?chat=${victimChat}`, { method: "DELETE", headers: json });
  ok("can't delete another user's chat", ((await admin.from("ask_chats").select("id").eq("id", victimChat)).data ?? []).length === 1);
  ok("cross-site POST /api/ask → 403", (await me.fetch("/api/ask", { method: "POST", headers: { ...json, "sec-fetch-site": "cross-site", origin: "https://evil.example" }, data: { question: "x y z" } })).status() === 403);
  ok("non-JSON POST /api/ask → 403", (await me.fetch("/api/ask", { method: "POST", headers: { "content-type": "text/plain", "sec-fetch-site": "same-origin" }, data: '{"question":"abc"}' })).status() === 403);
  ok("oversized body → 413", (await me.fetch("/api/ask", { method: "POST", headers: json, data: { question: "x".repeat(40000) } })).status() === 413);

  // ---- redirects ----
  ok("signed in /login?next=//evil.com stays on site", !/evil/.test(loc(await me.get("/login?next=//evil.com"))));
  const cb = await anon.get("/api/auth/callback?code=bad&next=https://evil.com");
  ok("callback with a bad code → own login page", loc(cb).startsWith("/") && !/evil/.test(loc(cb)), loc(cb));
  const th = await anon.get("/api/auth/callback?token_hash=abcdef123&type=recovery&next=//evil.com");
  ok("email link → /confirm step (no auto sign-in), next sanitised", /^\/confirm\?/.test(loc(th)) && !/evil/.test(decodeURIComponent(loc(th))), loc(th));
  const csrf = await anon.fetch("/api/auth/callback", { method: "POST", headers: { "sec-fetch-site": "cross-site", origin: "https://evil.example" }, form: { token_hash: "abcdef123", type: "recovery", next: "/" } });
  ok("cross-site POST to the callback refused", /\/login\?error=link/.test(loc(csrf)));

  // ---- headers ----
  const hd = (await me.get("/chapters")).headers();
  const csp = hd["content-security-policy"] ?? "";
  ok("security headers (CSP, HSTS, nosniff, frame-ancestors)", /default-src 'self'/.test(csp) && /frame-ancestors 'none'/.test(csp) && /max-age/.test(hd["strict-transport-security"] ?? "") && hd["x-content-type-options"] === "nosniff");
  ok("signed-in pages are private (no CDN sharing)", /private/.test(hd["cache-control"] ?? ""), hd["cache-control"]);
  await ctx.close();
} catch (e) {
  R.push("CRASH  " + e.message.split("\n")[0]);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(A.id).catch(() => {});
  await admin.auth.admin.deleteUser(V.id).catch(() => {});
  console.log(R.join("\n"));
  const bad = R.filter((r) => !r.startsWith("PASS")).length;
  console.log(`\n${bad} problems of ${R.length}`);
  process.exitCode = bad ? 1 : 0;
}
