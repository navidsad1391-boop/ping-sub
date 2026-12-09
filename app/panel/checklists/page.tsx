"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ClipboardList,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";

type Item = { id: number; title: string; note: string | null; done: number };
type List = { id: number; title: string; items: Item[] };

const TEMPLATES: { title: string; items: string[] }[] = [
  {
    title: "باز کردن کافی‌نت (صبح)",
    items: [
      "روشن کردن سیستم‌ها و تست اینترنت",
      "بررسی شارژ پرینتر و کاغذ",
      "پاک‌سازی فایل‌های موقت دیروز",
      "چک کردن موجودی دستگاه‌ها",
    ],
  },
  {
    title: "بستن کافی‌نت (شب)",
    items: ["خاموش کردن سیستم‌ها", "شمارش صندوق", "بک‌آپ فاکتورها", "قفل کردن در و ویترین"],
  },
  {
    title: "خدمات مشتری — ثبت‌نام کنکور",
    items: [
      "دریافت کارت ملی و شناسنامه",
      "عکس ۳×۴ اسکن شد",
      "پرداخت اینترنتی انجام شد",
      "پرینت تأییدیه تحویل مشتری شد",
    ],
  },
];

export default function ChecklistsPage() {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [newItems, setNewItems] = useState<Record<number, string>>({});

  async function load() {
    const res = await fetch("/api/checklists");
    const data = await res.json();
    setLists(data.items ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function createWith(t: { title: string; items: string[] }) {
    await fetch("/api/checklists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: t.title, itemTitles: t.items }),
    });
    load();
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) return;
    await fetch("/api/checklists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setTitle("");
    load();
  }

  async function toggle(id: number, done: boolean) {
    setLists((prev) =>
      prev.map((l) => ({
        ...l,
        items: l.items.map((i) => (i.id === id ? { ...i, done: done ? 1 : 0 } : i)),
      })),
    );
    await fetch("/api/checklists/items", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, done }),
    });
  }

  async function addItem(listId: number) {
    const text = (newItems[listId] || "").trim();
    if (!text) return;
    await fetch("/api/checklists/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checklistId: listId, title: text }),
    });
    setNewItems({ ...newItems, [listId]: "" });
    load();
  }

  async function removeItem(id: number) {
    await fetch(`/api/checklists/items?id=${id}`, { method: "DELETE" });
    load();
  }

  async function removeList(id: number) {
    if (!confirm("کل چک‌لیست حذف شود؟")) return;
    await fetch(`/api/checklists?id=${id}`, { method: "DELETE" });
    load();
  }

  async function reset(list: List) {
    for (const item of list.items.filter((i) => i.done)) {
      await fetch("/api/checklists/items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, done: false }),
      });
    }
    load();
  }

  return (
    <div>
      <PageHeader
        title="چک‌لیست حرفه‌ای"
        subtitle="کارهای چندمرحله‌ای را منظم‌تر پیش ببرید و چیزی از قلم نیفتد."
        actions={
          <form onSubmit={create} className="flex gap-2">
            <input
              className="input w-52"
              placeholder="نام چک‌لیست جدید"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button className="btn-primary"><Plus size={16} /> ساخت</button>
          </form>
        }
      />

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {TEMPLATES.map((t) => (
          <button
            key={t.title}
            onClick={() => createWith(t)}
            className="chip shrink-0 border border-dashed border-brand-200 bg-brand-50/60 px-3 py-2 text-brand-700 hover:bg-brand-50"
          >
            <Plus size={13} /> {t.title}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
      ) : lists.length === 0 ? (
        <Empty
          title="هنوز چک‌لیستی نساخته‌اید"
          desc="از قالب‌های آمادهٔ بالا یکی را انتخاب کنید یا چک‌لیست دلخواه خودتان را بسازید."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {lists.map((list) => {
            const done = list.items.filter((i) => i.done).length;
            const pct = list.items.length ? Math.round((done / list.items.length) * 100) : 0;
            return (
              <div key={list.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                      <ClipboardList size={17} />
                    </span>
                    <div>
                      <h3 className="font-bold text-ink-900">{list.title}</h3>
                      <p className="text-xs text-ink-400">{done} از {list.items.length} انجام شده</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => reset(list)} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700" title="شروع دوباره">
                      <RotateCcw size={15} />
                    </button>
                    <button onClick={() => removeList(list.id)} className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600" title="حذف">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                </div>

                <ul className="mt-4 space-y-1.5">
                  {list.items.map((item) => (
                    <li key={item.id} className="group flex items-center gap-2 rounded-lg px-1 py-1.5 hover:bg-ink-50">
                      <button
                        onClick={() => toggle(item.id, !item.done)}
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
                          item.done
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-ink-300 bg-white text-transparent hover:border-emerald-400"
                        }`}
                        aria-label="تغییر وضعیت"
                      >
                        <Check size={13} />
                      </button>
                      <span className={`flex-1 text-sm ${item.done ? "text-ink-400 line-through" : "text-ink-700"}`}>
                        {item.title}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-ink-300 opacity-0 transition group-hover:opacity-100 hover:text-rose-600"
                        aria-label="حذف مورد"
                      >
                        <Trash2 size={13} />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex gap-2">
                  <input
                    className="input py-2 text-sm"
                    placeholder="افزودن مورد جدید…"
                    value={newItems[list.id] || ""}
                    onChange={(e) => setNewItems({ ...newItems, [list.id]: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addItem(list.id);
                      }
                    }}
                  />
                  <button onClick={() => addItem(list.id)} className="btn-soft shrink-0 px-3">
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
