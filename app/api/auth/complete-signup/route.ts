import bcrypt from "bcryptjs";
import { get, run } from "@/lib/db";
import { bad, json, num, str } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";
import { PROVINCES } from "@/lib/constants";

type Otp = { id: number; phone: string; purpose: string; used: number };

/**
 * POST /api/auth/complete-signup
 * body: { verifyToken, fullName, cafeName, province, city, contactPhone, password }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const verifyToken = str(body.verifyToken, 100);
  const fullName = str(body.fullName, 80);
  const cafeName = str(body.cafeName, 80);
  const province = str(body.province, 40);
  const city = str(body.city, 40);
  const contactPhone = str(body.contactPhone, 20);
  const password = typeof body.password === "string" ? body.password : "";

  const otp = get<Otp>(
    "SELECT * FROM otp_codes WHERE token = ? AND purpose = 'signup' AND used = 1",
    verifyToken,
  );
  if (!otp) return bad("تأیید شماره معتبر نیست. از ابتدا ثبت‌نام کنید.", 401);

  const fresh = get<{ e: number }>(
    "SELECT (created_at < datetime('now', '-15 minutes')) AS e FROM otp_codes WHERE id = ?",
    otp.id,
  );
  if (fresh?.e) return bad("زمان تأیید گذشته است. دوباره تلاش کنید.", 410);

  if (fullName.length < 3) return bad("نام و نام خانوادگی را کامل وارد کنید.");
  if (cafeName.length < 2) return bad("نام کافی‌نت را وارد کنید.");
  if (!PROVINCES.includes(province as (typeof PROVINCES)[number]))
    return bad("استان را انتخاب کنید.");
  if (city.length < 2) return bad("نام شهر را وارد کنید.");
  if (password.length < 6) return bad("گذرواژه باید حداقل ۶ کاراکتر باشد.");

  if (get("SELECT id FROM users WHERE phone = ?", otp.phone))
    return bad("این شماره قبلاً ثبت‌نام شده است.", 409);

  const hash = await bcrypt.hash(password, 10);
  const days = num(process.env.TRIAL_DAYS, 7);

  const created = run(
    `INSERT INTO users (phone, full_name, cafe_name, province, city, contact_phone, password_hash, plan, trial_ends_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'trial', datetime('now', '+' || ? || ' days'))`,
    otp.phone,
    fullName,
    cafeName,
    province,
    city,
    contactPhone || otp.phone,
    hash,
    days,
  );
  const uid = Number(created.lastInsertRowid);

  const company = run("INSERT INTO companies (user_id, name) VALUES (?, ?)", uid, cafeName);
  run(
    "INSERT INTO company_members (company_id, user_id, role) VALUES (?, ?, 'owner')",
    Number(company.lastInsertRowid),
    uid,
  );

  const checklist = run(
    "INSERT INTO checklists (user_id, title, icon) VALUES (?, ?, ?)",
    uid,
    "کارهای روزانهٔ کافی‌نت",
    "clipboard",
  );
  const clId = Number(checklist.lastInsertRowid);
  [
    "بررسی شارژ و موجودی دستگاه‌ها",
    "پاک‌سازی فایل‌های موقت پرینت",
    "چک کردن قبض برق و اینترنت",
  ].forEach((title, i) =>
    run(
      "INSERT INTO checklist_items (checklist_id, title, done, sort_order) VALUES (?, ?, 0, ?)",
      clId,
      title,
      i,
    ),
  );

  await setSessionCookie(uid);
  return json({ ok: true, redirect: "/panel" });
}
