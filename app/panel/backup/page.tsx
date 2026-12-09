"use client";

import { useState } from "react";
import { CloudDownload, Database, FileJson, Loader2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

export default function BackupPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function download() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/backup");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "دریافت بک‌آپ انجام نشد");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kafino-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="بک‌آپ و آرشیو"
        subtitle="خروجی کامل اطلاعات خودتان را به‌صورت یک فایل JSON بگیرید و روی کامپیوتر خودتان نگه دارید."
      />

      {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}
      {done && (
        <div className="mb-4">
          <Alert kind="success">فایل بک‌آپ دانلود شد. آن را در جای امن نگه دارید.</Alert>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <CloudDownload size={22} />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink-900">دریافت نسخهٔ پشتیبان</h2>
          <p className="mt-2 text-sm leading-7 text-ink-500">
            شامل پروفایل، لینک‌دونی، چک‌لیست‌ها و مواردشان، فاکتورها، سامانه‌های اختصاصی،
            تیکت‌ها و فهرست فایل‌ها.
          </p>
          <button onClick={download} disabled={busy} className="btn-primary mt-5">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <FileJson size={16} />}
            دانلود بک‌آپ JSON
          </button>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 font-bold text-ink-900">
              <ShieldCheck size={18} className="text-emerald-600" /> اطلاعات شما محلی است
            </div>
            <p className="mt-2 text-sm leading-7 text-ink-500">
              کافینو داده‌ها را در پایگاه‌دادهٔ SQLite روی همان سروری که برنامه را اجرا می‌کنید
              ذخیره می‌کند؛ هیچ داده‌ای به سرویس شخص ثالث فرستاده نمی‌شود.
            </p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2 font-bold text-ink-900">
              <Database size={18} className="text-brand-600" /> بازیابی بک‌آپ
            </div>
            <p className="mt-2 text-sm leading-7 text-ink-500">
              برای بازیابی، کافی است فایل <code className="num">data/kafino.db</code> را از نسخهٔ
              پشتیبان جایگزین کنید، یا داده‌های JSON را در ادمین وارد نمایید. دستور مستقیم در
              فایل <code>README.md</code> آمده است.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
