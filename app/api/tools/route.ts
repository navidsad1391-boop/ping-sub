import QRCode from "qrcode";
import { run, get } from "@/lib/db";
import { json, withUser } from "@/lib/api";
import {
  gregorianToJalali,
  jalaliToGregorian,
  toEnglishDigits,
} from "@/lib/validate";

/* ---------- loan / salary formulas (Iranian labour law) ---------- */

/**
 * مقادیر تقریبی سال ۱۴۰۴ (تومان). با ابلاغ مصوبهٔ جدید، اعداد را اینجا به‌روز کنید.
 */
const SALARY_YEAR = {
  year: 1404,
  baseMonthly: 12400000, // حداقل حقوق ماهانه
  housing: 9000000,
  food: 14000000,
  childAllowance: 4300000, // به ازای هر فرزند
  seniorityPerYear: 700000, // پایه سنوات ماهانه به ازای هر سال سابقه
  insuranceRate: 0.07, // سهم کارگر
  taxExempt: 24000000, // معافیت ماهانه
  taxRate: 0.1,
};

function formatToman(n: number) {
  return Math.round(n).toLocaleString("fa-IR");
}

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const tool = String(body.tool || "");
  const log = () => run("INSERT INTO tools_log (user_id, tool) VALUES (?, ?)", user.id, tool);

  /* ----- QR code ----- */
  if (tool === "qr") {
    const text = String(body.text || "").slice(0, 2000);
    if (!text) return json({ error: "متن یا آدرس را وارد کنید." }, 400);
    const dataUrl = await QRCode.toDataURL(text, {
      margin: 1,
      width: 420,
      color: { dark: "#0b1120", light: "#ffffff" },
    });
    log();
    return json({ ok: true, dataUrl });
  }

  /* ----- date converter ----- */
  if (tool === "date") {
    const dir = body.direction === "g2j" ? "g2j" : "j2g";
    const digits = toEnglishDigits(String(body.date || "")).replace(/[^\d]/g, "-").replace(/-+/g, "-");
    const parts = digits.split("-").filter(Boolean).map(Number);
    if (parts.length !== 3 || parts.some((p) => !Number.isFinite(p)))
      return json({ error: "تاریخ را به شکل ۱۴۰۴/۰۹/۱۸ وارد کنید." }, 400);
    const [y, m, d] = parts;
    if (dir === "j2g") {
      const g = jalaliToGregorian(y, m, d);
      log();
      return json({
        ok: true,
        result: `${g.gy}/${String(g.gm).padStart(2, "0")}/${String(g.gd).padStart(2, "0")}`,
        weekday: new Date(g.gy, g.gm - 1, g.gd).toLocaleDateString("fa-IR", { weekday: "long" }),
      });
    }
    const j = gregorianToJalali(y, m, d);
    log();
    return json({
      ok: true,
      result: `${j.jy}/${String(j.jm).padStart(2, "0")}/${String(j.jd).padStart(2, "0")}`,
      weekday: new Date(y, m - 1, d).toLocaleDateString("fa-IR", { weekday: "long" }),
    });
  }

  /* ----- loan / installment calculator ----- */
  if (tool === "loan") {
    const amount = Number(toEnglishDigits(body.amount)) || 0;
    const rate = Number(toEnglishDigits(body.rate)) || 0; // annual %
    const months = Math.max(1, Number(toEnglishDigits(body.months)) || 12);
    if (amount <= 0) return json({ error: "مبلغ وام را وارد کنید." }, 400);
    const r = rate / 100 / 12;
    const payment = r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months));
    const total = payment * months;
    log();
    return json({
      ok: true,
      payment: Math.round(payment),
      total: Math.round(total),
      interest: Math.round(total - amount),
      formatted: {
        payment: formatToman(payment),
        total: formatToman(total),
        interest: formatToman(total - amount),
      },
    });
  }

  /* ----- salary / حقوق و دستمزد ----- */
  if (tool === "salary") {
    const years = Math.max(0, Number(toEnglishDigits(body.years)) || 0);
    const children = Math.max(0, Number(toEnglishDigits(body.children)) || 0);
    const days = Math.min(31, Math.max(1, Number(toEnglishDigits(body.days)) || 30));
    const base = (SALARY_YEAR.baseMonthly / 30) * days;
    const seniority = SALARY_YEAR.seniorityPerYear * years;
    const child = SALARY_YEAR.childAllowance * Math.min(children, 4);
    const housing = (SALARY_YEAR.housing / 30) * days;
    const food = (SALARY_YEAR.food / 30) * days;
    const gross = base + seniority + child + housing + food;
    const insurance = (gross - child) * SALARY_YEAR.insuranceRate;
    const tax = Math.max(0, gross - SALARY_YEAR.taxExempt) * SALARY_YEAR.taxRate;
    const net = gross - insurance - tax;
    log();
    return json({
      ok: true,
      year: SALARY_YEAR.year,
      breakdown: {
        base: formatToman(base),
        seniority: formatToman(seniority),
        child: formatToman(child),
        housing: formatToman(housing),
        food: formatToman(food),
        gross: formatToman(gross),
        insurance: formatToman(insurance),
        tax: formatToman(tax),
        net: formatToman(net),
      },
    });
  }

  /* ----- diyeh (دیه) ----- */
  if (tool === "diyeh") {
    const kind = String(body.kind || "full"); // full | half | third | quarter | finger
    const base = Number(toEnglishDigits(body.base)) || 0;
    const ratio: Record<string, number> = { full: 1, half: 0.5, third: 0.34, quarter: 0.25, finger: 0.1 };
    const amount = base * (ratio[kind] ?? 1);
    log();
    return json({ ok: true, amount: Math.round(amount), formatted: formatToman(amount), ratio: ratio[kind] ?? 1 });
  }

  /* ----- VAT / discount calculator (مالیات بر ارزش افزوده) ----- */
  if (tool === "tax") {
    const amount = Number(toEnglishDigits(body.amount)) || 0;
    const vat = Math.max(0, Number(toEnglishDigits(body.vat)) || 10);
    const withVat = amount * (1 + vat / 100);
    log();
    return json({
      ok: true,
      vatAmount: Math.round(withVat - amount),
      total: Math.round(withVat),
      formatted: { vatAmount: formatToman(withVat - amount), total: formatToman(withVat) },
    });
  }

  /* ----- unit / file size converter ----- */
  if (tool === "units") {
    const value = Number(toEnglishDigits(body.value)) || 0;
    const from = String(body.from || "MB");
    const to = String(body.to || "GB");
    const toBytes: Record<string, number> = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 };
    if (!toBytes[from] || !toBytes[to]) return json({ error: "واحد نامعتبر است." }, 400);
    const result = (value * toBytes[from]) / toBytes[to];
    return json({ ok: true, result, formatted: result.toLocaleString("fa-IR", { maximumFractionDigits: 4 }) });
  }

  /* ----- random string / password ----- */
  if (tool === "password") {
    const len = Math.min(64, Math.max(6, Number(toEnglishDigits(body.length)) || 12));
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let out = "";
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return json({ ok: true, password: out });
  }

  return json({ error: "ابزار نامعتبر است." }, 400);
});

export const GET = withUser(async ({ user }) => {
  return json({
    stats: get(
      "SELECT COUNT(*) AS runs FROM tools_log WHERE user_id = ?",
      user.id,
    ),
  });
});
