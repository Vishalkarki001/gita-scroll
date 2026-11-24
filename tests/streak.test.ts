import { test } from "node:test";
import assert from "node:assert/strict";
import { activeStreak, addDays, daysBetween, EMPTY_STREAK, lastSevenDays, registerActivity, toDayKey } from "../src/lib/streak.ts";

test("toDayKey uses local calendar date", () => {
  assert.equal(toDayKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("daysBetween handles month/year boundaries", () => {
  assert.equal(daysBetween("2025-12-31", "2026-01-01"), 1);
  assert.equal(daysBetween("2026-02-28", "2026-03-01"), 1);
  assert.equal(daysBetween("2026-03-01", "2026-02-28"), -1);
});

test("first activity starts a streak of 1", () => {
  const s = registerActivity(EMPTY_STREAK, "2026-11-24");
  assert.deepEqual(s, { current: 1, best: 1, lastDay: "2026-11-24" });
});

test("same day does not double count", () => {
  const s = registerActivity(registerActivity(EMPTY_STREAK, "2026-11-24"), "2026-11-24");
  assert.equal(s.current, 1);
});

test("consecutive days grow the streak, a gap resets it but keeps best", () => {
  let s = EMPTY_STREAK;
  for (const d of ["2026-11-20", "2026-11-21", "2026-11-22"]) s = registerActivity(s, d);
  assert.equal(s.current, 3);
  s = registerActivity(s, "2026-11-25");
  assert.equal(s.current, 1);
  assert.equal(s.best, 3);
});

test("clock going backwards keeps the streak", () => {
  const s = registerActivity({ current: 4, best: 4, lastDay: "2026-11-24" }, "2026-11-20");
  assert.equal(s.current, 4);
});

test("activeStreak is alive today and yesterday, dead after that", () => {
  const s = { current: 5, best: 5, lastDay: "2026-11-23" };
  assert.equal(activeStreak(s, "2026-11-23"), 5);
  assert.equal(activeStreak(s, "2026-11-24"), 5);
  assert.equal(activeStreak(s, "2026-11-25"), 0);
  assert.equal(activeStreak(EMPTY_STREAK, "2026-11-25"), 0);
});

test("addDays crosses month and year boundaries", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});

test("lastSevenDays lights exactly the streak days", () => {
  const days = lastSevenDays({ current: 3, best: 3, lastDay: "2026-11-24" }, "2026-11-24");
  assert.deepEqual(days.map((d) => d.lit), [false, false, false, false, true, true, true]);
  const broken = lastSevenDays({ current: 3, best: 3, lastDay: "2026-11-20" }, "2026-11-24");
  assert.ok(broken.every((d) => !d.lit));
});
