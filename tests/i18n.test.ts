import { test } from "node:test";
import assert from "node:assert/strict";
import { fmt, localize, splitLangPath } from "../src/i18n/config.ts";
import { hl } from "../src/i18n/dictionaries/hl.ts";
import { en } from "../src/i18n/dictionaries/en.ts";
import { hi } from "../src/i18n/dictionaries/hi.ts";

/** "a.b.c" paths of every leaf, with its placeholders. */
function leaves(obj: unknown, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.set(key, [...v.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(","));
    else if (Array.isArray(v)) out.set(key, `array:${v.length}`);
    else for (const [kk, vv] of leaves(v, key)) out.set(kk, vv);
  }
  return out;
}

test("English and Hindi dictionaries have exactly the Hinglish keys and the same {placeholders}", () => {
  const base = leaves(hl);
  for (const [name, dict] of [["en", en], ["hi", hi]] as const) {
    const other = leaves(dict);
    assert.deepEqual([...other.keys()].sort(), [...base.keys()].sort(), `${name} keys`);
    for (const [k, ph] of base) {
      if (ph.startsWith("array:")) continue;
      assert.equal(other.get(k), ph, `${name}.${k} placeholders`);
    }
  }
});

test("localize keeps Hinglish URLs clean and prefixes English/Hindi", () => {
  assert.equal(localize("hl", "/chapters"), "/chapters");
  assert.equal(localize("en", "/chapters"), "/en/chapters");
  assert.equal(localize("hi", "/"), "/hi");
  assert.equal(localize("hl", "/"), "/");
});

test("splitLangPath undoes localize", () => {
  assert.deepEqual(splitLangPath("/en/shlok/2/47"), { lang: "en", path: "/shlok/2/47" });
  assert.deepEqual(splitLangPath("/hi"), { lang: "hi", path: "/" });
  assert.deepEqual(splitLangPath("/chapters"), { lang: "hl", path: "/chapters" });
  assert.deepEqual(splitLangPath("/"), { lang: "hl", path: "/" });
});

test("fmt fills placeholders", () => {
  assert.equal(fmt("{n} din ki streak", { n: 3 }), "3 din ki streak");
  assert.equal(fmt("Adhyay {c} · Shlok {v}", { c: 2, v: 47 }), "Adhyay 2 · Shlok 47");
});

test("sameSitePath never produces a path another host could hide in", async () => {
  const { sameSitePath } = await import("../src/i18n/config.ts");
  assert.equal(sameSitePath("//evil.com"), "/evil.com");
  assert.equal(sameSitePath("/\\evil.com"), "/evil.com");
  assert.equal(sameSitePath(""), "/");
  assert.equal(sameSitePath("/chapters/2"), "/chapters/2");
  assert.equal(localize("en", "//evil.com"), "/en/evil.com");
  for (const p of ["//evil.com", "/\\evil.com", "///x"]) {
    assert.equal(new URL(sameSitePath(p), "https://gita.example").host, "gita.example", p);
  }
});
