"use client";

import { useEffect, useState } from "react";
import { BookMarked, Loader2, MapPin, Plus, Printer, Search } from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";
import { PROVINCES } from "@/lib/constants";

type Ratebook = {
  id: number;
  province: string;
  city: string | null;
  title: string;
  category: string | null;
  body: string | null;
};

export default function RatebooksPage() {
  const [items, setItems] = useState<Ratebook[]>([]);
  const [q, setQ] = useState("");
  const [province, setProvince] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", province: "تهران", city: "", category: "چاپ و تایپ", body: "" });
  const [selected, setSelected] = useState<Ratebook | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch(`/api/ratebooks?q=${encodeURIComponent(q)}&province=${encodeURIComponent(province)}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, province]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/ratebooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (!res.ok) return;
    setOpen(false);
    setForm({ ...form, title: "", body: "" });
    load();
  }

  const grouped = items.reduce<Record<string, Ratebook[]>>((acc, r) => {
    (acc[r.province] ||= []).push(r);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="نرخ‌نامه استان‌ها و شهرها"
        subtitle="مرجع نرخ‌نامهٔ خدمات کافی‌نت — جست‌وجو، مشاهده، چاپ و افزودن نرخ‌نامهٔ شهر خودتان."
        actions={
          <button className="btn-primary" onClick={() => setOpen((o) => !o)}>
            <Plus size={16} /> {open ? "بستن" : "افزودن نرخ‌نامه"}
          </button>
        }
      />

      {open && (
        <form onSubmit={submit} className="card mb-5 space-y-3 p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">عنوان</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label className="label">استان</label>
              <select className="input" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
                {PROVINCES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">شهر</label>
              <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">متن نرخ‌نامه (هر خط یک خدمت)</label>
            <textarea
              className="input min-h-32"
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder={"تایپ A4: ۱۵٬۰۰۰ تومان\nپرینت سیاه‌وسفید: ۳٬۰۰۰ تومان"}
            />
          </div>
          <button className="btn-primary" disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} ذخیره نرخ‌نامه
          </button>
        </form>
      )}

      <div className="card mb-5 flex flex-col gap-3 p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input className="input pr-9" placeholder="جست‌وجو در نرخ‌نامه‌ها…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input sm:w-56" value={province} onChange={(e) => setProvince(e.target.value)}>
          <option value="">همهٔ استان‌ها</option>
          {PROVINCES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
      ) : items.length === 0 ? (
        <Empty title="نرخ‌نامه‌ای پیدا نشد" desc="می‌توانید نرخ‌نامهٔ شهر خودتان را اضافه کنید تا بقیه هم استفاده کنند." />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([prov, rows]) => (
            <section key={prov}>
              <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-600">
                <MapPin size={15} /> {prov}
                <span className="chip bg-ink-100 text-ink-500">{rows.length}</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className="card card-hover p-4 text-right"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-600">
                        <BookMarked size={16} />
                      </span>
                      <span className="chip bg-ink-100 text-ink-500">{r.category}</span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-ink-900">{r.title}</h3>
                    <p className="mt-1 text-xs text-ink-400">{r.city || r.province}</p>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink-900/50 p-4">
          <div className="mx-auto max-w-xl">
            <div className="no-print mb-3 flex justify-end gap-2">
              <button onClick={() => window.print()} className="btn-primary"><Printer size={16} /> چاپ</button>
              <button onClick={() => setSelected(null)} className="btn bg-white text-ink-700">بستن</button>
            </div>
            <div className="rounded-2xl bg-white p-7 shadow-2xl">
              <div className="border-b border-dashed border-ink-200 pb-3 text-center">
                <h2 className="text-lg font-extrabold text-brand-700">{selected.title}</h2>
                <p className="mt-1 text-xs text-ink-500">{selected.province} — {selected.city || "همهٔ شهرها"}</p>
              </div>
              <table className="mt-4 w-full text-sm">
                <tbody>
                  {(selected.body || "").split("\n").filter(Boolean).map((line, i) => {
                    const [name, ...rest] = line.split(":");
                    return (
                      <tr key={i} className="border-b border-ink-100">
                        <td className="py-2 text-ink-700">{name}</td>
                        <td className="num py-2 text-left font-bold text-ink-900">{rest.join(":").trim()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-5 text-center text-[10px] text-ink-400">کافینو — نرخ‌نامهٔ مرجع کافی‌نت‌داران</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
