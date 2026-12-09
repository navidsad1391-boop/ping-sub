import bcrypt from "bcryptjs";
import { get, run } from "@/lib/db";
import { bad, json } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";

type Otp = { id: number; phone: string; used: number };

/**
 * POST /api/auth/reset-password
 * body: { verifyToken, password }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const verifyToken = typeof body.verifyToken === "string" ? body.verifyToken : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (password.length < 6) return bad("گذرواژه باید حداقل ۶ کاراکتر باشد.");

  const otp = get<Otp>(
    "SELECT * FROM otp_codes WHERE token = ? AND purpose = 'reset' AND used = 1",
    verifyToken,
  );
  if (!otp) return bad("تأیید شماره معتبر نیست. از ابتدا تلاش کنید.", 401);

  const user = get<{ id: number }>("SELECT id FROM users WHERE phone = ?", otp.phone);
  if (!user) return bad("حساب پیدا نشد.", 404);

  const hash = await bcrypt.hash(password, 10);
  run("UPDATE users SET password_hash = ? WHERE id = ?", hash, user.id);
  await setSessionCookie(user.id);
  return json({ ok: true, redirect: "/panel" });
}
