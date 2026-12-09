import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BookMarked,
  ClipboardList,
  CloudDownload,
  FileText,
  FolderUp,
  Landmark,
  Link2,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { accessStatus, currentUser } from "@/lib/auth";
import { all, get } from "@/lib/db";

export const dynamic = "force-dynamic";

const shortcuts = [
  { href: "/panel/systems", label: "سامانه‌ها", icon: Search, cls: "bg-brand-50 text-brand-700" },
  { href: "/panel/checklists", label: "چک‌لیست", icon: ClipboardList, cls: "bg-emerald-50 text-emerald-700" },
  { href: "/panel/invoices", label: "فاکتور A5", icon: FileText, cls: "bg-amber-50 text-amber-700" },
  { href: "/panel/files", label: "فایل‌رسان", icon: FolderUp, cls: "bg-sky-50 text-sky-700" },
  { href: "/panel/links", label: "لینک‌دونی", icon: Link2, cls: "bg-violet-50 text-violet-700" },
  { href: "/panel/ratebooks", label: "نرخ‌نامه", icon: BookMarked, cls: "bg-rose-50 text-rose-700" },
  { href: "/panel/banking", label: "خدمات بانکی", icon: Landmark, cls: "bg-cyan-50 text-cyan-700" },
  { href: "/panel/tools", label: "جعبه‌ابزار", icon: Wrench, cls: "bg-orange-50 text-orange-700" },
  { href: "/panel/backup", label: "بک‌آپ", icon: CloudDownload, cls: "bg-ink-100 text-ink-700" },
];

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const access = accessStatus(user);

  const stats = {
    systems:
      get<{ c: number }>("SELECT COUNT(*) AS c FROM systems WHERE user_id IS NULL OR user_id = ?", user.id)
        ?.c ?? 0,
    invoices: get<{ c: number }>("SELECT COUNT(*) AS c FROM invoices WHERE user_id = ?", user.id)?.c ?? 0,
    files: get<{ c: number }>("SELECT COUNT(*) AS c FROM files WHERE user_id = ?", user.id)?.c ?? 0,
    links: get<{ c: number }>("SELECT COUNT(*) AS c FROM my_links WHERE user_id = ?", user.id)?.c ?? 0,
  };

  const openTasks =
    all<{ id: number; title: string; checklist: string }>(
      `SELECT i.id, i.title, c.title AS checklist
         FROM checklist_items i JOIN checklists c ON c.id = i.checklist_id
        WHERE c.user_id = ? AND i.done = 0
        ORDER BY i.sort_order ASC LIMIT 6`,
      user.id,
    ) ?? [];

  const invoices = all<{ id: number; number: string; customer: string; payable: number; created_at: string }>(
    "SELECT id, number, customer, payable, created_at FROM invoices WHERE user_id = ? ORDER BY id DESC LIMIT 5",
    user.id,
  );

  const news = all<{ id: number; title: string; created_at: string }>(
    "SELECT id, title, created_at FROM news WHERE published = 1 ORDER BY id DESC LIMIT 3",
  );

  return (
    <div>
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-l from-brand-700 to-brand-500 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm text-white/80">خوش آمدید</div>
            <h1 className="mt-1 text-2xl font-extrabold">{user.full_name || "کاربر کافینو"}</h1>
            <p className="mt-2 text-sm text-white/80">
              {user.cafe_name} — {user.city}، {user.province}
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 text-sm backdrop-blur">
            <div className="flex items-center gap-2">
              <Sparkles size={15} />
              {access.kind === "paid"
                ? "اشتراک فعال"
                : access.kind === "trial"
                  ? "دورهٔ آزمایشی"
                  : "اشتراک منقضی"}
            </div>
            <div className="mt-1 text-xl font-extrabold">
              {access.ok ? `${access.daysLeft} روز` : "—"}
              <span className="mr-1 text-xs font-normal opacity-80">باقی‌مانده</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["سامانه‌های در دسترس", stats.systems],
          ["فاکتورهای صادرشده", stats.invoices],
          ["فایل‌های فایل‌رسان", stats.files],
          ["لینک‌های شخصی", stats.links],
        ].map(([label, value]) => (
          <div key={String(label)} className="card p-4">
            <div className="text-xs text-ink-500">{label}</div>
            <div className="num mt-1 text-2xl font-extrabold text-ink-900">
              {Number(value).toLocaleString("fa-IR")}
            </div>
          </div>
        ))}
      </div>

      <section className="mb-6">
        <h2 className="mb-3 text-sm font-bold text-ink-600">دسترسی سریع</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
          {shortcuts.map((s) => (
            <Link key={s.href} href={s.href} className="card card-hover flex flex-col items-center gap-2 p-3">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.cls}`}>
                <s.icon size={18} />
              </span>
              <span className="text-center text-[11px] font-medium text-ink-700">{s.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-ink-900">فاکتورهای اخیر</h2>
            <Link href="/panel/invoices" className="flex items-center gap-1 text-xs font-semibold text-brand-700">
              همه <ArrowLeft size={13} />
            </Link>
          </div>
          {invoices.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-400">هنوز فاکتوری صادر نشده است.</p>
          ) : (
            <div className="divide-y divide-ink-100">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <span className="num font-bold text-brand-700">{inv.number}</span>
                    <span className="mr-2 text-ink-600">{inv.customer}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="num font-bold text-ink-900">{inv.payable.toLocaleString("fa-IR")}</span>
                    <span className="text-xs text-ink-400">
                      {new Date(inv.created_at + "Z").toLocaleDateString("fa-IR")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-ink-900">کارهای باقی‌مانده</h2>
            <Link href="/panel/checklists" className="flex items-center gap-1 text-xs font-semibold text-brand-700">
              چک‌لیست <ArrowLeft size={13} />
            </Link>
          </div>
          {openTasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-400">همهٔ کارها انجام شده 🎉</p>
          ) : (
            <ul className="space-y-2">
              {openTasks.map((t) => (
                <li key={t.id} className="flex items-start gap-2 rounded-lg bg-ink-50 px-3 py-2 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                  <span>
                    <span className="block text-ink-800">{t.title}</span>
                    <span className="text-[11px] text-ink-400">{t.checklist}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-ink-900">اخبار و آموزش‌ها</h2>
          <Link href="/panel/news" className="flex items-center gap-1 text-xs font-semibold text-brand-700">
            همه <ArrowLeft size={13} />
          </Link>
        </div>
        <ul className="grid gap-2 md:grid-cols-3">
          {news.map((n) => (
            <li key={n.id} className="rounded-xl border border-ink-100 px-3.5 py-3 text-sm text-ink-700">
              {n.title}
              <div className="mt-1 text-[11px] text-ink-400">
                {new Date(n.created_at + "Z").toLocaleDateString("fa-IR")}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
