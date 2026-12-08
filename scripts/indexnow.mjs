// Tell Bing (and through it Copilot / ChatGPT search), Yandex, Seznam and Naver that pages changed —
// IndexNow (indexnow.org). Run after a deploy:  npm run indexnow   (SITE=https://… to override)
// The key is public by design: it is served at /<key>.txt so the engines can check the site is ours.
const KEY = "72cc67dd0c8ebabb6021a5fe00117dfa";
const SITE = (process.env.SITE || "https://gitascroll.vercel.app").replace(/\/$/, "");
const host = new URL(SITE).host;

const keyFile = await fetch(`${SITE}/${KEY}.txt`);
if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) {
  console.error(`Key file ${SITE}/${KEY}.txt is not live yet — deploy first.`);
  process.exit(1);
}
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => new URL(u).host === host);
for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log(`IndexNow: ${urls.slice(i, i + 10000).length} URLs → ${res.status} ${res.statusText}`);
}
