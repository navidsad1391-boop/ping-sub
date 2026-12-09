"use client";

import { useState } from "react";
import { CreditCard, Landmark, Loader2, ShieldCheck, UserRoundCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

type Result = Record<string, unknown> | null;

const TABS = [
  { id: "card-to-sheba", label: "کارت به شبا", icon: CreditCard },
  { id: "sheba-to-card", label: "شبا به حساب", icon: Landmark },
  { id: "card-info", label: "مشخصات کارت", icon: ShieldCheck },
  { id: "national-id", label: "اعتبارسنجی کد ملی", icon: UserRoundCheck },
] as const;

export default function BankingPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("card-to-sheba");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run() {
    setError("");
    setResult(null);
    setBusy(true);
    const payload: Record<string, unknown> = { action: tab };
    if (tab === "card-to-sheba") payload.card = value;
    if (tab === "sheba-to-card") payload.sheba = value;
    if (tab === "card-info") payload.card = value;
    if (tab === "national-id") payload.code = value;
    const res = await fetch("/api/banking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "خطا در پردازش");
    setResult(data);
  }

  const placeholder =
    tab === "card-to-sheba" || tab === "card-info"
      ? "6037 9911 2233 4455"
      : tab === "sheba-to-card"
        ? "IR012345678901234567890123"
        : "0012345678";

  return (
    <div>
      <PageHeader
        title="خدمات بانکی و تبدیلات"
        subtitle="کارت به شبا، شبا به حساب، مشخصات کارت و اعتبارسنجی کد ملی — بدون نیاز به سرویس بیرونی."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="card p-5">
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setResult(null); setValue(""); }}
                className={`chip border px-3 py-1.5 ${
                  tab === t.id
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-ink-200 bg-white text-ink-600 hover:border-ink-300"
                }`}
              >
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </div>

          <div className="mt-5">
            <label className="label">
              {tab === "national-id" ? "کد ملی" : tab === "sheba-to-card" ? "شماره شبا" : "شماره کارت"}
            </label>
            <input
              className="input num text-center text-base tracking-wider"
              dir="ltr"
              inputMode="numeric"
              placeholder={placeholder}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
            />
            <button onClick={run} disabled={busy || !value.trim()} className="btn-primary mt-4 w-full">
              {busy && <Loader2 size={16} className="animate-spin" />} پردازش
            </button>
          </div>

          <div className="mt-5 rounded-xl bg-ink-50 p-3 text-xs leading-6 text-ink-500">
            {tab === "card-to-sheba" && "شبا با استفاده از الگوریتم استاندارد (IBAN) و کد بانک محاسبه می‌شود و با رقم کنترل بررسی می‌گردد."}
            {tab === "sheba-to-card" && "از شبا فقط بانک و شماره حساب قابل استخراج است؛ شماره کارت کامل قابل بازسازی نیست."}
            {tab === "card-info" && "نام بانک از روی ۶ رقم اول کارت (BIN) و صحت شماره با الگوریتم لان (Luhn) بررسی می‌شود."}
            {tab === "national-id" && "صحت کد ملی با الگوریتم رسمی بررسی و تاریخ تولد تقریبی و کد استان استخراج می‌شود."}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-ink-900">نتیجه</h2>
          {error && <div className="mt-3"><Alert kind="error">{error}</Alert></div>}
          {!result && !error && (
            <p className="mt-6 text-sm leading-7 text-ink-400">
              اطلاعات را وارد کنید و دکمهٔ پردازش را بزنید. نتیجهٔ تبدیل همین‌جا نمایش داده می‌شود.
            </p>
          )}
          {result && (
            <div className="mt-4 space-y-2">
              {Object.entries(result)
                .filter(([k]) => !["ok"].includes(k))
                .map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-3 rounded-xl bg-ink-50 px-3.5 py-2.5 text-sm">
                    <span className="text-ink-500">{labelFor(k)}</span>
                    <span className="num break-all text-left font-bold text-ink-900" dir="ltr">
                      {typeof v === "boolean" ? (v ? "✓ معتبر" : "✗ نامعتبر") : String(v)}
                    </span>
                  </div>
                ))}
              {typeof result.sheba === "string" && (
                <button
                  onClick={() => navigator.clipboard.writeText(String(result.sheba))}
                  className="btn-soft w-full justify-center"
                >
                  کپی شبا
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function labelFor(key: string) {
  const map: Record<string, string> = {
    sheba: "شماره شبا",
    formatted: "قالب‌بندی‌شده",
    bank: "بانک",
    account: "شماره حساب",
    partialCard: "بخشی از کارت",
    note: "توضیح",
    bin: "پیش‌شماره (BIN)",
    luhn: "صحت کارت",
    masked: "کارت ماسک‌شده",
    valid: "اعتبار کد ملی",
    birthDate: "تاریخ تولد تقریبی",
    provinceCode: "کد استان",
  };
  return map[key] || key;
}
