// SEO audit of every public page in the sitemap: status, noindex, title/description length,
// canonical, hreflang, og:image, one <h1> and no skipped heading levels, <img> alt text, JSON-LD
// that parses, and every internal link on those pages (broken-link check). Prints a summary.
//   npm run build && npx next start -p 3123   →   npm run seo:audit   (BASE=https://site for live)
const BASE = process.env.BASE || "http://localhost:3123";
const site = (await (await fetch(BASE + "/sitemap.xml")).text()).match(/<loc>([^<]+)<\/loc>/g).map((l) => l.slice(5, -6));
const toLocal = (u) => BASE + new URL(u).pathname;
const issues = new Map(); // problem → [paths]
const add = (problem, path) => issues.set(problem, [...(issues.get(problem) ?? []), path]);
const links = new Set();
const titles = new Map();
let i = 0;

async function audit(url) {
  const path = new URL(url).pathname;
  const res = await fetch(toLocal(url), { redirect: "manual" });
  if (res.status !== 200) return add(`status ${res.status}`, path);
  const html = await res.text();
  const head = html.slice(0, html.indexOf("</head>"));
  if (/<meta name="robots" content="[^"]*noindex/.test(head)) add("noindex on a sitemap page", path);
  const title = head.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  if (!title) add("missing <title>", path);
  else if (title.length > 65) add("title longer than 65 chars", path);
  titles.set(title, [...(titles.get(title) ?? []), path]);
  const desc = head.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (!desc) add("missing meta description", path);
  else if (desc.length < 70) add("meta description shorter than 70 chars", path);
  if (!/<link rel="canonical"/.test(head)) add("missing canonical", path);
  if (!/hrefLang="hi"/.test(head) || !/hrefLang="en"/.test(head)) add("missing hreflang", path);
  if (!/<meta property="og:image"/.test(head)) add("missing og:image", path);
  if (!/<meta name="twitter:card"/.test(head)) add("missing twitter:card", path);
  const body = html.slice(html.indexOf("<body"));
  const hs = [...body.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  const h1 = hs.filter((h) => h === 1).length;
  if (h1 !== 1) add(`${h1} <h1> tags (want exactly 1)`, path);
  for (let k = 1; k < hs.length; k++) if (hs[k] > hs[k - 1] + 1) { add("skipped heading level", path); break; }
  for (const img of body.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(img[0])) { add("<img> without alt", path); break; }
  for (const s of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(s[1]); } catch { add("JSON-LD does not parse", path); }
  }
  if (!/<script type="application\/ld\+json">/.test(body)) add("no structured data", path);
  for (const a of body.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) links.add(a[1]);
}

const queue = [...site];
await Promise.all(Array.from({ length: 12 }, async () => {
  while (queue.length) { await audit(queue.shift()); i++; }
}));
for (const [t, paths] of titles) if (paths.length > 1) add(`duplicate title "${t.slice(0, 40)}…"`, paths.join(", "));

// broken internal links (public ones must answer 200; app links may redirect to login)
const broken = [];
const linkQueue = [...links];
await Promise.all(Array.from({ length: 12 }, async () => {
  while (linkQueue.length) {
    const l = linkQueue.shift();
    const r = await fetch(BASE + l, { redirect: "manual" });
    if (r.status >= 400) broken.push(`${l} → ${r.status}`);
  }
}));

console.log(`Pages audited: ${i} | internal links checked: ${links.size}`);
if (broken.length) console.log(`BROKEN LINKS (${broken.length}):\n  ` + broken.slice(0, 30).join("\n  "));
else console.log("No broken internal links");
if (!issues.size) console.log("No page issues");
for (const [problem, paths] of issues) console.log(`ISSUE: ${problem} — ${paths.length} page(s), e.g. ${paths.slice(0, 3).join(" | ")}`);
process.exitCode = issues.size || broken.length ? 1 : 0;
