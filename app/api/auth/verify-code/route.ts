import crypto from "node:crypto";
import { get, run } from "@/lib/db";
import { bad, json } from "@/lib/api";

type Otp = {
  id: number;
  phone: string;
  code: string;
  purpose: string;
  token: string;
  attempts: number;
  used: number;
};

/**
 * POST /api/auth/verify-code
 * body: { token, code }
 * returns: { verifyToken } — a one-shot token proving the phone is verified
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const code = String(body.code ?? "").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

  const otp = get<Otp>("SELECT * FROM otp_codes WHERE token = ?", token);
  if (!otp) return bad("درخواست کد پیدا نشد. دوباره کد بگیرید.", 404);
  if (otp.used) return bad("این کد قبلاً استفاده شده است.", 409);
  if (otp.attempts >= 5) return bad("تعداد تلاش بیش از حد. کد جدید بگیرید.", 429);

  const expired = get<{ e: number }>(
    "SELECT (expires_at <= datetime('now')) AS e FROM otp_codes WHERE id = ?",
    otp.id,
  );
  if (expired?.e) return bad("کد منقضی شده است. کد جدید بگیرید.", 410);

  if (otp.code !== code) {
    run("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?", otp.id);
    return bad("کد وارد‌شده درست نیست.", 401);
  }

  const verifyToken = crypto.randomBytes(24).toString("hex");
  run("UPDATE otp_codes SET used = 1, token = ? WHERE id = ?", verifyToken, otp.id);

  return json({ ok: true, verifyToken, phone: otp.phone, purpose: otp.purpose });
}
