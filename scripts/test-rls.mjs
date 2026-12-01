// Security test against the real Supabase project: two throw-away users try to reach each
// other's data. Prints PASS/FAIL only — never keys. Run: npm run test:rls (needs .env)
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const PUB = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_, SECRET, opts);
const results = [];
const ok = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const today = new Date().toISOString().slice(0, 10);

const mk = async (tag) => {
  const email = `rls-test-${tag}-${randomUUID().slice(0, 8)}@gita-scroll.test`;
  const password = randomUUID() + "Aa1!";
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: `Test ${tag}` } });
  if (error) throw new Error(`createUser ${tag}: ${error.message}`);
  const client = createClient(URL_, PUB, opts);
  const s = await client.auth.signInWithPassword({ email, password });
  if (s.error) throw new Error(`signIn ${tag}: ${s.error.message}`);
  return { id: data.user.id, client };
};

let A, B;
try {
  // ---- anonymous ----
  const anon = createClient(URL_, PUB, opts);
  const an1 = await anon.from("bookmarks").select("*");
  ok("anonymous can't read bookmarks", Boolean(an1.error) || an1.data.length === 0, an1.error?.code);
  const an2 = await anon.rpc("merge_progress", { p_bookmarks: ["2.47"], p_reads: [], p_days: [], p_best: 0 });
  ok("anonymous can't call merge_progress", Boolean(an2.error), an2.error?.code);
  const an3 = await anon.storage.from("avatars").upload(`${randomUUID()}/x.webp`, new Blob(["x"], { type: "image/webp" }));
  ok("anonymous can't upload photos", Boolean(an3.error));

  A = await mk("a");
  B = await mk("b");

  // ---- sign-up trigger ----
  const pa = await A.client.from("profiles").select("full_name, email").eq("id", A.id).single();
  ok("sign-up created the profile row", pa.data?.full_name === "Test a");
  const sa = await A.client.from("user_settings").select("language, best_streak").eq("user_id", A.id).single();
  ok("sign-up created the settings row", sa.data?.language === "en" && sa.data?.best_streak === 0);

  // ---- normal use ----
  const m = await A.client.rpc("merge_progress", {
    p_bookmarks: ["2.47", "18.66", "99.1", "x"],
    p_reads: [{ id: "2.47", day: today }, { id: "bad", day: today }],
    p_days: [{ day: today, ids: ["2.47"] }],
    p_best: 7,
  });
  ok("merge_progress works and drops invalid ids", !m.error && m.data.bookmarks.length === 2 && m.data.reads.length === 1, m.error?.message);
  ok("…a claimed best streak can't exceed the real reading days (7 claimed, 1 day)", m.data?.best_streak === 1, String(m.data?.best_streak));
  const rr = await A.client.rpc("record_read", { p_shlok: "2.20", p_day: today });
  ok("record_read works", !rr.error, rr.error?.message);
  const rr2 = await A.client.rpc("record_read", { p_shlok: "19.1", p_day: today });
  ok("record_read rejects an invalid shlok id", Boolean(rr2.error));
  const rr3 = await A.client.rpc("record_read", { p_shlok: "2.21", p_day: "2025-01-01" });
  ok("record_read rejects a far-off day", Boolean(rr3.error));
  const rb = await A.client.rpc("record_reads", { p_reads: [{ id: "3.5", day: today }, { id: "3.6", day: today }, { id: "bad", day: today }, { id: "3.7", day: "2025-01-01" }] });
  ok("record_reads saves a batch and drops invalid entries", !rb.error, rb.error?.message);
  const rbRows = await A.client.from("shlok_reads").select("shlok_id").in("shlok_id", ["3.5", "3.6", "3.7"]);
  ok("…only the valid reads were stored", (rbRows.data ?? []).length === 2);
  const tooMany = await A.client.rpc("record_reads", { p_reads: Array.from({ length: 201 }, () => ({ id: "2.1", day: today })) });
  ok("record_reads rejects oversized batches", Boolean(tooMany.error));
  const anonBatch = await anon.rpc("record_reads", { p_reads: [] });
  ok("anonymous can't call record_reads", Boolean(anonBatch.error));
  const bk = await A.client.from("bookmarks").insert({ user_id: A.id, shlok_id: "2.70" });
  ok("saving a shlok works", !bk.error, bk.error?.message);
  const bkBad = await A.client.from("bookmarks").insert({ user_id: A.id, shlok_id: "<script>" });
  ok("database rejects a malformed shlok id", Boolean(bkBad.error));

  // ---- A must not touch B ----
  const x1 = await A.client.from("bookmarks").insert({ user_id: B.id, shlok_id: "2.47" });
  ok("A can't save a shlok into B's account", Boolean(x1.error), x1.error?.code);
  await B.client.from("bookmarks").insert({ user_id: B.id, shlok_id: "12.13" });
  const x2 = await A.client.from("bookmarks").select("*").eq("user_id", B.id);
  ok("A can't read B's saved shloks", !x2.error && x2.data.length === 0);
  const x3 = await A.client.from("bookmarks").delete().eq("user_id", B.id).select();
  ok("A can't delete B's saved shloks", (x3.data ?? []).length === 0);
  const bStill = await B.client.from("bookmarks").select("shlok_id");
  ok("…B's saved shlok is still there", bStill.data?.length === 1);
  const x4 = await A.client.from("profiles").update({ full_name: "hacked" }).eq("id", B.id).select();
  ok("A can't change B's profile", (x4.data ?? []).length === 0);
  const x5 = await A.client.from("profiles").select("*").eq("id", B.id);
  ok("A can't read B's profile", (x5.data ?? []).length === 0);
  const x6 = await A.client.from("reading_days").select("*").eq("user_id", B.id);
  ok("A can't read B's reading days", (x6.data ?? []).length === 0);
  const x7 = await A.client.from("user_settings").update({ language: "en" }).eq("user_id", B.id).select();
  ok("A can't change B's settings", (x7.data ?? []).length === 0);
  const x8 = await A.client.from("profiles").update({ email: "x@evil.com" }).eq("id", A.id);
  ok("nobody can change their profile email column directly", Boolean(x8.error), x8.error?.code);
  const x9 = await A.client.from("profiles").update({ avatar_url: `${URL_}/storage/v1/object/public/avatars/${B.id}/a.webp` }).eq("id", A.id);
  ok("A can't point their photo at B's folder", Boolean(x9.error), x9.error?.code);
  const x10 = await A.client.from("profiles").update({ avatar_url: "https://evil.com/x.png" }).eq("id", A.id);
  ok("photo URL must be our storage or Google", Boolean(x10.error), x10.error?.code);

  // ---- photos ----
  const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="), (c) => c.charCodeAt(0));
  const up1 = await A.client.storage.from("avatars").upload(`${B.id}/evil.png`, png, { contentType: "image/png" });
  ok("A can't upload into B's photo folder", Boolean(up1.error));
  const up2 = await A.client.storage.from("avatars").upload(`${A.id}/me.png`, png, { contentType: "image/png" });
  ok("A can upload into their own folder", !up2.error, up2.error?.message);
  const up3 = await A.client.storage.from("avatars").upload(`${A.id}/x.html`, new Blob(["<h1>x</h1>"], { type: "text/html" }), { contentType: "text/html" });
  ok("only images are accepted", Boolean(up3.error));
  const pub = A.client.storage.from("avatars").getPublicUrl(`${A.id}/me.png`).data.publicUrl;
  const set = await A.client.from("profiles").update({ avatar_url: pub }).eq("id", A.id);
  ok("A can set their own uploaded photo", !set.error, set.error?.message);
  ok("the photo is viewable by URL", (await fetch(pub)).status === 200);
  const ls = await A.client.storage.from("avatars").list(B.id);
  ok("A can't list B's photo folder", (ls.data ?? []).length === 0);

  // ---- admin panel: only real admins, and nobody can make themselves one ----
  const na = await A.client.rpc("admin_stats");
  ok("a normal user can't open the admin stats", Boolean(na.error), na.error?.code);
  const nu = await A.client.rpc("admin_users");
  ok("a normal user can't list users", Boolean(nu.error), nu.error?.code);
  const nr = await A.client.rpc("admin_set_role", { p_user: A.id, p_role: "admin" });
  ok("a normal user can't make themselves admin via the function", Boolean(nr.error), nr.error?.code);
  const nr2 = await A.client.from("profiles").update({ role: "admin" }).eq("id", A.id);
  ok("…nor by updating their profile", Boolean(nr2.error), nr2.error?.code);
  const ia = await A.client.rpc("is_admin");
  ok("is_admin() is false for a normal user", ia.data === false);
  const le = await A.client.from("login_events").select("*");
  ok("users can't read the sign-in log", Boolean(le.error) || le.data.length === 0, le.error?.code);
  const au = await A.client.from("admin_audit").select("*");
  ok("users can't read the admin audit log", Boolean(au.error) || au.data.length === 0, au.error?.code);
  const { data: logins } = await admin.from("login_events").select("user_id, provider").eq("user_id", A.id);
  ok("each sign-in is recorded in login_events", (logins ?? []).length >= 1, JSON.stringify(logins?.[0] ?? null));

  // B becomes admin the way the owner will: with privileged access (SQL editor / secret key).
  const mkAdmin = await admin.from("profiles").update({ role: "admin" }).eq("id", B.id);
  ok("the owner can make an admin with privileged access", !mkAdmin.error, mkAdmin.error?.message);
  const st = await B.client.rpc("admin_stats");
  ok("an admin can open the stats", !st.error && typeof st.data?.users === "number", st.error?.message);
  const us = await B.client.rpc("admin_users");
  ok("an admin can list users", !us.error && us.data.some((u) => u.id === A.id), us.error?.message);
  const act = await B.client.rpc("admin_activity", { p_limit: 20 });
  ok("an admin can see the activity feed", !act.error && act.data.some((x) => x.kind === "login"), act.error?.message);
  const self = await B.client.rpc("admin_set_blocked", { p_user: B.id, p_blocked: true });
  ok("an admin can't block themselves", Boolean(self.error));
  // "Last admin" protection only applies when B is the only admin (the real owner may be an admin too).
  const { count: otherAdmins } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin").neq("id", B.id);
  const last = await B.client.rpc("admin_set_role", { p_user: B.id, p_role: "user" });
  if (otherAdmins === 0) ok("the last admin can't be removed", Boolean(last.error));
  else {
    ok("an admin may step down while another admin remains (last-admin rule not testable here)", !last.error, last.error?.message);
    await admin.from("profiles").update({ role: "admin" }).eq("id", B.id);
  }
  const wrongEmail = await B.client.rpc("admin_delete_user", { p_user: A.id, p_confirm_email: "wrong@example.com" });
  ok("deleting a user needs their exact email", Boolean(wrongEmail.error));
  const rename = await B.client.rpc("admin_set_name", { p_user: A.id, p_name: "Renamed by admin" });
  ok("an admin can rename a user", !rename.error, rename.error?.message);
  const { data: audit } = await admin.from("admin_audit").select("action").eq("admin_id", B.id);
  ok("admin actions are written to the audit log", (audit ?? []).some((a) => a.action === "renamed"));
  await admin.from("profiles").update({ role: "user" }).eq("id", B.id);

  // ---- Gita se poochho: saved chats + daily limit ----
  const anAsk = await anon.rpc("ask_begin", { p_chat: null, p_question: "Exam ka stress hai" });
  ok("anonymous can't ask", Boolean(anAsk.error), anAsk.error?.code);
  const q1 = await A.client.rpc("ask_begin", { p_chat: null, p_question: "Exam ka stress hai" });
  ok("ask_begin starts a chat and counts the question", !q1.error && q1.data?.chat_id && q1.data?.used === 1 && q1.data?.limit === 20, q1.error?.message);
  const chatA = q1.data?.chat_id;
  const fin = await A.client.rpc("ask_finish", { p_turn: q1.data?.turn_id, p_guidance: "Saans lo", p_picks: [{ id: "2.47", why: "x" }], p_crisis: false, p_source: "ai", p_sig: null });
  ok("ask_finish saves the answer", !fin.error, fin.error?.message);
  const seeA = await A.client.from("ask_turns").select("guidance").eq("chat_id", chatA);
  ok("A reads their own chat", seeA.data?.[0]?.guidance === "Saans lo");
  const seeB = await B.client.from("ask_turns").select("*").eq("chat_id", chatA);
  ok("B can't read A's chat", !seeB.error && seeB.data.length === 0);
  const chatsB = await B.client.from("ask_chats").select("*");
  ok("B sees no chats of A", !chatsB.error && chatsB.data.length === 0);
  const contB = await B.client.rpc("ask_begin", { p_chat: chatA, p_question: "B ka sawaal" });
  ok("B can't add a question to A's chat", Boolean(contB.error), contB.error?.code);
  const finB = await B.client.rpc("ask_finish", { p_turn: q1.data?.turn_id, p_guidance: "hacked", p_picks: [], p_crisis: false, p_source: "ai", p_sig: null });
  const stillA = await admin.from("ask_turns").select("guidance").eq("id", q1.data?.turn_id).single();
  ok("B can't overwrite A's answer", !finB.error && stillA.data?.guidance === "Saans lo");
  const insDirect = await A.client.from("ask_turns").insert({ chat_id: chatA, user_id: A.id, question: "seedha insert" });
  ok("nobody can insert questions directly (limit can't be skipped)", Boolean(insDirect.error), insDirect.error?.code);
  const updDirect = await A.client.from("ask_turns").update({ created_at: "2020-01-01" }).eq("chat_id", chatA).select();
  ok("nobody can backdate questions to reset the count", Boolean(updDirect.error) || (updDirect.data ?? []).length === 0, updDirect.error?.code);
  const delB = await B.client.from("ask_chats").delete().eq("id", chatA).select();
  ok("B can't delete A's chat", (delB.data ?? []).length === 0);
  // Parallel burst: 25 more questions at once → exactly 19 more get through (20 per day).
  const burst = await Promise.all(Array.from({ length: 25 }, (_, i) => A.client.rpc("ask_begin", { p_chat: null, p_question: `Sawaal number ${i}` })));
  const passed = burst.filter((r) => !r.error && r.data?.turn_id).length;
  const limited = burst.filter((r) => r.data?.limited).length;
  ok("daily limit holds under a parallel burst (20/day)", passed === 19 && limited === 6, `passed ${passed}, limited ${limited}`);
  const usage = await A.client.rpc("ask_usage");
  ok("ask_usage reports 20/20", usage.data?.used === 20 && usage.data?.limit === 20, JSON.stringify(usage.data));
  const usageB = await B.client.rpc("ask_usage");
  ok("…B's count is separate", usageB.data?.used === 0);
  const delOwn = await A.client.from("ask_chats").delete().eq("id", chatA).select();
  ok("A can delete their own chat", (delOwn.data ?? []).length === 1);
  const afterDel = await A.client.rpc("ask_usage");
  ok("…and deleting chats doesn't give questions back (still 20/20)", afterDel.data?.used === 20, JSON.stringify(afterDel.data));
  const after21 = await A.client.rpc("ask_begin", { p_chat: null, p_question: "Ek aur sawaal" });
  ok("…so the 21st question is still refused", after21.data?.limited === true, JSON.stringify(after21.data));

  // ---- hardening (security review) ----
  const fut = await A.client.from("reading_days").insert({ user_id: A.id, day: "2999-01-01", shlok_ids: ["2.47"] });
  const { data: futRow } = await admin.from("reading_days").select("day").eq("user_id", A.id).eq("day", "2999-01-01");
  ok("reading days in the future are never stored", (futRow ?? []).length === 0, fut.error?.message ?? "");
  const bs = await A.client.from("user_settings").update({ best_streak: 99999 }).eq("user_id", A.id).select("best_streak");
  ok("a user can't set their own best streak", (bs.data?.[0]?.best_streak ?? 0) < 100, JSON.stringify(bs.data));
  await A.client.from("profiles").update({ last_seen_at: "2999-01-01T00:00:00Z" }).eq("id", A.id);
  const { data: seen } = await admin.from("profiles").select("last_seen_at").eq("id", A.id).single();
  ok("last_seen_at is always the server's clock", new Date(seen?.last_seen_at ?? 0).getFullYear() < 2100, seen?.last_seen_at);
  const ledgerDirect = await A.client.from("ask_daily_usage").insert({ user_id: A.id, day: "2020-01-01", used: 0 });
  ok("nobody can touch the Ask usage ledger directly", Boolean(ledgerDirect.error), ledgerDirect.error?.code);
  const evil = await A.client.from("profiles").update({ avatar_url: `https://evil.tld/x?.supabase.co/storage/v1/object/public/avatars/${A.id}/a.webp` }).eq("id", A.id);
  ok("avatar URLs must point at this project's storage", Boolean(evil.error), evil.error?.code);
  let uploaded = 0;
  for (let i = 0; i < 6; i++) {
    const up = await A.client.storage.from("avatars").upload(`${A.id}/spam-${i}.webp`, new Blob(["x"], { type: "image/webp" }));
    if (!up.error) uploaded++;
  }
  ok("at most 5 photo files per member", uploaded <= 5, `${uploaded} uploaded`);
  // Blocked members can't ask, even while their login token is still valid.
  const blockMe = await B.client.rpc("ask_usage");
  ok("B can ask before being blocked", !blockMe.error, blockMe.error?.message);
  await admin.auth.admin.updateUserById(B.id, { ban_duration: "24h" });
  const blockedAsk = await B.client.rpc("ask_begin", { p_chat: null, p_question: "Kya main abhi bhi pooch sakta hoon?" });
  ok("a blocked member can't ask (token still valid)", Boolean(blockedAsk.error), blockedAsk.error?.message);
  await admin.auth.admin.updateUserById(B.id, { ban_duration: "none" });

  // ---- visitors (admin "Visitors" section) ----
  const visDay = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const fakeVisit = await anon.rpc("log_visit", { p_visitor: "b".repeat(32), p_path: "/spam", p_source: "Spam", p_country: null, p_device: "mobile", p_day: visDay, p_sig: "0".repeat(64) });
  ok("a visit without our server's signature is ignored", fakeVisit.data === false, JSON.stringify(fakeVisit.data));
  const readVisits = await A.client.from("site_visits").select("*").limit(1);
  ok("users can't read the visits table", Boolean(readVisits.error) || readVisits.data.length === 0, readVisits.error?.code);
  const visNormal = await A.client.rpc("admin_visitors", { p_days: 7 });
  ok("a normal user can't open the visitor numbers", Boolean(visNormal.error), visNormal.error?.code);
  const secrets = await A.client.schema("private").from("app_secrets").select("*");
  ok("the private schema (visit secret) isn't reachable", Boolean(secrets.error) || (secrets.data ?? []).length === 0, secrets.error?.code);

  // ---- reset + delete ----
  const rs = await B.client.rpc("reset_my_progress");
  ok("reset_my_progress works", !rs.error, rs.error?.message);
  const del = await A.client.rpc("delete_my_account");
  ok("A can delete their own account", !del.error, del.error?.message);
  const gone = await admin.auth.admin.getUserById(A.id);
  ok("…A is gone", Boolean(gone.error) || !gone.data?.user);
  const bAlive = await admin.auth.admin.getUserById(B.id);
  ok("…and B is untouched", Boolean(bAlive.data?.user));
  const aRows = await admin.from("bookmarks").select("*").eq("user_id", A.id);
  ok("…A's data was deleted with the account", (aRows.data ?? []).length === 0);
  const aChats = await admin.from("ask_chats").select("id").eq("user_id", A.id);
  ok("…and A's Ask chats too", (aChats.data ?? []).length === 0);
} catch (e) {
  results.push("CRASH  " + e.message);
} finally {
  // Clean up: test users and their photos.
  for (const u of [A, B].filter(Boolean)) {
    const { data } = await admin.storage.from("avatars").list(u.id);
    if (data?.length) await admin.storage.from("avatars").remove(data.map((f) => `${u.id}/${f.name}`));
    await admin.auth.admin.deleteUser(u.id).catch(() => {});
  }
  const left = await admin.auth.admin.listUsers({ perPage: 200 });
  const leftover = (left.data?.users ?? []).filter((u) => u.email?.endsWith("@gita-scroll.test")).length;
  results.push(`${leftover === 0 ? "PASS" : "FAIL"}  cleanup: no test users left (${leftover})`);
  console.log(results.join("\n"));
  console.log(`\n${results.filter((r) => !r.startsWith("PASS")).length} problems of ${results.length} checks`);
}
