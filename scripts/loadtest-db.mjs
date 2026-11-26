// Runs loadtest/supabase.js with k6, passing the Supabase keys through the environment
// (not the command line, where other processes could see them). Usage: RATE=100 npm run loadtest:db
import { spawnSync } from "node:child_process";

const e = process.env;
const env = {
  ...e,
  SUPABASE_URL: e.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_KEY: e.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SECRET: e.SUPABASE_SERVICE_ROLE_KEY,
  RATE: e.RATE ?? "50",
};
const r = spawnSync("k6", ["run", "loadtest/supabase.js"], { stdio: "inherit", env });
process.exit(r.status ?? 1);
