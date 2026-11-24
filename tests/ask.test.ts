import { test } from "node:test";
import assert from "node:assert/strict";
import { detectCrisis, rankMoods } from "../src/lib/ask/local-matcher.ts";

test("rankMoods picks the obvious mood from Hinglish", () => {
  assert.equal(rankMoods("Exam aa rahe hain aur padhai mein focus nahi ho raha")[0], "focus");
  assert.equal(rankMoods("Ghar walon pe bahut gussa aata hai")[0], "gussa");
  assert.equal(rankMoods("Breakup ho gaya, bahut udaas hoon")[0], "dukh");
  assert.equal(rankMoods("Interview mein reject ho gaya, fail feel ho raha")[0], "failure");
  assert.equal(rankMoods("Raat ko overthinking se neend nahi aati")[0], "overthinking");
});

test("rankMoods returns nothing for unrelated text", () => {
  assert.deepEqual(rankMoods("hello"), []);
});

test("detectCrisis flags self-harm language (Hinglish + English) and nothing else", () => {
  assert.equal(detectCrisis("mujhe ab jeena nahi hai"), true);
  assert.equal(detectCrisis("I want to kill myself"), true);
  assert.equal(detectCrisis("Sochta hoon khudkushi kar lun"), true);
  assert.equal(detectCrisis("Exam ka stress hai"), false);
  assert.equal(detectCrisis("Kaam ka bahut pressure hai"), false);
});
