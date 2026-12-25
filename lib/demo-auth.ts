import { createHmac, timingSafeEqual } from "node:crypto";

const cookieName = "bem_ftik_demo_session";

export function getDemoCookieName() {
  return cookieName;
}

export function checkDemoCredentials(username: string, password: string) {
  if (process.env.NODE_ENV === "production") return false;
  const expectedUsername = process.env.DEMO_LOGIN_USERNAME;
  const expectedPassword = process.env.DEMO_LOGIN_PASSWORD;
  if (!expectedUsername || !expectedPassword) return false;
  const same = (left: string, right: string) => {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
  };
  return same(username, expectedUsername) && same(password, expectedPassword);
}

function sign(value: string) {
  const secret = process.env.DEMO_SESSION_SECRET;
  if (!secret) throw new Error("DEMO_SESSION_SECRET is missing.");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createDemoSession(username: string) {
  const expires = Date.now() + 1000 * 60 * 60 * 12;
  const value = `${username}|${expires}`;
  return { value: `${value}|${sign(value)}`, maxAge: 60 * 60 * 12 };
}

export function isValidDemoSession(session: string | undefined) {
  if (process.env.NODE_ENV === "production" || !session) return false;
  const [username, expiresRaw, signature, extra] = session.split("|");
  if (!username || !expiresRaw || !signature || extra !== undefined) return false;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  try {
    const expected = Buffer.from(sign(`${username}|${expiresRaw}`));
    const provided = Buffer.from(signature);
    return expected.length === provided.length && timingSafeEqual(expected, provided);
  } catch {
    return false;
  }
}
