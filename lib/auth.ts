import crypto from "node:crypto";
import { cookies } from "next/headers";
import { get, run } from "./db";
import { SITE } from "./constants";

export const SESSION_COOKIE = "kafino_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function secret() {
  return process.env.SESSION_SECRET || "kafino-dev-secret-please-change";
}

function sign(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createToken(userId: number) {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + MAX_AGE * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined | null): number | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.uid !== "number" || typeof data.exp !== "number") return null;
    if (data.exp < Date.now()) return null;
    return data.uid;
  } catch {
    return null;
  }
}

export type User = {
  id: number;
  phone: string;
  full_name: string | null;
  cafe_name: string | null;
  province: string | null;
  city: string | null;
  contact_phone: string | null;
  role: string;
  trial_ends_at: string;
  plan: string;
  plan_ends_at: string | null;
  created_at: string;
};

export async function setSessionCookie(userId: number) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
}

/** Current user or null. Never throws. */
export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const uid = verifyToken(jar.get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  return (get<User>("SELECT * FROM users WHERE id = ?", uid) as User) || null;
}

/** Throws a Response-friendly sentinel when there is no session. */
export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) throw new UnauthorizedError();
  return user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("unauthorized");
  }
}

export function accessStatus(user: User) {
  const now = Date.now();
  const trialEnd = new Date(user.trial_ends_at + "Z").getTime();
  const planEnd = user.plan_ends_at ? new Date(user.plan_ends_at + "Z").getTime() : 0;
  if (user.plan === "paid" && planEnd > now) {
    return { ok: true, kind: "paid" as const, daysLeft: Math.ceil((planEnd - now) / 86400000) };
  }
  if (trialEnd > now) {
    return {
      ok: true,
      kind: "trial" as const,
      daysLeft: Math.max(0, Math.ceil((trialEnd - now) / 86400000)),
    };
  }
  return { ok: false, kind: "expired" as const, daysLeft: 0 };
}

export function activatePlan(userId: number, planId: string) {
  const months = planId === "monthly" ? 1 : planId === "quarterly" ? 3 : 6;
  run(
    `UPDATE users SET plan = 'paid',
       plan_ends_at = datetime(COALESCE(plan_ends_at, 'now'), '+' || ? || ' days')
     WHERE id = ?`,
    months * 30,
    userId,
  );
}

export const TRIAL_DAYS = SITE.freeTrialDays;
