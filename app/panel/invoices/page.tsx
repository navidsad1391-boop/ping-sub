"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText, Loader2, Plus, Printer, Trash2, X } from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

type Line = { title: string; qty: number; price: number };
type Invoice = {
  id: number;
  number: string;
  customer: string | null;
  customer_phone: string | null;
  items: Line[];
  total: number;
  discount: number;
  payable: number;
  note: string | null;
  created_at: string;
};

const SERVICE_PRESETS = [
  "تایپ A4",
  "پرینت سیاه‌وسفید A4",
  "پرینت رنگی A4",
  "اسکن مدارک",
  "کپی کارت ملی",
  "لمینت A4",
  "صحافی فنر",
  "استفاده از سیستم (ساعت)",
  "ثبت‌نام اینترنتی",
  "چاپ عکس ۳×۴",
];

const money = (n: number) => n.toLocaleString("fa-IR");

export default function InvoicesPage() {
  const [items, setItems] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<Invoice | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [customer, setCustomer] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState("");
  const [discount, setDiscount] = useState(0);
  const [lines, setLines] = useState<Line[]>([{ title: "تایپ A4", qty: 1, price: 15000 }]);

  async function load() {
    const res = await fetch("/api/invoices");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const total = useMemo(() => lines.reduce((s, l) => s + l.qty * l.price, 0), [lines]);
  const payable = Math.max(0, total - discount);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, customerPhone, note, discount, items: lines }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "ثبت فاکتور انجام نشد");
    setOpen(false);
    setLines([{ title: "تایپ A4", qty: 1, price: 15000 }]);
    setCustomer(""); setCustomerPhone(""); setNote(""); setDiscount(0);
    load();
  }

  async function remove(id: number) {
    if (!confirm("این فاکتور حذف شود؟")) return;
    await fetch(`/api/invoices?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <PageHeader
        title="فاکتور A5"
        subtitle="خدمات و مبلغ را ثبت کنید، فاکتور را در سایز A5 چاپ کنید و آرشیو نگه دارید."
        actions={
          <button className="btn-primary" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={16} /> : <Plus size={16} />} {open ? "بستن" : "فاکتور جدید"}
          </button>
        }
      />

      {open && (
        <form onSubmit={submit} className="card no-print mb-5 space-y-4 p-5">
          {error && <Alert kind="error">{error}</Alert>}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">نام مشتری</label>
              <input className="input" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="مشتری" />
            </div>
            <div>
              <label className="label">شماره تماس مشتری</label>
              <input className="input" dir="ltr" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
            </div>
            <div>
              <label className="label">تخفیف (تومان)</label>
              <input
                className="input"
                inputMode="numeric"
                value={discount || ""}
                onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value.replace(/\D/g, "")) || 0))}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-right text-xs text-ink-500">
                  <th className="pb-2 font-medium">شرح خدمت</th>
                  <th className="w-24 pb-2 font-medium">تعداد</th>
                  <th className="w-36 pb-2 font-medium">مبلغ واحد</th>
                  <th className="w-32 pb-2 font-medium">جمع</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {lines.map((line, idx) => (
                  <tr key={idx}>
                    <td className="py-2 pl-2">
                      <input
                        className="input py-2"
                        list="service-presets"
                        value={line.title}
                        onChange={(e) => {
                          const next = [...lines];
                          next[idx] = { ...line, title: e.target.value };
                          setLines(next);
                        }}
                        required
                      />
                    </td>
                    <td className="px-1 py-2">
                      <input
                        className="input py-2 text-center"
                        inputMode="numeric"
                        value={line.qty}
                        onChange={(e) => {
                          const next = [...lines];
                          next[idx] = { ...line, qty: Math.max(1, parseInt(e.target.value.replace(/\D/g, "")) || 1) };
                          setLines(next);
                        }}
                      />
                    </td>
                    <td className="px-1 py-2">
                      <input
                        className="input py-2 text-center"
                        inputMode="numeric"
                        value={line.price}
                        onChange={(e) => {
                          const next = [...lines];
                          next[idx] = { ...line, price: Math.max(0, parseInt(e.target.value.replace(/\D/g, "")) || 0) };
                          setLines(next);
                        }}
                      />
                    </td>
                    <td className="num px-1 py-2 text-sm font-bold text-ink-700">{money(line.qty * line.price)}</td>
                    <td className="py-2">
                      <button
                        type="button"
                        onClick={() => setLines(lines.filter((_, i) => i !== idx))}
                        className="text-ink-300 hover:text-rose-600"
                        aria-label="حذف ردیف"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <datalist id="service-presets">
              {SERVICE_PRESETS.map((s) => <option key={s} value={s} />)}
            </datalist>
          </div>

          <button
            type="button"
            onClick={() => setLines([...lines, { title: "", qty: 1, price: 0 }])}
            className="btn-ghost text-xs"
          >
            <Plus size={14} /> افزودن ردیف
          </button>

          <div>
            <label className="label">توضیحات (اختیاری)</label>
            <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink-50 px-4 py-3">
            <div className="text-sm text-ink-500">
              جمع کل: <span className="num font-bold text-ink-800">{money(total)}</span> تومان
              {discount > 0 && (
                <span className="mr-3 text-rose-600">تخفیف: {money(discount)}</span>
              )}
            </div>
            <div className="text-base font-extrabold text-brand-700">
              قابل پرداخت: <span className="num">{money(payable)}</span> تومان
            </div>
          </div>

          <button className="btn-primary" disabled={busy || lines.length === 0}>
            {busy && <Loader2 size={16} className="animate-spin" />} ثبت فاکتور
          </button>
        </form>
      )}

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
      ) : items.length === 0 ? (
        <Empty
          title="هنوز فاکتوری صادر نشده"
          desc="با دکمهٔ «فاکتور جدید» خدمات مشتری را ثبت کنید و نسخهٔ A5 را چاپ کنید."
          action={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> فاکتور جدید</button>}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-right text-xs text-ink-500">
              <tr>
                <th className="px-4 py-3 font-medium">شماره</th>
                <th className="px-4 py-3 font-medium">مشتری</th>
                <th className="px-4 py-3 font-medium">اقلام</th>
                <th className="px-4 py-3 font-medium">مبلغ</th>
                <th className="px-4 py-3 font-medium">تاریخ</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {items.map((inv) => (
                <tr key={inv.id} className="hover:bg-ink-50/60">
                  <td className="num px-4 py-3 font-bold text-brand-700">{inv.number}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-ink-800">{inv.customer}</div>
                    <div className="num text-xs text-ink-400" dir="ltr">{inv.customer_phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-500">{inv.items.length} ردیف</td>
                  <td className="num px-4 py-3 font-bold">{money(inv.payable)}</td>
                  <td className="px-4 py-3 text-xs text-ink-500">
                    {new Date(inv.created_at + "Z").toLocaleDateString("fa-IR")}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setPreview(inv)} className="rounded-lg p-1.5 text-ink-500 hover:bg-brand-50 hover:text-brand-700" title="مشاهده و چاپ">
                        <Printer size={16} />
                      </button>
                      <button onClick={() => remove(inv.id)} className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600" title="حذف">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink-900/50 p-4">
          <div className="mx-auto max-w-2xl">
            <div className="no-print mb-3 flex justify-end gap-2">
              <button onClick={() => window.print()} className="btn-primary"><Printer size={16} /> چاپ A5</button>
              <button onClick={() => setPreview(null)} className="btn bg-white text-ink-700"><X size={16} /> بستن</button>
            </div>
            <div className="rounded-2xl bg-white p-8 text-ink-900 shadow-2xl">
              <div className="flex items-start justify-between border-b border-dashed border-ink-200 pb-4">
                <div>
                  <div className="text-lg font-extrabold text-brand-700">کافینو</div>
                  <div className="mt-0.5 text-xs text-ink-500">فاکتور خدمات کافی‌نت</div>
                </div>
                <div className="text-left text-xs">
                  <div className="num font-bold">{preview.number}</div>
                  <div className="mt-1 text-ink-500">
                    {new Date(preview.created_at + "Z").toLocaleDateString("fa-IR")}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-ink-500">مشتری: </span>{preview.customer}</div>
                <div><span className="text-ink-500">تلفن: </span><span className="num" dir="ltr">{preview.customer_phone}</span></div>
              </div>

              <table className="mt-4 w-full text-xs">
                <thead>
                  <tr className="border-b border-ink-200 text-right text-ink-500">
                    <th className="py-2 font-medium">شرح</th>
                    <th className="py-2 font-medium">تعداد</th>
                    <th className="py-2 font-medium">مبلغ</th>
                    <th className="py-2 font-medium">جمع</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.items.map((l, i) => (
                    <tr key={i} className="border-b border-ink-100">
                      <td className="py-2">{l.title}</td>
                      <td className="py-2">{l.qty}</td>
                      <td className="num py-2">{money(l.price)}</td>
                      <td className="num py-2">{money(l.qty * l.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-4 space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-ink-500">جمع کل</span><span className="num">{money(preview.total)}</span></div>
                {preview.discount > 0 && (
                  <div className="flex justify-between text-rose-600"><span>تخفیف</span><span className="num">{money(preview.discount)}</span></div>
                )}
                <div className="flex justify-between border-t border-ink-200 pt-2 text-sm font-extrabold">
                  <span>قابل پرداخت</span><span className="num">{money(preview.payable)} تومان</span>
                </div>
              </div>

              {preview.note && <p className="mt-4 rounded-lg bg-ink-50 p-2 text-xs text-ink-600">{preview.note}</p>}

              <div className="mt-8 flex items-end justify-between text-[10px] text-ink-400">
                <span>مهر و امضا</span>
                <span>با تشکر از انتخاب شما — کافینو</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
