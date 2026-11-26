// Load test: signed-in readers writing progress to Supabase (the part that really scales with users).
// The app sends one batch of reads per reader every ~30 s (src/lib/sync.ts), so 10,000 active readers
// ≈ 333 batches/second. This test fires batches at a fixed RATE (per second) from a few throw-away
// users, created in setup() and deleted in teardown() with the secret key (from the environment).
// Run:  RATE=100 npm run loadtest:db     (reads .env; default RATE=50)
import http from "k6/http";
import { check, sleep } from "k6";
import exec from "k6/execution";

const URL = __ENV.SUPABASE_URL;
const ANON = __ENV.SUPABASE_KEY;
const SECRET = __ENV.SUPABASE_SECRET;
const RATE = Number(__ENV.RATE || 50);
const USERS = Number(__ENV.USERS || 10);

export const options = {
  setupTimeout: "120s",
  teardownTimeout: "120s",
  scenarios: {
    batches: {
      executor: "constant-arrival-rate",
      rate: RATE,
      timeUnit: "1s",
      duration: "60s",
      preAllocatedVUs: Math.max(50, RATE * 2),
      maxVUs: Math.max(200, RATE * 6),
    },
  },
  thresholds: {
    "http_req_failed{name:record_reads}": ["rate<0.01"],
    "http_req_duration{name:record_reads}": ["p(95)<1500"],
  },
};

const json = (obj) => JSON.stringify(obj);
const admin = { headers: { apikey: SECRET, Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" } };

export function setup() {
  const users = [];
  for (let i = 0; i < USERS; i++) {
    const email = `load-${Date.now()}-${i}@gita-scroll.test`;
    const password = `Load-${Math.random().toString(36).slice(2)}-Aa1!`;
    const c = http.post(`${URL}/auth/v1/admin/users`, json({ email, password, email_confirm: true }), admin);
    if (c.status !== 200) throw new Error(`create user: ${c.status}`);
    const s = http.post(`${URL}/auth/v1/token?grant_type=password`, json({ email, password }), { headers: { apikey: ANON, "Content-Type": "application/json" } });
    if (s.status !== 200) throw new Error(`sign in: ${s.status}`);
    users.push({ id: c.json("id"), token: s.json("access_token") });
    sleep(0.3); // stay under the sign-in rate limit
  }
  return { users };
}

const CHAPTER_SIZES = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];

export default function signedInReader(data) {
  const user = data.users[exec.vu.idInTest % data.users.length];
  const headers = { headers: { apikey: ANON, Authorization: `Bearer ${user.token}`, "Content-Type": "application/json" } };
  const ch = 1 + Math.floor(Math.random() * 18);
  const day = new Date().toISOString().slice(0, 10);
  // ~6 cards in 30 s, from one chapter, like someone swiping through it
  const start = 1 + Math.floor(Math.random() * Math.max(1, CHAPTER_SIZES[ch - 1] - 6));
  const reads = Array.from({ length: 6 }, (_, i) => ({ id: `${ch}.${start + i}`, day }));
  const id = reads[0].id;

  const r = http.post(`${URL}/rest/v1/rpc/record_reads`, json({ p_reads: reads }), { ...headers, tags: { name: "record_reads" } });
  check(r, { "batch saved": (x) => x.status === 204 || x.status === 200 });

  if (Math.random() < 0.1) {
    const b = http.post(`${URL}/rest/v1/bookmarks?on_conflict=user_id,shlok_id`, json({ user_id: user.id, shlok_id: id }), {
      headers: { ...headers.headers, Prefer: "resolution=ignore-duplicates" },
      tags: { name: "bookmark" },
    });
    check(b, { "bookmark saved": (x) => x.status === 201 || x.status === 200 });
  }
}

export function teardown(data) {
  for (const u of data.users) http.del(`${URL}/auth/v1/admin/users/${u.id}`, null, admin);
}
