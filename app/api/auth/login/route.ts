import bcrypt from "bcryptjs";
import { get } from "@/lib/db";
import { bad, json } from "@/lib/api";
import { normalizePhone } from "@/lib/validate";
import { setSessionCookie } from "@/lib/auth";

type U = { id: number; phone: string; password_hash: string | null };

/** POST /api/auth/login  body: { phone, password } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = normalizePhone(body.phone);
  const password = typeof body.password === "string" ? body.password : "";

  if (!phone) return bad("شماره تماس را درست وارد کنید.");
  if (!password) return bad("گذرواژه را وارد کنید.");

  const user = get<U>("SELECT id, phone, password_hash FROM users WHERE phone = ?", phone);
  if (!user || !user.password_hash) return bad("شماره یا گذرواژه درست نیست.", 401);

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return bad("شماره یا گذرواژه درست نیست.", 401);

  await setSessionCookie(user.id);
  return json({ ok: true, redirect: "/panel" });
}
