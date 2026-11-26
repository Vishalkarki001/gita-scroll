import { test } from "node:test";
import assert from "node:assert/strict";
import { pickVoice, sanskritPhrases, scoreVoice } from "../src/lib/speech-voice.ts";

test("sanskritPhrases pauses at daṇḍas and keeps words split across lines together", () => {
  assert.deepEqual(sanskritPhrases(["कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।", "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥"]), [
    "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन",
    "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि",
  ]);
  const p = sanskritPhrases(["न जायते म्रियते वा कदाचि", "न्नायं भूत्वा भविता वा न भूयः।", "अजो नित्यः शाश्वतोऽयं पुराणो", "न हन्यते हन्यमाने शरीरे ॥"]);
  assert.equal(p.length, 2);
  assert.ok(p[0].includes("कदाचि न्नायं"));
});

test("pickVoice prefers a female voice in the right language", () => {
  const voices = [
    { name: "Microsoft Madhur Online (Natural)", lang: "hi-IN" },
    { name: "Microsoft Swara Online (Natural)", lang: "hi-IN" },
    { name: "Samantha", lang: "en-US" },
  ];
  assert.equal(pickVoice(voices, ["hi-IN"])?.name, "Microsoft Swara Online (Natural)");
  assert.equal(pickVoice([{ name: "Rishi", lang: "en-IN" }, { name: "Veena", lang: "en-IN" }], ["en-IN"])?.name, "Veena");
  assert.equal(pickVoice([{ name: "Lekha", lang: "hi_IN" }], ["hi-IN"])?.name, "Lekha");
  assert.equal(pickVoice([{ name: "Google हिन्दी", lang: "hi-IN" }, { name: "Hemant", lang: "hi-IN" }], ["hi-IN"])?.name, "Google हिन्दी");
});

test("language always wins over gender: a male Hindi voice beats a female English one for Hindi", () => {
  const voices = [
    { name: "Veena", lang: "en-IN" },
    { name: "Hemant", lang: "hi-IN" },
  ];
  assert.equal(pickVoice(voices, ["hi-IN"])?.name, "Hemant");
  assert.equal(scoreVoice({ name: "Anna", lang: "de-DE" }, ["hi-IN"]), -1);
  assert.equal(pickVoice([{ name: "Anna", lang: "de-DE" }], ["hi-IN"]), undefined);
});

test("English text: a female voice of any English accent beats a male Indian-English one, never a Hindi voice", () => {
  const voices = [
    { name: "Rishi", lang: "en-IN" },
    { name: "Lekha", lang: "hi-IN" },
    { name: "Samantha (Female)", lang: "en-US" },
  ];
  assert.equal(pickVoice(voices, [["en-IN", "en-GB", "en-US"], "hi-IN"])?.name, "Samantha (Female)");
  assert.equal(pickVoice(voices.slice(0, 2), [["en-IN", "en-GB", "en-US"], "hi-IN"])?.name, "Rishi");
  // macOS names don't say "female": known names still count
  const mac = [{ name: "Daniel", lang: "en-GB" }, { name: "Rishi", lang: "en-IN" }, { name: "Samantha", lang: "en-US" }];
  assert.equal(pickVoice(mac, [["en-IN", "en-GB", "en-US"], "hi-IN"])?.name, "Samantha");
});

test("'Female' in a name is not mistaken for 'male'", () => {
  assert.ok(scoreVoice({ name: "Hindi Female", lang: "hi-IN" }, ["hi-IN"]) > scoreVoice({ name: "Hindi Male", lang: "hi-IN" }, ["hi-IN"]));
});
