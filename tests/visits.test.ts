import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPath, deviceOf, indiaDay, isBot, sourceOf } from "../src/lib/visits.ts";

test("bots and test browsers are not counted", () => {
  assert.ok(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"));
  assert.ok(isBot("WhatsApp/2.23 facebookexternalhit/1.1"));
  assert.ok(isBot("curl/8.4.0"));
  assert.ok(isBot(""));
  assert.ok(!isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"));
});

test("device type", () => {
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148"), "mobile");
  assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari"), "mobile");
  assert.equal(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)"), "tablet");
  assert.equal(deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/131"), "desktop");
});

test("where a visit came from", () => {
  assert.equal(sourceOf("https://www.google.com/", ""), "Google");
  assert.equal(sourceOf("https://gemini.google.com/app", ""), "Gemini");
  assert.equal(sourceOf("https://l.instagram.com/?u=x", ""), "Instagram");
  assert.equal(sourceOf("https://chatgpt.com/", ""), "ChatGPT");
  assert.equal(sourceOf("", "wa"), "WhatsApp");
  assert.equal(sourceOf("", ""), "Direct");
  assert.equal(sourceOf("https://gitascroll.vercel.app/bhagavad-gita", "", "gitascroll.vercel.app"), "Direct");
});

test("paths are cleaned and only ours are kept", () => {
  assert.equal(cleanPath("/bhagavad-gita/chapter-2/verse-47?from=wa"), "/bhagavad-gita/chapter-2/verse-47");
  assert.equal(cleanPath("/Hi/Bhagavad-Gita/"), "/hi/bhagavad-gita");
  assert.equal(cleanPath("/"), "/");
  assert.equal(cleanPath("https://evil.com"), null);
  assert.equal(cleanPath("/<script>"), null);
  assert.equal(cleanPath(42), null);
});

test("India day flips at midnight IST", () => {
  assert.equal(indiaDay(new Date("2026-12-01T18:29:00Z")), "2026-12-01");
  assert.equal(indiaDay(new Date("2026-12-01T18:31:00Z")), "2026-12-02");
});
