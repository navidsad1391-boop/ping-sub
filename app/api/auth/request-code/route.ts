import crypto from "node:crypto";
import { get, run } from "@/lib/db";
import { json, bad } from "@/lib/api";
import { normalizePhone } from "@/lib/validate";
import { sendOtp } from "@/lib/sms";

/**
 * POST /api/auth/request-code
 * body: { phone, purpose: "signup" | "reset" }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = normalizePhone(body.phone);
  const purpose = body.purpose === "reset" ? "reset" : "signup";

  if (!phone) return bad("شماره موبایل معتبر نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹");

  const existing = get<{ id: number }>("SELECT id FROM users WHERE phone = ?", phone);

  if (purpose === "signup" && existing) {
    return bad("این شماره قبلاً ثبت‌نام شده است. وارد شوید یا رمز را بازیابی کنید.", 409);
  }
  if (purpose === "reset" && !existing) {
    return bad("حسابی با این شماره پیدا نشد.", 404);
  }

  // rate limit: max 3 codes per phone per 10 minutes
  const recent = get<{ c: number }>(
    "SELECT COUNT(*) AS c FROM otp_codes WHERE phone = ? AND created_at > datetime('now', '-10 minutes')",
    phone,
  );
  if ((recent?.c ?? 0) >= 3) {
    return bad("تعداد درخواست کد زیاد است. چند دقیقه بعد دوباره تلاش کنید.", 429);
  }

  const code = String(crypto.randomInt(1000, 9999));
  const token = crypto.randomBytes(16).toString("hex");
  run(
    `INSERT INTO otp_codes (phone, code, purpose, token, expires_at)
     VALUES (?, ?, ?, ?, datetime('now', '+3 minutes'))`,
    phone,
    code,
    purpose,
    token,
  );

  const sms = await sendOtp(phone, code);
  return json({
    ok: true,
    token,
    expiresIn: 180,
    smsSent: sms.sent,
    demoCode: sms.sent ? undefined : sms.debugCode,
  });
}
