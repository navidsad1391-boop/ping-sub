"use client";

import { useState } from "react";
import {
  Calculator,
  CalendarDays,
  Download,
  Hash,
  Loader2,
  Percent,
  QrCode,
  Ruler,
  Scale,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

const TOOLS = [
  { id: "date", label: "تاریخ‌یار", icon: CalendarDays, desc: "شمسی ⟷ میلادی" },
  { id: "qr", label: "QR کدساز", icon: QrCode, desc: "ساخت و دانلود" },
  { id: "salary", label: "حقوق و دستمزد", icon: Wallet, desc: "مزایا و کسورات" },
  { id: "loan", label: "وام و اقساط", icon: Calculator, desc: "قسط ماهانه" },
  { id: "diyeh", label: "دیه", icon: Scale, desc: "نسبت‌های قانونی" },
  { id: "tax", label: "ارزش افزوده", icon: Percent, desc: "مالیات و جمع" },
  { id: "units", label: "تبدیل واحد", icon: Ruler, desc: "حجم فایل و داده" },
  { id: "password", label: "ساخت گذرواژه", icon: Hash, desc: "گذرواژهٔ تصادفی" },
] as const;

type ToolId = (typeof TOOLS)[number]["id"];

const money = (v: unknown) => String(v ?? "");

export default function ToolsPage() {
  const [tool, setTool] = useState<ToolId>("date");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  // shared inputs
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [dir, setDir] = useState("j2g");
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("18");
  const [months, setMonths] = useState("12");
  const [years, setYears] = useState("2");
  const [children, setChildren] = useState("1");
  const [days, setDays] = useState("30");
  const [diyehKind, setDiyehKind] = useState("full");
  const [diyehBase, setDiyehBase] = useState("1200000000");
  const [vat, setVat] = useState("10");
  const [unitValue, setUnitValue] = useState("100");
  const [unitFrom, setUnitFrom] = useState("MB");
  const [unitTo, setUnitTo] = useState("GB");
  const [pwLength, setPwLength] = useState("16");

  async function run() {
    setError("");
    setResult(null);
    setBusy(true);
    const payload: Record<string, unknown> = { tool };
    if (tool === "date") Object.assign(payload, { date, direction: dir });
    if (tool === "qr") payload.text = text;
    if (tool === "loan") Object.assign(payload, { amount, rate, months });
    if (tool === "salary") Object.assign(payload, { years, children, days });
    if (tool === "diyeh") Object.assign(payload, { kind: diyehKind, base: diyehBase });
    if (tool === "tax") Object.assign(payload, { amount, vat });
    if (tool === "units") Object.assign(payload, { value: unitValue, from: unitFrom, to: unitTo });
    if (tool === "password") payload.length = pwLength;

    const res = await fetch("/api/tools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "خطا در اجرا");
    setResult(data);
  }

  return (
    <div>
      <PageHeader
        title="جعبه‌ابزار حرفه‌ای"
        subtitle="تاریخ‌یار، QR، محاسبات حقوق و دیه و وام، ارزش افزوده و تبدیل واحد — همه داخل پنل."
      />

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTool(t.id); setResult(null); setError(""); }}
              className={`flex items-center gap-3 rounded-xl border p-3 text-right transition ${
                tool === t.id
                  ? "border-brand-300 bg-brand-50 text-brand-800"
                  : "border-ink-200 bg-white text-ink-600 hover:border-ink-300"
              }`}
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tool === t.id ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-600"}`}>
                <t.icon size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">{t.label}</span>
                <span className="block text-[11px] opacity-70">{t.desc}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-ink-900">{TOOLS.find((t) => t.id === tool)?.label}</h2>
          {error && <div className="mt-3"><Alert kind="error">{error}</Alert></div>}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {tool === "date" && (
              <>
                <div>
                  <label className="label">جهت تبدیل</label>
                  <select className="input" value={dir} onChange={(e) => setDir(e.target.value)}>
                    <option value="j2g">شمسی ⟶ میلادی</option>
                    <option value="g2j">میلادی ⟶ شمسی</option>
                  </select>
                </div>
                <div>
                  <label className="label">تاریخ</label>
                  <input className="input" dir="ltr" placeholder={dir === "j2g" ? "1404/09/18" : "2025/12/09"} value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
              </>
            )}

            {tool === "qr" && (
              <div className="sm:col-span-2">
                <label className="label">متن یا آدرس</label>
                <textarea className="input min-h-24" value={text} onChange={(e) => setText(e.target.value)} placeholder="https://kafino.app" />
              </div>
            )}

            {tool === "salary" && (
              <>
                <div>
                  <label className="label">سابقه (سال)</label>
                  <input className="input" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
                </div>
                <div>
                  <label className="label">تعداد فرزند</label>
                  <input className="input" inputMode="numeric" value={children} onChange={(e) => setChildren(e.target.value)} />
                </div>
                <div>
                  <label className="label">روزهای کارکرد</label>
                  <input className="input" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
                </div>
              </>
            )}

            {tool === "loan" && (
              <>
                <div>
                  <label className="label">مبلغ وام (تومان)</label>
                  <input className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="200000000" />
                </div>
                <div>
                  <label className="label">نرخ سالانه (٪)</label>
                  <input className="input" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
                </div>
                <div>
                  <label className="label">مدت (ماه)</label>
                  <input className="input" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} />
                </div>
              </>
            )}

            {tool === "diyeh" && (
              <>
                <div>
                  <label className="label">نوع</label>
                  <select className="input" value={diyehKind} onChange={(e) => setDiyehKind(e.target.value)}>
                    <option value="full">دیه کامل (قتل نفس)</option>
                    <option value="half">نصف دیه</option>
                    <option value="third">یک‌سوم دیه</option>
                    <option value="quarter">یک‌چهارم دیه</option>
                    <option value="finger">یک انگشت</option>
                  </select>
                </div>
                <div>
                  <label className="label">مبلغ دیهٔ کامل (تومان)</label>
                  <input className="input" inputMode="numeric" value={diyehBase} onChange={(e) => setDiyehBase(e.target.value)} />
                </div>
              </>
            )}

            {tool === "tax" && (
              <>
                <div>
                  <label className="label">مبلغ (تومان)</label>
                  <input className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <div>
                  <label className="label">نرخ ارزش افزوده (٪)</label>
                  <input className="input" inputMode="decimal" value={vat} onChange={(e) => setVat(e.target.value)} />
                </div>
              </>
            )}

            {tool === "units" && (
              <>
                <div>
                  <label className="label">مقدار</label>
                  <input className="input" inputMode="decimal" value={unitValue} onChange={(e) => setUnitValue(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label">از</label>
                    <select className="input" value={unitFrom} onChange={(e) => setUnitFrom(e.target.value)}>
                      {["B", "KB", "MB", "GB", "TB"].map((u) => <option key={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">به</label>
                    <select className="input" value={unitTo} onChange={(e) => setUnitTo(e.target.value)}>
                      {["B", "KB", "MB", "GB", "TB"].map((u) => <option key={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {tool === "password" && (
              <div>
                <label className="label">طول گذرواژه</label>
                <input className="input" inputMode="numeric" value={pwLength} onChange={(e) => setPwLength(e.target.value)} />
              </div>
            )}
          </div>

          <button onClick={run} disabled={busy} className="btn-primary mt-5">
            {busy && <Loader2 size={16} className="animate-spin" />} محاسبه / اجرا
          </button>

          {result && (
            <div className="mt-5 rounded-xl border border-ink-200 bg-ink-50/60 p-4">
              {result.dataUrl ? (
                <div className="text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={String(result.dataUrl)} alt="QR" className="mx-auto h-52 w-52 rounded-xl bg-white p-2" />
                  <a href={String(result.dataUrl)} download="kafino-qr.png" className="btn-soft mt-3 justify-center">
                    <Download size={15} /> دانلود تصویر
                  </a>
                </div>
              ) : result.breakdown ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  {Object.entries(result.breakdown as Record<string, string>).map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-white px-3 py-2.5">
                      <div className="text-[11px] text-ink-500">{salaryLabel(k)}</div>
                      <div className="num mt-0.5 text-sm font-bold text-ink-900">{v}</div>
                    </div>
                  ))}
                </div>
              ) : result.password ? (
                <div className="flex items-center gap-2">
                  <code className="num flex-1 rounded-lg bg-white px-3 py-2 text-center text-base font-bold tracking-wider" dir="ltr">
                    {String(result.password)}
                  </code>
                  <button onClick={() => navigator.clipboard.writeText(String(result.password))} className="btn-soft">کپی</button>
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(result)
                    .filter(([k]) => !["ok", "formatted"].includes(k))
                    .map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-ink-500">{keyLabel(k)}</span>
                        <span className="num font-bold text-ink-900">{money(v)}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function salaryLabel(k: string) {
  const map: Record<string, string> = {
    base: "حقوق پایه",
    seniority: "سنوات",
    child: "حق اولاد",
    housing: "حق مسکن",
    food: "بن کارگری",
    gross: "جمع حقوق و مزایا",
    insurance: "بیمهٔ سهم کارگر (۷٪)",
    tax: "مالیات",
    net: "پرداختی خالص",
  };
  return map[k] || k;
}

function keyLabel(k: string) {
  const map: Record<string, string> = {
    result: "نتیجه",
    weekday: "روز هفته",
    payment: "قسط ماهانه (تومان)",
    total: "جمع بازپرداخت (تومان)",
    interest: "سود کل (تومان)",
    amount: "مبلغ (تومان)",
    ratio: "نسبت",
    vatAmount: "مالیات (تومان)",
    formattedResult: "نتیجه",
  };
  return map[k] || k;
}
