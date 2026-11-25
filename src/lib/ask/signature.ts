import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Follow-up questions send earlier turns back from the browser. Each answer we return carries an
 * HMAC signature over (question, guidance, crisis, picks), so a client can't invent "earlier
 * assistant replies" to steer the model: unsigned or edited turns are dropped on the server.
 *
 * The key comes from ASK_HISTORY_SECRET, or is derived from the Anthropic key (never sent anywhere).
 */
export interface SignableTurn {
  question: string;
  guidance: string;
  crisis: boolean;
  picks: { id: string; why: string }[];
}

export function historySecret(env: Record<string, string | undefined> = process.env): string | null {
  return env.ASK_HISTORY_SECRET || env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN || null;
}

function payload(turn: SignableTurn): string {
  return JSON.stringify([turn.question, turn.guidance, turn.crisis, turn.picks.map((p) => [p.id, p.why])]);
}

export function signTurn(turn: SignableTurn, secret: string): string {
  const key = createHmac("sha256", secret).update("gita-scroll/ask-history/v1").digest();
  return createHmac("sha256", key).update(payload(turn)).digest("base64url");
}

export function verifyTurn(turn: SignableTurn, sig: string | undefined, secret: string): boolean {
  if (!sig) return false;
  const expected = Buffer.from(signTurn(turn, secret));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
