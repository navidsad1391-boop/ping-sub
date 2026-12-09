import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ClipboardList,
  CloudDownload,
  FileText,
  FolderUp,
  Landmark,
  Link2,
  Map,
  MessageSquare,
  Newspaper,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { PLANS, SITE } from "@/lib/constants";

const features = [
  {
    icon: Search,
    title: "سامانه‌ها و لینک‌ها",
    desc: "ده‌ها سامانهٔ دولتی، بانکی، آموزشی و اداری، دسته‌بندی‌شده با جست‌وجوی فوری.",
    href: "/panel/systems",
  },
  {
    icon: ClipboardList,
    title: "چک‌لیست حرفه‌ای",
    desc: "چک‌لیست دلخواه بسازید، ذخیره کنید و کارهای روزانه را از دست ندهید.",
    href: "/panel/checklists",
  },
  {
    icon: FileText,
    title: "فاکتور A5",
    desc: "خدمات و مبلغ را ثبت کنید، فاکتور A5 چاپ کنید و آرشیو نگه دارید.",
    href: "/panel/invoices",
  },
  {
    icon: FolderUp,
    title: "فایل‌رسان داخلی",
    desc: "ارسال فایل بین مدیر و پرسنل، دریافت و ارسال‌ها و فایل‌های آمادهٔ چاپ.",
    href: "/panel/files",
  },
  {
    icon: Link2,
    title: "لینک‌دونی من",
    desc: "لینک‌های شخصی و کاری خودتان، همیشه یک کلیک جلوی دستتان.",
    href: "/panel/links",
  },
  {
    icon: Map,
    title: "نرخ‌نامه استان‌ها",
    desc: "نرخ‌نامهٔ شهرها را جست‌وجو، مشاهده و همان‌جا ذخیره یا چاپ کنید.",
    href: "/panel/ratebooks",
  },
  {
    icon: Landmark,
    title: "خدمات بانکی",
    desc: "کارت به شبا، استعلام کارت، اعتبارسنجی کد ملی و شبا.",
    href: "/panel/banking",
  },
  {
    icon: Wrench,
    title: "جعبه‌ابزار حرفه‌ای",
    desc: "تاریخ‌یار، QR، محاسبهٔ حقوق، دیه، وام و اقساط و ابزارهای اداری.",
    href: "/panel/tools",
  },
];

const stats = [
  { value: "۲۶+", label: "سامانه و لینک آماده" },
  { value: "۹", label: "ابزار و سرویس در پنل" },
  { value: "۷ روز", label: "استفادهٔ رایگان" },
  { value: "۱۰۰٪", label: "بک‌آپ روی کامپیوتر شما" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* nav */}
      <header className="sticky top-0 z-40 border-b border-ink-200/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-ink-600 md:flex">
            <a href="#features" className="hover:text-brand-700">امکانات</a>
            <a href="#tools" className="hover:text-brand-700">ابزارها</a>
            <a href="#pricing" className="hover:text-brand-700">پلن‌ها</a>
            <a href="#faq" className="hover:text-brand-700">سؤالات متداول</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost">ورود</Link>
            <Link href="/signup" className="btn-primary">
              شروع رایگان
              <ArrowLeft size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-brand-200/60 blur-3xl" />
        <div className="pointer-events-none absolute -top-20 right-0 h-80 w-80 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="chip bg-brand-50 text-brand-700">
              <Sparkles size={14} /> ساخته‌شده برای کار روزانهٔ کافی‌نت‌دارها
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.25] text-ink-900 md:text-5xl">
              همهٔ کارهای کافی‌نت،
              <span className="bg-gradient-to-l from-brand-600 to-brand-400 bg-clip-text text-transparent">
                {" "}جلوی دستت؛ یک‌جا.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-ink-600">
              سامانه‌ها، چک‌لیست، فاکتور A5، فایل‌رسان، نرخ‌نامه، خدمات بانکی و ابزارهای حرفه‌ای
              در یک پنل مرتب. بدون لینک‌های پراکنده و تب‌های شلوغ.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="btn-primary px-6 py-3 text-base">
                شروع ۷ روز رایگان
                <ArrowLeft size={18} />
              </Link>
              <Link href="/login" className="btn-ghost px-6 py-3 text-base">
                قبلاً ثبت‌نام کردی؟ ورود
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
              <span className="inline-flex items-center gap-1"><Check size={15} className="text-emerald-600" /> بدون کارت بانکی</span>
              <span className="inline-flex items-center gap-1"><Check size={15} className="text-emerald-600" /> فعال‌سازی فوری</span>
              <span className="inline-flex items-center gap-1"><Check size={15} className="text-emerald-600" /> موبایل و کامپیوتر</span>
            </div>
          </div>

          {/* mock panel */}
          <div className="relative">
            <div className="card overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50/60 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs text-ink-400">پنل کافینو</span>
              </div>
              <div className="grid grid-cols-3 gap-2 p-4">
                {[
                  ["سامانه‌ها", "۲۶ لینک", "bg-brand-50 text-brand-700"],
                  ["چک‌لیست", "۴ مورد", "bg-emerald-50 text-emerald-700"],
                  ["فاکتور A5", "۱۲ فاکتور", "bg-amber-50 text-amber-700"],
                  ["فایل‌رسان", "۵ فایل", "bg-sky-50 text-sky-700"],
                  ["نرخ‌نامه", "۶ استان", "bg-violet-50 text-violet-700"],
                  ["بانکی", "۳ سرویس", "bg-rose-50 text-rose-700"],
                ].map(([t, s, cls]) => (
                  <div key={t} className={`rounded-xl px-3 py-3 ${cls}`}>
                    <div className="text-xs font-bold">{t}</div>
                    <div className="mt-1 text-[11px] opacity-80">{s}</div>
                  </div>
                ))}
                <div className="col-span-3 rounded-xl bg-ink-900 px-4 py-3 text-white">
                  <div className="text-xs opacity-70">فاکتور امروز</div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-bold">A5-۱۰۰۱ · مشتری نمونه</span>
                    <span className="num text-sm text-gold-400">۶۰٬۰۰۰ تومان</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="card absolute -bottom-6 -right-4 hidden items-center gap-2 px-4 py-3 md:flex">
              <ShieldCheck size={18} className="text-emerald-600" />
              <span className="text-xs font-medium text-ink-700">بک‌آپ کامل روی کامپیوتر خودتان</span>
            </div>
          </div>
        </div>
      </section>

      {/* stats */}
      <section className="border-y border-ink-200/60 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-extrabold text-brand-700">{s.value}</div>
              <div className="mt-1 text-xs text-ink-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-ink-900">یک میزکار کامل برای کافی‌نت</h2>
          <p className="mx-auto mt-3 max-w-2xl text-ink-600">
            ابزارهای پرتکرار را از حالت پراکنده خارج کرده‌ایم؛ همه در یک تجربهٔ یکپارچه کنار هم.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Link key={f.title} href={f.href} className="card card-hover p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <f.icon size={20} />
              </span>
              <h3 className="mt-4 font-bold text-ink-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* tools showcase */}
      <section id="tools" className="bg-ink-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <span className="chip bg-white/10 text-white/80">جعبه‌ابزار حرفه‌ای</span>
              <h2 className="mt-4 text-3xl font-extrabold leading-relaxed">
                از آماده‌سازی فایل تا محاسبات اداری،
                <br />
                بدون نصب نرم‌افزار اضافی
              </h2>
              <p className="mt-4 max-w-lg leading-8 text-white/70">
                تاریخ‌یار شمسی/میلادی، QR کدساز، محاسبهٔ حقوق و دستمزد، دیه، وام و اقساط، ارزش
                افزوده و تبدیل واحد — همه داخل پنل و روی همان حساب کاربری.
              </p>
              <Link href="/panel/tools" className="btn-primary mt-6 bg-white text-ink-900 hover:bg-white/90">
                مشاهدهٔ ابزارها <ArrowLeft size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["تاریخ‌یار", "شمسی ⟷ میلادی"],
                ["QR کدساز", "دانلود تصویر"],
                ["محاسبهٔ حقوق", "مزایا و کسورات"],
                ["وام و اقساط", "نرخ و مدت"],
                ["دیه", "نسبت‌های قانونی"],
                ["ارزش افزوده", "محاسبهٔ مالیات"],
              ].map(([t, s]) => (
                <div key={t} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                  <div className="text-sm font-bold">{t}</div>
                  <div className="mt-1 text-xs text-white/60">{s}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-ink-900">پلن‌های اشتراک</h2>
          <p className="mt-3 text-ink-600">
            اول ۷ روز رایگان امتحان کن، بعد پلن مناسب کارت را انتخاب کن.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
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
                <span className="num text-3xl font-extrabold text-brand-700">
                  {p.price.toLocaleString("fa-IR")}
                </span>
                <span className="pb-1 text-sm text-ink-500">تومان / {p.months} ماه</span>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-ink-600">
                {[
                  "دسترسی کامل به سامانه‌ها و لینک‌ها",
                  "چک‌لیست، فاکتور A5 و آرشیو",
                  "فایل‌رسان داخلی",
                  "نرخ‌نامه، خدمات بانکی و ابزارها",
                  "تیکت پشتیبانی",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check size={15} className="text-emerald-600" /> {t}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`mt-6 w-full ${p.popular ? "btn-primary" : "btn-ghost"}`}
              >
                شروع با این پلن
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* faq */}
      <section id="faq" className="border-t border-ink-200/60 bg-white py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-center text-3xl font-extrabold text-ink-900">سؤالات متداول</h2>
          <div className="mt-8 space-y-3">
            {[
              [
                "استفاده از کافینو رایگان است؟",
                "ثبت‌نام و ۷ روز اول کاملاً رایگان است و کارت بانکی لازم نیست. بعد از آن می‌توانید پلن ماهانه، سه‌ماهه یا شش‌ماهه فعال کنید.",
              ],
              [
                "اطلاعات من کجا ذخیره می‌شود؟",
                "داده‌ها روی همان سروری که برنامه را اجرا می‌کنید در یک پایگاه‌دادهٔ SQLite ذخیره می‌شوند و از بخش بک‌آپ می‌توانید خروجی کامل JSON بگیرید.",
              ],
              [
                "آیا می‌توانم از موبایل استفاده کنم؟",
                "بله، کل پنل واکنش‌گراست و روی موبایل، تبلت و کامپیوتر یک‌شکل کار می‌کند.",
              ],
              [
                "فاکتور A5 چطور چاپ می‌شود؟",
                "از بخش فاکتورها، بعد از ثبت خدمات دکمهٔ چاپ را بزنید؛ خروجی مستقیماً در اندازهٔ A5 تنظیم شده است.",
              ],
            ].map(([q, a]) => (
              <details key={q} className="card group p-4">
                <summary className="cursor-pointer list-none font-bold text-ink-900 marker:hidden">
                  <span className="flex items-center justify-between gap-3">
                    {q}
                    <span className="text-brand-600 transition group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-ink-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-brand-700 to-brand-500 px-6 py-12 text-center text-white">
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="text-3xl font-extrabold">امروز شروع کن، فردا سریع‌تر کار کن</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">
            ثبت‌نام با شماره موبایل و کد تأیید، کمتر از یک دقیقه.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn bg-white px-6 py-3 text-base text-brand-700 hover:bg-white/90">
              ساخت حساب رایگان <ArrowLeft size={17} />
            </Link>
            <a href={`tel:${SITE.phoneHref}`} className="btn border border-white/40 px-6 py-3 text-base text-white hover:bg-white/10">
              ☎ {SITE.phone}
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-200/60 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-sm text-sm leading-6 text-ink-500">{SITE.description}</p>
            <div className="mt-4 flex items-center gap-4 text-sm text-ink-500">
              <span>☎ <a href={`tel:${SITE.phoneHref}`} className="hover:text-brand-700">{SITE.phone}</a></span>
              <span>{SITE.supportHours}</span>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-ink-900">پنل</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-500">
              <li><Link href="/panel/systems" className="hover:text-brand-700">سامانه‌ها</Link></li>
              <li><Link href="/panel/checklists" className="hover:text-brand-700">چک‌لیست</Link></li>
              <li><Link href="/panel/invoices" className="hover:text-brand-700">فاکتور A5</Link></li>
              <li><Link href="/panel/files" className="hover:text-brand-700">فایل‌رسان</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-ink-900">حساب</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-500">
              <li><Link href="/signup" className="hover:text-brand-700">ثبت‌نام</Link></li>
              <li><Link href="/login" className="hover:text-brand-700">ورود</Link></li>
              <li><Link href="/forgot" className="hover:text-brand-700">بازیابی رمز</Link></li>
              <li><Link href="/panel/news" className="hover:text-brand-700">اخبار و آموزش</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-ink-100 py-4 text-center text-xs text-ink-400">
          © {new Date().getFullYear()} کافینو — همهٔ حقوق محفوظ است.
        </div>
      </footer>
    </main>
  );
}
