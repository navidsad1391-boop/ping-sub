import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Logo } from "./Logo";
import { SITE } from "@/lib/constants";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ink-50">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center justify-between">
              <Logo />
              <Link href="/" className="flex items-center gap-1 text-sm text-ink-500 hover:text-brand-700">
                صفحهٔ اصلی <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card p-6 sm:p-8">
              <h1 className="text-2xl font-extrabold text-ink-900">{title}</h1>
              {subtitle && <p className="mt-2 text-sm leading-6 text-ink-500">{subtitle}</p>}
              <div className="mt-6">{children}</div>
            </div>
            {footer && <div className="mt-5 text-center text-sm text-ink-500">{footer}</div>}
            <p className="mt-6 text-center text-xs text-ink-400">
              راهنمایی: <a className="hover:text-brand-700" href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a> — {SITE.supportHours}
            </p>
          </div>
        </div>

        <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 lg:block">
          <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gold-400/20 blur-3xl" />
          <div className="relative flex h-full flex-col justify-center px-12 text-white">
            <h2 className="text-3xl font-extrabold leading-relaxed">
              میزکار کافی‌نت شما،
              <br /> همیشه مرتب و آماده
            </h2>
            <ul className="mt-8 space-y-4 text-white/90">
              {[
                "سامانه‌ها و لینک‌های پرتکرار، یک‌جا",
                "چک‌لیست و فاکتور A5 با آرشیو",
                "فایل‌رسان بین مدیر و پرسنل",
                "نرخ‌نامه، خدمات بانکی و ابزارها",
                "بک‌آپ کامل روی کامپیوتر خودتان",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20">
                    <Check size={14} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-4 text-sm leading-7">
              ۷ روز اول رایگان است، بدون کارت بانکی. بعد از آن اگر ارزشش را داشت، پلن بگیرید.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
