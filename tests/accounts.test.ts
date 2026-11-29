import { test } from "node:test";
import assert from "node:assert/strict";
import { applyRemote, streakDays, streakFromDays, toMergePayload, RemoteProgressSchema } from "../src/lib/progress-merge.ts";
import { checkLogin, checkNewPassword, checkPhoto, checkSignup, cleanName, missingPasswordRules } from "../src/lib/auth-validation.ts";
import { safeNext } from "../src/lib/supabase/env.ts";

test("streakFromDays finds the run ending on the last day and the longest run", () => {
  assert.deepEqual(streakFromDays([]), { current: 0, best: 0, lastDay: null });
  assert.deepEqual(streakFromDays(["2026-11-24", "2026-11-25", "2026-11-26"]), { current: 3, best: 3, lastDay: "2026-11-26" });
  // gap, then a shorter run at the end; duplicates and order don't matter
  const s = streakFromDays(["2026-11-26", "2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-25", "2026-11-26"]);
  assert.deepEqual(s, { current: 2, best: 4, lastDay: "2026-11-26" });
  // month boundary
  assert.equal(streakFromDays(["2026-10-31", "2026-11-01"]).current, 2);
  // best from elsewhere is kept
  assert.equal(streakFromDays(["2026-11-26"], 30).best, 30);
});

test("streakDays lists the days a local streak covers", () => {
  assert.deepEqual(streakDays({ current: 3, best: 5, lastDay: "2026-11-01" }), ["2026-11-01", "2026-10-31", "2026-10-30"]);
  assert.deepEqual(streakDays({ current: 0, best: 0, lastDay: null }), []);
});

const local = {
  bookmarks: ["18.66", "bad-id"],
  readIds: ["2.47", "18.66"],
  streak: { current: 2, best: 4, lastDay: "2026-11-26" },
  today: { day: "2026-11-26", ids: ["2.47"] },
};

test("toMergePayload sends everything the phone knows, valid ids only, each day once", () => {
  const p = toMergePayload(local, "2026-11-26");
  assert.deepEqual(p.p_bookmarks, ["18.66"]);
  assert.deepEqual(p.p_reads, [{ id: "2.47", day: "2026-11-26" }, { id: "18.66", day: "2026-11-26" }]);
  assert.deepEqual(p.p_days, [{ day: "2026-11-26", ids: ["2.47"] }, { day: "2026-11-25", ids: [] }]);
  assert.equal(p.p_best, 4);
});

test("applyRemote unions everything and recomputes the streak from both sides", () => {
  const remote = {
    bookmarks: ["2.20", "18.66"],
    reads: ["2.20"],
    days: [
      { day: "2026-11-23", ids: ["2.20"] },
      { day: "2026-11-24", ids: [] },
      { day: "2026-11-26", ids: ["2.20"] },
    ],
    best_streak: 3,
  };
  const out = applyRemote(local, remote, "2026-11-26");
  assert.deepEqual(out.bookmarks, ["2.20", "18.66"]);
  assert.deepEqual(new Set(out.readIds), new Set(["2.47", "18.66", "2.20"]));
  // remote 23, 24, 26 + local 25, 26 → 23..26 = 4 in a row
  assert.deepEqual(out.streak, { current: 4, best: 4, lastDay: "2026-11-26" });
  assert.deepEqual(new Set(out.today.ids), new Set(["2.47", "2.20"]));
});

test("a fresh phone signing into an old account takes the account's progress", () => {
  const empty = { bookmarks: [], readIds: [], streak: { current: 0, best: 0, lastDay: null }, today: { day: "", ids: [] } };
  const out = applyRemote(empty, { bookmarks: ["2.47"], reads: ["2.47"], days: [{ day: "2026-11-20", ids: ["2.47"] }], best_streak: 9 }, "2026-11-26");
  assert.deepEqual(out.bookmarks, ["2.47"]);
  assert.equal(out.streak.best, 9);
  assert.equal(out.streak.lastDay, "2026-11-20");
  assert.deepEqual(out.today, { day: "2026-11-26", ids: [] });
});

test("the server's answer is validated", () => {
  assert.ok(RemoteProgressSchema.safeParse({ bookmarks: [], reads: [], days: [], best_streak: 0 }).success);
  assert.ok(!RemoteProgressSchema.safeParse({ bookmarks: [], reads: [], days: [{ day: "26-11-2026", ids: [] }], best_streak: 0 }).success);
  assert.ok(!RemoteProgressSchema.safeParse({ bookmarks: "x" }).success);
});

test("form validation (zod)", () => {
  assert.equal(checkLogin("not-an-email", "x"), "email");
  assert.equal(checkLogin(" Me@Example.com ", ""), "passwordShort");
  assert.equal(checkLogin("me@example.com", "old-short"), null); // old passwords still log in
  // New passwords: 8+ characters, a letter, a number and a special character.
  assert.equal(checkSignup("Vishal", "me@example.com", "Shrt1!"), "passwordWeak"); // 6 characters
  assert.equal(checkSignup("Vishal", "me@example.com", "Gita#108"), null); // 8 is enough
  assert.equal(checkSignup("Vishal", "me@example.com", "longpassword12"), "passwordWeak"); // no symbol
  assert.equal(checkSignup("Vishal", "me@example.com", "longpassword!!"), "passwordWeak"); // no number
  assert.equal(checkSignup("Vishal", "me@example.com", "123456789012!"), "passwordWeak"); // no letter
  assert.equal(checkSignup("Vishal", "me@example.com", "Gita-Scroll-2026"), null);
  assert.equal(checkSignup("x".repeat(81), "me@example.com", "Gita-Scroll-2026"), "name");
  assert.equal(checkSignup("", "me@example.com", "Gita-Scroll-2026"), null);
  assert.equal(checkSignup("", "me@example.com", "क".repeat(30)), "passwordLong"); // 90 bytes in UTF-8
  assert.equal(checkNewPassword("Gita-Scroll-2026", "Gita-Scroll-2027"), "passwordMismatch");
  assert.equal(checkNewPassword("Gita-Scroll-2026", "Gita-Scroll-2026"), null);
  assert.deepEqual(missingPasswordRules("abc"), ["length", "number", "symbol"]);
  assert.deepEqual(missingPasswordRules("Gita Scroll 2026 ✓"), []);
  assert.equal(checkPhoto({ type: "application/pdf", size: 10 }), "photoType");
  assert.equal(checkPhoto({ type: "image/jpeg", size: 20 * 1024 * 1024 }), "photoSize");
  assert.equal(cleanName("   "), null);
});

test("safeNext keeps redirects on this site", () => {
  assert.equal(safeNext("/en/me"), "/en/me");
  assert.equal(safeNext("//evil.com"), "/");
  assert.equal(safeNext("/\\evil.com"), "/");
  assert.equal(safeNext("https://evil.com"), "/");
  assert.equal(safeNext("/\t/evil.com"), "/");
  assert.equal(safeNext(null, "/me"), "/me");
});
