import bcrypt from "bcryptjs";
import { get, run } from "@/lib/db";
import { bad, json, str, withUser } from "@/lib/api";
import { PROVINCES } from "@/lib/constants";

export const PATCH = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const fullName = str(body.fullName, 80);
  const cafeName = str(body.cafeName, 80);
  const province = str(body.province, 40);
  const city = str(body.city, 40);
  const contactPhone = str(body.contactPhone, 20);

  if (fullName.length < 3) return bad("نام و نام خانوادگی را کامل وارد کنید.");
  if (cafeName.length < 2) return bad("نام کافی‌نت را وارد کنید.");
  if (!PROVINCES.includes(province as (typeof PROVINCES)[number])) return bad("استان معتبر نیست.");
  if (city.length < 2) return bad("شهر را وارد کنید.");

  run(
    "UPDATE users SET full_name = ?, cafe_name = ?, province = ?, city = ?, contact_phone = ? WHERE id = ?",
    fullName,
    cafeName,
    province,
    city,
    contactPhone || user.phone,
    user.id,
  );
  return json({ ok: true });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const current = str(body.current, 100);
  const next = typeof body.next === "string" ? body.next : "";
  if (next.length < 6) return bad("گذرواژه جدید باید حداقل ۶ کاراکتر باشد.");

  const row = get<{ password_hash: string | null }>(
    "SELECT password_hash FROM users WHERE id = ?",
    user.id,
  );
  if (!row?.password_hash) return bad("گذرواژه‌ای برای این حساب ثبت نشده است.", 400);
  if (!(await bcrypt.compare(current, row.password_hash)))
    return bad("گذرواژه فعلی درست نیست.", 401);

  run("UPDATE users SET password_hash = ? WHERE id = ?", await bcrypt.hash(next, 10), user.id);
  return json({ ok: true });
});
