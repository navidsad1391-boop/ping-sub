/** Pure validation / conversion helpers (no framework imports → unit-testable). */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toEnglishDigits(input: unknown): string {
  return String(input ?? "")
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

export function normalizePhone(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const digits = toEnglishDigits(input).replace(/[^\d]/g, "");
  let p = digits;
  if (p.startsWith("0098")) p = p.slice(4);
  else if (p.startsWith("98") && p.length === 12) p = p.slice(2);
  if (p.length === 10 && p.startsWith("9")) p = "0" + p;
  return /^09\d{9}$/.test(p) ? p : null;
}

/** Iranian national ID (کد ملی). */
export function isValidNationalId(input: string): boolean {
  const code = toEnglishDigits(input).replace(/\D/g, "");
  if (code.length !== 10 || /^(\d)\1{9}$/.test(code)) return false;
  const check = parseInt(code[9], 10);
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(code[i], 10) * (10 - i);
  const rem = sum % 11;
  return rem < 2 ? check === rem : check === 11 - rem;
}

/** Iranian IBAN (شبا) — IR + 24 digits, mod-97 checksum. */
export function isValidSheba(input: string): boolean {
  const raw = toEnglishDigits(input).toUpperCase().replace(/[^0-9A-Z]/g, "");
  const iban = raw.startsWith("IR") ? raw : "IR" + raw;
  if (!/^IR\d{24}$/.test(iban)) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rem = 0;
  for (const ch of numeric) rem = (rem * 10 + parseInt(ch, 10)) % 97;
  return rem === 1;
}

/**
 * Card → IBAN.
 * IR + 2 check digits + 3-digit bank code + 19-digit account.
 * Card 16 digits = bank code (3) + 12 digits + [check digit]; we keep the first
 * 12 digits of the card body in the right-most positions of the account.
 */
export function cardToSheba(card: string): string | null {
  const c = toEnglishDigits(card).replace(/\D/g, "");
  if (c.length !== 16) return null;
  const bankCode = c.slice(0, 3);
  const base = bankCode + "000000" + c.slice(3); // 3 + 6 + 13 = 22 digits
  let rem = 0;
  for (const ch of base + "182700") rem = (rem * 10 + parseInt(ch, 10)) % 97;
  const cd = String(98 - rem).padStart(2, "0");
  return "IR" + cd + base;
}

export function luhnCard(card: string): boolean {
  const c = toEnglishDigits(card).replace(/\D/g, "");
  if (c.length !== 16) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let d = parseInt(c[15 - i], 10);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export function bankFromCard(card: string): string {
  const c = toEnglishDigits(card).replace(/\D/g, "");
  return BANK_BIN[c.slice(0, 6)] || BANK_BIN3[c.slice(0, 3)] || "نامشخص";
}

export const BANK_BIN: Record<string, string> = {
  "603770": "بانک کشاورزی",
  "628023": "بانک مسکن",
  "603799": "بانک ملی ایران",
  "610433": "بانک ملت",
  "627353": "بانک تجارت",
  "589210": "بانک سپه",
  "622106": "بانک پارسیان",
  "502229": "بانک پاسارگاد",
  "627412": "بانک اقتصاد نوین",
  "621986": "بانک سامان",
  "627760": "پست بانک ایران",
  "636214": "بانک آینده",
  "627884": "بانک دی",
  "639346": "بانک سینا",
  "585983": "بانک قرض‌الحسنه مهر ایران",
};

export const BANK_BIN3: Record<string, string> = {
  "603": "بانک ملی ایران",
  "610": "بانک ملت",
  "627": "بانک تجارت",
  "589": "بانک سپه",
  "628": "بانک مسکن",
  "622": "بانک پارسیان",
  "502": "بانک پاسارگاد",
  "639": "بانک سینا / سرمایه",
  "621": "بانک سامان",
  "636": "بانک آینده",
  "585": "بانک قرض‌الحسنه مهر ایران",
  "504": "بانک قرض‌الحسنه رسالت",
  "505": "بانک ایران زمین",
};

/* ---------- Jalali <-> Gregorian (jalaali algorithm) ---------- */

const div = (a: number, b: number) => ~~(a / b);
const mod = (a: number, b: number) => a - ~~(a / b) * b;

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192,
  2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy: number) {
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;

  for (let i = 1; i < BREAKS.length; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

export function jalaliToGregorian(jy: number, jm: number, jd: number) {
  const r = jalCal(jy);
  const jdn = g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  return d2g(jdn);
}

export function gregorianToJalali(gy: number, gm: number, gd: number) {
  const jdn = g2d(gy, gm, gd);
  const gYear = d2g(jdn).gy;
  let jy = gYear - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gYear, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

/** Persian month name for display. */
export const JALALI_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];
