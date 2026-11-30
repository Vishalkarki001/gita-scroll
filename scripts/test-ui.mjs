// Browser test of the real app in installed Chrome: English default, password rules, toasts,
// login, account menu + profile popup, settings toggle (page must not jump), theme, Hindi,
// admin panel, logout. One throw-away user, deleted at the end. Prints PASS/FAIL only.
//
//   npm run build && npx next start -p 3123      (in another terminal)
//   npm run test:ui                              (BASE=https://your-site to test the live site)
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const BASE = process.env.BASE || "http://localhost:3123";
const R = [];
const ok = (n, c, x = "") => R.push(`${c ? "PASS" : "FAIL"}  ${n}${x ? "  — " + x : ""}`);

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `ui-test-${randomUUID().slice(0, 8)}@gita-scroll.test`;
const pass1 = "Gita-Scroll-" + randomUUID().slice(0, 8) + "!1";
const pass2 = "Krishna#" + randomUUID().slice(0, 8) + "-22";
const { data: created, error } = await admin.auth.admin.createUser({ email, password: pass1, email_confirm: true, user_metadata: { full_name: "UI Tester" } });
if (error) throw error;
const uid = created.user.id;

const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  p.on("console", (m) => m.type() === "error" && !/status of 4\d\d/.test(m.text()) && errors.push(`console: ${m.text().slice(0, 160)}`));
  const path = () => new URL(p.url()).pathname;
  const toasts = async () => (await p.locator("[data-sonner-toast]").allInnerTexts()).join(" | ");
  const shift = () => p.evaluate(() => document.body.scrollTop + document.documentElement.scrollTop);

  // ---- English by default; sign-up password rules ----
  await p.goto(BASE + "/hl/chapters", { waitUntil: "networkidle" });
  ok("old /hl link → English login with ?next", path() === "/login" && p.url().includes("next=%2Fchapters"), p.url());
  ok("login page is English", (await p.evaluate(() => document.documentElement.lang)).startsWith("en"));
  await p.getByRole("tab", { name: "Sign up" }).click();
  await p.getByLabel("Email").fill("new-" + email);
  await p.getByLabel("Password", { exact: true }).fill("short1");
  await p.getByRole("button", { name: "Create account" }).click();
  await p.locator("[data-sonner-toast]").first().waitFor({ timeout: 8000 }).catch(() => {});
  const t1 = await toasts();
  ok("weak password → toast lists what's missing", t1.includes("Your password still needs:") && t1.includes("at least 8 characters"), t1);
  const box = await p.locator("[data-sonner-toaster]").boundingBox().catch(() => null);
  ok("toasts sit top-right", !!box && box.x > 700 && box.y < 120);
  await p.getByRole("tab", { name: "Log in" }).click();

  // ---- login ----
  await p.getByLabel("Email").fill(email);
  await p.getByLabel("Password", { exact: true }).fill("Wrong-password-123!");
  await p.getByRole("button", { name: "Log in" }).click();
  await p.getByText("Email or password is wrong.").first().waitFor({ timeout: 15000 }).catch(() => {});
  ok("wrong password → error toast", (await toasts()).includes("Email or password is wrong."));
  await p.getByLabel("Password", { exact: true }).fill(pass1);
  await p.getByRole("button", { name: "Log in" }).click();
  await p.waitForURL((u) => u.pathname === "/chapters", { timeout: 30000 }).catch(() => {});
  ok("login → back to /chapters", path() === "/chapters", p.url());

  // ---- account menu + profile popup + password change ----
  await p.getByRole("button", { name: "Account menu" }).first().click();
  await p.getByRole("menuitem", { name: "Edit profile" }).click();
  const dlg = p.getByRole("dialog");
  await dlg.waitFor({ timeout: 8000 });
  await dlg.getByLabel("Name").fill("Arjun Tester");
  await dlg.getByRole("button", { name: "Save" }).first().click();
  await p.getByText("Profile saved").first().waitFor({ timeout: 15000 }).catch(() => {});
  ok("profile name saves", (await admin.from("profiles").select("full_name").eq("id", uid).single()).data?.full_name === "Arjun Tester");
  await dlg.getByLabel("Current password").fill(pass1);
  await dlg.getByLabel("New password").fill(pass2);
  await dlg.getByLabel("Type the password again").fill(pass2);
  await dlg.getByRole("button", { name: "Change password" }).click();
  await p.getByText("Password changed").first().waitFor({ timeout: 15000 }).catch(() => {});
  ok("password changes", (await toasts()).includes("Password changed"));
  await dlg.getByRole("button", { name: "Close" }).click();
  await dlg.waitFor({ state: "detached", timeout: 8000 }).catch(() => {});
  ok("X closes the popup", (await p.getByRole("dialog").count()) === 0);

  // ---- settings toggles must not move the page (used to leave a blank screen) ----
  await p.goto(BASE + "/me", { waitUntil: "networkidle" });
  const sw = p.getByRole("switch", { name: /transliteration/i });
  const before = await sw.getAttribute("aria-checked");
  await sw.click();
  await p.waitForTimeout(500);
  ok("settings toggle flips", (await sw.getAttribute("aria-checked")) !== before);
  ok("…and the page doesn't jump", (await shift()) === 0, `${await shift()}px`);

  // ---- theme ----
  await p.getByRole("button", { name: "Account menu" }).first().click();
  await p.getByRole("menuitemradio", { name: "Night" }).click();
  await p.reload({ waitUntil: "networkidle" });
  ok("dark theme stays after reload", (await p.evaluate(() => document.documentElement.dataset.theme)) === "dark");

  // ---- Hindi only when chosen ----
  await p.goto(BASE + "/hi/me", { waitUntil: "networkidle" });
  ok("Hindi page is Hindi", (await p.evaluate(() => document.documentElement.lang)) === "hi");

  // ---- admin ----
  await admin.from("profiles").update({ role: "admin" }).eq("id", uid);
  await p.goto(BASE + "/admin#users", { waitUntil: "networkidle" });
  await p.getByText("Search by email or name").first().waitFor({ timeout: 20000 }).catch(() => {});
  const ab = await p.locator("body").innerText();
  ok("admin panel opens, in English, with its own sidebar", ab.includes("Back to the app") && ab.includes("Last seen"));
  await admin.from("profiles").update({ role: "user" }).eq("id", uid);

  // ---- logout ----
  await p.goto(BASE + "/chapters", { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Account menu" }).first().click();
  await p.getByRole("menuitem", { name: "Log out" }).click();
  await p.waitForURL((u) => u.pathname === "/login", { timeout: 15000 }).catch(() => {});
  ok("log out → login page", path() === "/login");
  await ctx.close();
} catch (e) {
  R.push("CRASH  " + e.message.split("\n")[0]);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(uid).catch(() => {});
  console.log(R.join("\n"));
  const bad = R.filter((r) => !r.startsWith("PASS")).length;
  console.log(`\n${bad} problems of ${R.length}`);
  console.log(errors.length ? "Browser errors:\n" + [...new Set(errors)].join("\n") : "No browser errors");
  process.exitCode = bad ? 1 : 0;
}
