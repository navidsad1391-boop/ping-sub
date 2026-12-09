"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { SYSTEM_CATEGORIES } from "@/lib/constants";

type Sys = {
  id: number;
  user_id: number | null;
  title: string;
  url: string;
  category: string;
  description: string | null;
  tags: string | null;
  is_builtin: number;
};

export default function SystemsPage() {
  const [items, setItems] = useState<Sys[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", url: "", category: "سایر خدمات", description: "", tags: "" });
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/systems?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat]);

  const categories = useMemo(() => {
    const set = new Set<string>([...SYSTEM_CATEGORIES]);
    items.forEach((i) => set.add(i.category));
    return [...set];
  }, [items]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/systems", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "ثبت نشد");
    setShowForm(false);
    setForm({ title: "", url: "", category: "سایر خدمات", description: "", tags: "" });
    load();
  }

  async function remove(id: number) {
    if (!confirm("این لینک حذف شود؟")) return;
    await fetch(`/api/systems/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <PageHeader
        title="سامانه‌ها و لینک‌ها"
        subtitle="دسترسی سریع و دسته‌بندی‌شده به سامانه‌های پرکاربرد + لینک‌های اختصاصی خودتان."
        actions={
          <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? "بستن" : "افزودن لینک"}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={submit} className="card mb-5 space-y-3 p-5">
          {error && <Alert kind="error">{error}</Alert>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">عنوان</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label className="label">آدرس</label>
              <input className="input" dir="ltr" placeholder="https://" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
            </div>
            <div>
              <label className="label">دسته‌بندی</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {SYSTEM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">برچسب‌ها (با کاما)</label>
              <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">توضیح کوتاه</label>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <button className="btn-primary" disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} ذخیره
          </button>
        </form>
      )}

      <div className="card mb-5 flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            className="input pr-9"
            placeholder="جست‌وجوی سریع بین سامانه‌ها…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select className="input sm:w-56" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">همهٔ دسته‌ها</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <Empty title="سامانه‌ای پیدا نشد" desc="عبارت جست‌وجو را تغییر دهید یا یک لینک جدید اضافه کنید." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => (
            <div key={s.id} className="card card-hover group flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="chip bg-brand-50 text-brand-700">{s.category}</span>
                {s.is_builtin ? (
                  <span className="chip bg-ink-100 text-ink-500">کاتالوگ</span>
                ) : (
                  <button onClick={() => remove(s.id)} className="text-ink-300 hover:text-rose-600" aria-label="حذف">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <h3 className="mt-3 font-bold text-ink-900">{s.title}</h3>
              {s.description && <p className="mt-1.5 flex-1 text-sm leading-6 text-ink-500">{s.description}</p>}
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-soft mt-4 justify-center"
              >
                باز کردن <ExternalLink size={14} />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
