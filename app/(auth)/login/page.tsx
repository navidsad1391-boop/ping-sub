"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/ui/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { PasswordField } from "@/components/ui/PasswordField";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "ورود انجام نشد");
      router.replace(data.redirect || "/panel");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="ورود"
      subtitle="شماره تماس و گذرواژه‌ای که هنگام ثبت‌نام تعیین کرده‌اید را وارد کنید."
      footer={
        <>
          حساب ندارید؟{" "}
          <Link href="/signup" className="font-semibold text-brand-700">ثبت‌نام رایگان</Link>
        </>
      }
    >
      {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">شماره موبایل</label>
          <input
            className="input"
            dir="ltr"
            inputMode="tel"
            placeholder="09123456789"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
            autoFocus
            required
          />
        </div>
        <div>
          <label className="label">گذرواژه</label>
          <PasswordField
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="••••••••"
          />
        </div>
        <button disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 size={17} className="animate-spin" /> : null}
          ورود به داشبورد <ArrowLeft size={16} />
        </button>
        <div className="text-center">
          <Link href="/forgot" className="text-sm font-medium text-brand-700 hover:underline">
            🔐 فراموشی رمز عبور / بازیابی با پیامک
          </Link>
        </div>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-ink-200 bg-ink-50/60 p-3 text-center text-xs leading-6 text-ink-500">
        حساب نمایشی: <span className="num font-bold text-ink-700" dir="ltr">09120000000</span> / گذرواژه:{" "}
        <span className="num font-bold text-ink-700" dir="ltr">demo1234</span>
      </div>
    </AuthShell>
  );
}
