import { run } from "@/lib/db";
import { json, withUser } from "@/lib/api";
import {
  bankFromCard,
  cardToSheba,
  isValidNationalId,
  isValidSheba,
  luhnCard,
  toEnglishDigits,
  BANK_BIN,
  BANK_BIN3,
} from "@/lib/validate";

/** IR + 2 check + 3 bank + 19 account = 26 chars */
function parseSheba(input: string) {
  const s = toEnglishDigits(input).toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (!/^IR\d{24}$/.test(s)) return null;
  return {
    bankCode: s.slice(4, 7),
    account: s.slice(7, 26),
    bank: BANK_BIN3[s.slice(4, 7)] || "نامشخص",
  };
}

export const GET = withUser(async ({ req }) => {
  const url = new URL(req.url);
  if ((url.searchParams.get("type") || "banks") === "banks") {
    return json({
      items: Object.entries(BANK_BIN).map(([bin, name]) => ({ bin, name })),
    });
  }
  return json({ items: [] });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const action = body.action;
  const log = (tool: string) =>
    run("INSERT INTO tools_log (user_id, tool) VALUES (?, ?)", user.id, tool);

  if (action === "card-to-sheba") {
    const card = toEnglishDigits(body.card).replace(/\D/g, "");
    if (card.length !== 16) return json({ error: "شماره کارت باید ۱۶ رقم باشد." }, 400);
    if (!luhnCard(card)) return json({ error: "شماره کارت معتبر نیست (رقم کنترل)." }, 400);
    const sheba = cardToSheba(card);
    if (!sheba) return json({ error: "تبدیل انجام نشد." }, 400);
    log("card-to-sheba");
    return json({
      ok: true,
      sheba,
      formatted: sheba.replace(/(.{4})/g, "$1 ").trim(),
      bank: bankFromCard(card),
    });
  }

  if (action === "sheba-to-card") {
    const raw = toEnglishDigits(body.sheba);
    if (!isValidSheba(raw)) return json({ error: "شماره شبا معتبر نیست." }, 400);
    const parsed = parseSheba(raw);
    if (!parsed) return json({ error: "شماره شبا باید ۲۴ رقم بعد از IR داشته باشد." }, 400);
    return json({
      ok: true,
      bank: parsed.bank,
      bankCode: parsed.bankCode,
      account: parsed.account,
      note: "شماره کارت کامل (۱۶ رقمی) از شبا قابل بازسازی نیست؛ فقط بانک و شماره حساب قابل استخراج است.",
    });
  }

  if (action === "card-info") {
    const card = toEnglishDigits(body.card).replace(/\D/g, "");
    if (card.length !== 16) return json({ error: "شماره کارت باید ۱۶ رقم باشد." }, 400);
    const bin6 = card.slice(0, 6);
    log("card-info");
    return json({
      ok: true,
      bank: bankFromCard(card),
      bin: bin6,
      luhn: luhnCard(card),
      masked: "**** **** **** " + card.slice(12),
    });
  }

  if (action === "national-id") {
    const code = toEnglishDigits(body.code).replace(/\D/g, "");
    const valid = isValidNationalId(code);
    let birth = "";
    if (valid) {
      const yy = parseInt(code.slice(3, 5), 10);
      birth = `${yy > 5 ? 1300 + yy : 1400 + yy}/${code.slice(5, 7)}/${code.slice(7, 9)}`;
    }
    return json({ ok: true, valid, birthDate: birth, provinceCode: code.slice(0, 3) });
  }

  if (action === "check-verify") {
    const digits = toEnglishDigits(body.value).replace(/\D/g, "");
    let sum = 0;
    for (const d of digits) sum += parseInt(d, 10);
    return json({ ok: true, digits: digits.length, sum, mod11: sum % 11, mod9: sum % 9 });
  }

  return json({ error: "عملیات نامعتبر است." }, 400);
});
