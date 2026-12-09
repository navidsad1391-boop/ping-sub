import { test } from "node:test";
import assert from "node:assert/strict";

const {
  toEnglishDigits,
  normalizePhone,
  isValidNationalId,
  isValidSheba,
  cardToSheba,
  luhnCard,
  bankFromCard,
  gregorianToJalali,
  jalaliToGregorian,
} = await import("../.testbuild/validate.js");

test("digits: converts Persian and Arabic numerals", () => {
  assert.equal(toEnglishDigits("۰۱۲۳۴۵۶۷۸۹"), "0123456789");
  assert.equal(toEnglishDigits("٠١٢٣٤٥٦٧٨٩"), "0123456789");
  assert.equal(toEnglishDigits("۰۹۱۲ ۳۴۵"), "0912 345");
});

test("phone: normalizes Iranian mobile formats", () => {
  assert.equal(normalizePhone("09123456789"), "09123456789");
  assert.equal(normalizePhone("۰۹۱۲۳۴۵۶۷۸۹"), "09123456789");
  assert.equal(normalizePhone("+989123456789"), "09123456789");
  assert.equal(normalizePhone("00989123456789"), "09123456789");
  assert.equal(normalizePhone("9123456789"), "09123456789");
  assert.equal(normalizePhone("0912-345-6789"), "09123456789");
  assert.equal(normalizePhone("02112345678"), null);
  assert.equal(normalizePhone("0912345678"), null);
  assert.equal(normalizePhone(null), null);
});

test("national id: validates checksum", () => {
  assert.equal(isValidNationalId("0499370899"), true);
  assert.equal(isValidNationalId("0499370898"), false);
  assert.equal(isValidNationalId("1111111111"), false);
  assert.equal(isValidNationalId("123"), false);
  assert.equal(isValidNationalId("۰۴۹۹۳۷۰۸۹۹"), true);
});

test("sheba: mod-97 validation", () => {
  const sheba = cardToSheba("6037991122334455");
  assert.ok(sheba && sheba.startsWith("IR"));
  assert.equal(sheba.length, 26);
  assert.equal(isValidSheba(sheba), true);
  assert.equal(isValidSheba(sheba.slice(0, -1) + "0"), false);
  assert.equal(isValidSheba("IR123"), false);
});

test("card: luhn + bank detection + sheba shape", () => {
  assert.equal(luhnCard("6037991122334455"), true);
  assert.equal(luhnCard("6037991122334456"), false);
  assert.equal(bankFromCard("6104331234567890"), "بانک ملت");
  assert.equal(bankFromCard("0000000000000000"), "نامشخص");
  assert.equal(cardToSheba("123"), null);

  const sheba = cardToSheba("6104331234567890");
  assert.match(sheba, /^IR\d{24}$/);
  // bank code must sit right after the two check digits
  assert.equal(sheba.slice(4, 7), "610");
});

test("jalali <-> gregorian round trip", () => {
  assert.deepEqual(jalaliToGregorian(1404, 9, 18), { gy: 2025, gm: 12, gd: 9 });
  assert.deepEqual(gregorianToJalali(2025, 12, 9), { jy: 1404, jm: 9, jd: 18 });
  // nowruz
  assert.deepEqual(gregorianToJalali(2026, 3, 21), { jy: 1405, jm: 1, jd: 1 });
  assert.deepEqual(gregorianToJalali(2025, 3, 21), { jy: 1404, jm: 1, jd: 1 });
  assert.deepEqual(jalaliToGregorian(1399, 12, 30), { gy: 2021, gm: 3, gd: 20 });

  for (const [jy, jm, jd] of [
    [1400, 1, 1],
    [1399, 12, 30],
    [1403, 6, 31],
    [1380, 11, 5],
  ]) {
    const g = jalaliToGregorian(jy, jm, jd);
    assert.deepEqual(gregorianToJalali(g.gy, g.gm, g.gd), { jy, jm, jd });
  }
});
