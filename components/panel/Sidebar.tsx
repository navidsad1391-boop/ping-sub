"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookMarked,
  ClipboardList,
  CloudDownload,
  CreditCard,
  FileText,
  FolderUp,
  Landmark,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Search,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export const NAV = [
  { href: "/panel", label: "داشبورد", icon: LayoutDashboard },
  { href: "/panel/systems", label: "سامانه‌ها", icon: Search },
  { href: "/panel/links", label: "لینک‌دونی من", icon: Link2 },
  { href: "/panel/checklists", label: "چک‌لیست", icon: ClipboardList },
  { href: "/panel/invoices", label: "فاکتور A5", icon: FileText },
  { href: "/panel/files", label: "فایل‌رسان", icon: FolderUp },
  { href: "/panel/ratebooks", label: "نرخ‌نامه استان‌ها", icon: BookMarked },
  { href: "/panel/banking", label: "خدمات بانکی", icon: Landmark },
  { href: "/panel/tools", label: "جعبه‌ابزار", icon: Wrench },
  { href: "/panel/news", label: "اخبار و آموزش", icon: Newspaper },
  { href: "/panel/tickets", label: "تیکت پشتیبانی", icon: MessageSquare },
  { href: "/panel/backup", label: "بک‌آپ", icon: CloudDownload },
  { href: "/panel/subscription", label: "اشتراک", icon: CreditCard },
  { href: "/panel/profile", label: "حساب کاربری", icon: UserRound },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active =
          item.href === "/panel"
            ? pathname === "/panel"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              active
                ? "bg-brand-600 font-semibold text-white shadow-sm shadow-brand-600/30"
                : "text-ink-600 hover:bg-ink-100/70 hover:text-ink-900"
            }`}
          >
            <item.icon size={17} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  user,
}: {
  user: { name: string; cafe: string; phone: string; badge: string };
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      {/* mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
        <Logo size={32} />
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg border border-ink-200 p-2 text-ink-600"
          aria-label="منو"
        >
          <Menu size={18} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-72 overflow-y-auto bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <Logo size={32} />
              <button onClick={() => setOpen(false)} aria-label="بستن">
                <X size={20} className="text-ink-500" />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <button onClick={logout} className="btn-ghost mt-4 w-full justify-center">
              <LogOut size={16} /> خروج
            </button>
          </aside>
        </div>
      )}

      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-l border-ink-200 bg-white p-4 lg:flex">
        <div className="px-1 pb-5">
          <Logo />
        </div>

        <div className="mb-4 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-500 p-3.5 text-white">
          <div className="text-xs opacity-80">{user.cafe}</div>
          <div className="mt-0.5 text-sm font-bold">{user.name}</div>
          <span className="mt-2 inline-block rounded-full bg-white/20 px-2 py-0.5 text-[11px]">
            {user.badge}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <NavList />
        </div>

        <button onClick={logout} className="btn-ghost mt-3 w-full justify-center">
          <LogOut size={16} /> خروج از حساب
        </button>
      </aside>
    </>
  );
}
