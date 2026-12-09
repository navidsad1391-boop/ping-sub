"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Link2, Loader2, Plus, Trash2 } from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

type LinkRow = {
  id: number;
  title: string;
  url: string;
  category: string | null;
  note: string | null;
  created_at: string;
};

export default function LinksPage() {
  const [items, setItems] = useState<LinkRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", url: "", category: "کاری", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/links");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "ذخیره نشد");
    setForm({ title: "", url: "", category: form.category, note: "" });
    load();
  }

  async function remove(id: number) {
    if (!confirm("این لینک حذف شود؟")) return;
    await fetch(`/api/links?id=${id}`, { method: "DELETE" });
    load();
  }

  const groups = items.reduce<Record<string, LinkRow[]>>((acc, l) => {
    const key = l.category || "عمومی";
    (acc[key] ||= []).push(l);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="لینک‌دونی من"
        subtitle="لینک‌های شخصی و کاری خودت، همیشه جلوی دستت — جدا از کاتالوگ سامانه‌ها."
      />

      <form onSubmit={submit} className="card mb-5 grid gap-3 p-4 md:grid-cols-[1fr_1.2fr_auto_auto] md:items-end">
        {error && <div className="md:col-span-4"><Alert kind="error">{error}</Alert></div>}
        <div>
          <label className="label">عنوان</label>
          <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div>
          <label className="label">آدرس</label>
          <input className="input" dir="ltr" placeholder="example.com" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
        </div>
        <div>
          <label className="label">دسته</label>
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["کاری", "شخصی", "مشتری", "پرداخت", "عمومی"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} افزودن
        </button>
      </form>

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
      ) : items.length === 0 ? (
        <Empty
          title="هنوز لینکی ذخیره نکرده‌اید"
          desc="لینک‌های پرتکرار روزانه (پنل پیامک، بانک، حساب کاربری سامانه‌ها) را اینجا ذخیره کنید تا همیشه در دسترس باشند."
        />
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([category, rows]) => (
            <section key={category}>
              <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-600">
                <Link2 size={15} /> {category}
                <span className="chip bg-ink-100 text-ink-500">{rows.length}</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((l) => (
                  <div key={l.id} className="card card-hover p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-ink-900">{l.title}</h3>
                      <button onClick={() => remove(l.id)} className="text-ink-300 hover:text-rose-600" aria-label="حذف">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    {l.note && <p className="mt-1 text-xs text-ink-500">{l.note}</p>}
                    <p className="mt-2 truncate text-xs text-ink-400" dir="ltr">{l.url}</p>
                    <a href={l.url} target="_blank" rel="noreferrer noopener" className="btn-soft mt-3 w-full justify-center">
                      باز کردن <ExternalLink size={14} />
                    </a>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
