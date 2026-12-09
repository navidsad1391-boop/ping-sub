"use client";

import { useEffect, useState } from "react";
import { Loader2, Newspaper } from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";

type News = { id: number; title: string; body: string; tag: string | null; created_at: string };

export default function NewsPage() {
  const [items, setItems] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/news")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="اخبار و آموزش‌ها"
        subtitle="اطلاعیه‌ها، تغییرات مهم سامانه‌ها و آموزش‌های کاربردی برای کار روزانه."
      />

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
      ) : items.length === 0 ? (
        <Empty title="خبری منتشر نشده است" />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <article key={n.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-bold text-ink-900">
                  <Newspaper size={17} className="text-brand-600" /> {n.title}
                </h2>
                <div className="flex items-center gap-2">
                  {n.tag && <span className="chip bg-brand-50 text-brand-700">{n.tag}</span>}
                  <span className="text-xs text-ink-400">
                    {new Date(n.created_at + "Z").toLocaleDateString("fa-IR")}
                  </span>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-600">{n.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
