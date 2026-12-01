import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { randomUUID, randomBytes } from "node:crypto";
const OUT = process.argv[2];
const BASE = "http://localhost:3123";
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `ui-shot-${randomUUID().slice(0, 8)}@gita-scroll.test`, password = "Gita-Scroll-" + randomUUID().slice(0, 6) + "!1";
const { data } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: "Admin Tester" } });
await admin.from("profiles").update({ role: "admin" }).eq("id", data.user.id);
// sample visits (removed at the end)
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rows = Array.from({ length: 60 }, (_, i) => ({
  visitor: randomBytes(16).toString("hex"),
  at: new Date(Date.now() - (i % 7) * 86400000 - i * 60000).toISOString(),
  path: pick(["/", "/bhagavad-gita", "/bhagavad-gita/chapter-2/verse-47", "/bhagavad-gita/for/stress", "/hi/bhagavad-gita/chapter-2/verse-47", "/login"]),
  source: pick(["Google", "Google", "WhatsApp", "Direct", "Instagram", "ChatGPT", "Bing"]),
  country: pick(["IN", "IN", "IN", "US", "GB", "NP"]),
  device: pick(["mobile", "mobile", "desktop", "tablet"]),
}));
const { data: ins } = await admin.from("site_visits").insert(rows).select("id");
const ids = (ins ?? []).map((r) => r.id);
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [label, vp] of [["d", { width: 1440, height: 900 }], ["m", { width: 390, height: 844 }]]) {
    const p = await (await b.newContext({ viewport: vp })).newPage();
    await p.goto(BASE + "/login", { waitUntil: "networkidle" });
    await p.getByLabel("Email").fill(email);
    await p.getByLabel("Password", { exact: true }).fill(password);
    await p.getByRole("button", { name: "Log in" }).click();
    await p.waitForURL((u) => u.pathname === "/", { timeout: 30000 });
    await p.goto(BASE + "/admin#visitors", { waitUntil: "networkidle" });
    await p.getByText("Where they came from").first().waitFor({ timeout: 20000 });
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${label}-visitors.png`, fullPage: false });
    if (label === "m") {
      await p.getByRole("button", { name: "Open admin menu" }).click();
      await p.waitForTimeout(600);
      await p.screenshot({ path: `${OUT}/m-menu.png` });
      await p.getByRole("button", { name: /Users/ }).first().click();
      await p.waitForTimeout(700);
      console.log("sheet closed after choosing:", (await p.getByRole("dialog").count()) === 0, "| section:", await p.locator("h1").first().innerText());
      await p.screenshot({ path: `${OUT}/m-users.png` });
    }
  }
} finally {
  await b.close();
  if (ids.length) await admin.from("site_visits").delete().in("id", ids);
  await admin.auth.admin.deleteUser(data.user.id);
  console.log("sample visits removed:", ids.length);
}
