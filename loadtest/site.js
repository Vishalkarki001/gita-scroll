// Load test: members browsing the site (pages + per-chapter content files).
// The app is members-only, so pass a logged-in session cookie (copy the `sb-…-auth-token` cookie
// of a test account from the browser):
//   k6 run -e COOKIE='sb-xxx-auth-token=…' loadtest/site.js                         (local: BASE=http://localhost:3123)
//   k6 run -e BASE=https://your-domain -e COOKIE='…' -e PEAK=10000 loadtest/site.js  (production / Vercel)
// Without COOKIE it measures signed-out visitors: every page redirects to /login, content answers 401.
// Each virtual user behaves like a reader: opens a page, then swipes through a chapter's content.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE || "http://localhost:3123";
const PEAK = Number(__ENV.PEAK || 1000);
const COOKIE = __ENV.COOKIE || "";
// Signed out, the content 401 is the expected answer, not a failure.
if (!COOKIE) http.setResponseCallback(http.expectedStatuses(200, 401));
const params = (name) => ({ tags: { name }, headers: COOKIE ? { Cookie: COOKIE } : {} });

export const options = {
  scenarios: {
    readers: {
      executor: "ramping-vus",
      stages: [
        { duration: "20s", target: Math.round(PEAK / 4) },
        { duration: "30s", target: PEAK },
        { duration: "30s", target: PEAK },
        { duration: "10s", target: 0 },
      ],
      gracefulRampDown: "5s",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"], // under 1 % errors
    http_req_duration: ["p(95)<800"], // 95 % of requests under 0.8 s
  },
};

const PAGES = ["/", "/chapters", "/mood", "/shlok/2/47", "/en/shlok/18/66", "/hi/chapters/12", "/search", "/me"];

export default function reader() {
  const page = PAGES[Math.floor(Math.random() * PAGES.length)];
  const res = http.get(`${BASE}${page}`, params("page")); // signed out: follows the redirect to /login
  check(res, { "page 200": (r) => r.status === 200 });
  const chapter = 1 + Math.floor(Math.random() * 18);
  const lang = ["hl", "en", "hi"][Math.floor(Math.random() * 3)];
  const c = http.get(`${BASE}/content/${lang}/${chapter}`, params("content"));
  check(c, { "content as expected": (r) => r.status === (COOKIE ? 200 : 401) });
  sleep(1 + Math.random() * 2); // a reader looks at the card for a moment
}
