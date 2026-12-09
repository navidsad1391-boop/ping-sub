"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/ui/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { OtpInput } from "@/components/ui/OtpInput";
import { PasswordField } from "@/components/ui/PasswordField";

type Step = "phone" | "code" | "password";

export default function ForgotPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [verifyToken, setVerifyToken] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  async function requestCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, purpose: "reset" }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "خطا در ارسال کد");
      setOtpToken(data.token);
      setDemoCode(data.demoCode ?? null);
      setSeconds(60);
      setCode("");
      setStep("code");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    if (code.length < 4) return setError("کد ۴ رقمی را کامل وارد کنید.");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: otpToken, code }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "کد درست نیست");
      setVerifyToken(data.verifyToken);
      setStep("password");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("گذرواژه و تکرار آن یکسان نیستند.");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verifyToken, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "ذخیره انجام نشد");
      router.replace(data.redirect || "/panel");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  const title =
    step === "phone" ? "بازیابی رمز عبور" : step === "code" ? "تأیید شماره" : "رمز عبور جدید";

  return (
    <AuthShell
      title={title}
      subtitle={
        step === "phone"
          ? "شماره موبایل حساب خود را وارد کنید. کد احراز هویت برای همان شماره ارسال می‌شود."
          : step === "code"
            ? "کد ۴ رقمی ارسال‌شده برای بازیابی رمز را وارد کنید."
            : "یک رمز جدید حداقل ۶ کاراکتری تعیین کنید. بعد از ذخیره، مستقیم وارد داشبورد می‌شوید."
      }
      footer={
        <Link href="/login" className="font-semibold text-brand-700">
          بازگشت به ورود
        </Link>
      }
    >
      {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}

      {step === "phone" && (
        <form onSubmit={requestCode} className="space-y-4">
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
          <button disabled={busy || phone.length !== 11} className="btn-primary w-full">
            {busy && <Loader2 size={17} className="animate-spin" />} ارسال کد بازیابی
          </button>
        </form>
      )}

      {step === "code" && (
        <form onSubmit={verify} className="space-y-5">
          {demoCode && (
            <Alert kind="info">
              حالت دمو: کد بازیابی شما <b className="num tracking-widest">{demoCode}</b> است.
            </Alert>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-500">شماره موبایل</span>
            <span className="num text-ink-800" dir="ltr">{phone}</span>
          </div>
          <OtpInput value={code} onChange={setCode} disabled={busy} />
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-500">
              {seconds > 0 ? `ارسال مجدد تا ${seconds} ثانیه` : "کد را دریافت نکردید؟"}
            </span>
            <button
              type="button"
              disabled={seconds > 0 || busy}
              onClick={() => requestCode()}
              className="font-semibold text-brand-700 disabled:text-ink-300"
            >
              ارسال مجدد
            </button>
          </div>
          <div className="flex gap-2">
            <button disabled={busy || code.length !== 4} className="btn-primary flex-1">
              {busy && <Loader2 size={17} className="animate-spin" />} تأیید و تعیین رمز جدید
            </button>
            <button type="button" onClick={() => setStep("phone")} className="btn-ghost">
              بازگشت
            </button>
          </div>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">رمز عبور جدید</label>
            <PasswordField
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder="حداقل ۶ کاراکتر"
            />
          </div>
          <div>
            <label className="label">تکرار رمز عبور جدید</label>
            <PasswordField
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
              placeholder="تکرار رمز"
            />
          </div>
          <button disabled={busy} className="btn-primary w-full">
            {busy && <Loader2 size={17} className="animate-spin" />} ذخیره رمز و ورود به داشبورد
            <ArrowLeft size={16} />
          </button>
        </form>
      )}
    </AuthShell>
  );
}
