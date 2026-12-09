"use client";

import { useEffect, useState } from "react";
import { Check, CreditCard, Loader2, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

type Plan = { id: string; name: string; months: number; price: number; badge: string | null; popular: boolean };
type Sub = { id: number; plan: string; price: number; months: number; status: string; created_at: string };
type Access = { ok: boolean; kind: string; daysLeft: number };

export default function SubscriptionPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [history, setHistory] = useState<Sub[]>([]);
  const [access, setAccess] = useState<Access | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function load() {
    const res = await fetch("/api/subscription");
    const data = await res.json();
    setPlans(data.plans ?? []);
    setHistory(data.history ?? []);
    setAccess(data.access ?? null);
  }
  useEffect(() => { load(); }, []);

  async function buy(planId: string) {
    setMessage(null);
    setBusy(planId);
    const res = await fetch("/api/subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) return setMessage({ kind: "error", text: data.error || "فعال‌سازی انجام نشد" });
    setMessage({ kind: "success", text: data.message });
    load();
  }

  return (
    <div>
      <PageHeader
        title="اشتراک و پلن‌ها"
        subtitle="وضعیت اشتراک فعلی و تاریخچهٔ پرداخت‌ها."
      />

      {message && (
        <div className="mb-4">
          <Alert kind={message.kind}>{message.text}</Alert>
        </div>
      )}

      {access && (
        <div className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Sparkles size={20} />
            </span>
            <div>
              <div className="font-bold text-ink-900">
                {access.kind === "paid"
                  ? "اشتراک فعال"
                  : access.kind === "trial"
                    ? "دورهٔ آزمایشی رایگان"
                    : "اشتراک منقضی شده"}
              </div>
              <div className="text-xs text-ink-500">
                {access.ok ? `${access.daysLeft} روز باقی‌مانده` : "برای ادامه، یک پلن انتخاب کنید"}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`card relative p-6 ${p.popular ? "border-brand-300 ring-2 ring-brand-100" : ""}`}
          >
            {p.badge && (
              <span className="absolute -top-3 right-5 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white">
                {p.badge}
              </span>
            )}
            <h3 className="text-lg font-bold">{p.name}</h3>
            <div className="mt-3 flex items-end gap-1">
              <span className="num text-2xl font-extrabold text-brand-700">
                {p.price.toLocaleString("fa-IR")}
              </span>
              <span className="pb-1 text-xs text-ink-500">تومان / {p.months} ماه</span>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-ink-600">
              {[
                "همهٔ بخش‌های پنل",
                "فایل‌رسان و نرخ‌نامه",
                "ابزارها و خدمات بانکی",
                "پشتیبانی تیکت",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-600" /> {t}
                </li>
              ))}
            </ul>
            <button
              onClick={() => buy(p.id)}
              disabled={busy !== null}
              className={`mt-5 w-full ${p.popular ? "btn-primary" : "btn-ghost"}`}
            >
              {busy === p.id ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
              فعال‌سازی
            </button>
          </div>
        ))}
      </div>

      <div className="card mt-5 overflow-hidden">
        <div className="border-b border-ink-100 px-5 py-3 font-bold text-ink-900">تاریخچهٔ اشتراک</div>
        {history.length === 0 ? (
          <p className="px-5 py-6 text-sm text-ink-400">هنوز اشتراکی فعال نکرده‌اید.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-right text-xs text-ink-500">
              <tr>
                <th className="px-5 py-2.5 font-medium">پلن</th>
                <th className="px-5 py-2.5 font-medium">مبلغ</th>
                <th className="px-5 py-2.5 font-medium">وضعیت</th>
                <th className="px-5 py-2.5 font-medium">تاریخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="px-5 py-3">{h.months} ماهه</td>
                  <td className="num px-5 py-3">{h.price.toLocaleString("fa-IR")}</td>
                  <td className="px-5 py-3">
                    <span className="chip bg-emerald-50 text-emerald-700">
                      {h.status === "free" ? "دمو" : "پرداخت‌شده"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-ink-500">
                    {new Date(h.created_at + "Z").toLocaleDateString("fa-IR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
