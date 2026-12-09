"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Pencil } from "lucide-react";
import { AuthShell } from "@/components/ui/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { OtpInput } from "@/components/ui/OtpInput";
import { PasswordField } from "@/components/ui/PasswordField";
import { PROVINCES } from "@/lib/constants";

type Step = "phone" | "code" | "profile";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [verifyToken, setVerifyToken] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    cafeName: "",
    province: "",
    city: "",
    contactPhone: "",
    password: "",
    confirm: "",
  });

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
        body: JSON.stringify({ phone, purpose: "signup" }),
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

  async function verifyCode(e?: React.FormEvent) {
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
      setStep("profile");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function completeSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("گذرواژه و تکرار آن یکسان نیستند.");
    if (form.password.length < 6) return setError("گذرواژه باید حداقل ۶ کاراکتر باشد.");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/complete-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verifyToken, ...form }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "ثبت‌نام انجام نشد");
      router.replace(data.redirect || "/panel");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setBusy(false);
    }
  }

  const digits = (v: string) => v.replace(/[^\d]/g, "").slice(0, 11);

  return (
    <AuthShell
      title={
        step === "phone" ? "ثبت‌نام" : step === "code" ? "تأیید شماره" : "تکمیل اطلاعات"
      }
      subtitle={
        step === "phone"
          ? "شماره موبایل را وارد کنید تا کد تأیید برای شما ارسال شود."
          : step === "code"
            ? "کد ۴ رقمی ارسال‌شده را وارد کنید."
            : "بعد از تأیید کد، مشخصات خود را کامل کنید و مستقیم وارد داشبورد شوید."
      }
      footer={
        step === "phone" ? (
          <>حساب دارید؟ <Link href="/login" className="font-semibold text-brand-700">ورود</Link></>
        ) : (
          <button className="text-ink-500 hover:text-brand-700" onClick={() => setStep("phone")}>
            تغییر شماره موبایل
          </button>
        )
      }
    >
      {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}

      {step === "phone" && (
        <form onSubmit={requestCode} className="space-y-4">
          <div>
            <label className="label">شماره موبایل</label>
            <input
              value={phone}
              onChange={(e) => setPhone(digits(e.target.value))}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              inputMode="tel"
              dir="ltr"
              className="input text-left"
              autoFocus
            />
            <p className="mt-2 text-xs text-ink-400">کد تأیید به همین شماره پیامک می‌شود.</p>
          </div>
          <button disabled={busy || phone.length !== 11} className="btn-primary w-full">
            {busy ? <Loader2 size={17} className="animate-spin" /> : null}
            ارسال کد تأیید <ArrowLeft size={16} />
          </button>
          <p className="text-center text-xs leading-6 text-ink-400">
            با ثبت‌نام، <span className="text-ink-600">قوانین و مقررات</span> و{" "}
            <span className="text-ink-600">حریم خصوصی</span> کافینو را می‌پذیرید.
          </p>
        </form>
      )}

      {step === "code" && (
        <form onSubmit={verifyCode} className="space-y-5">
          {demoCode && (
            <Alert kind="info">
              حالت دمو: پنل پیامک تنظیم نشده است، کد تأیید شما{" "}
              <b className="num tracking-widest">{demoCode}</b> است.
            </Alert>
          )}
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-ink-500">شماره موبایل</span>
              <span className="num flex items-center gap-1 text-ink-800" dir="ltr">
                {phone}
                <button type="button" onClick={() => setStep("phone")} className="text-brand-600">
                  <Pencil size={13} />
                </button>
              </span>
            </div>
            <OtpInput value={code} onChange={setCode} disabled={busy} />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-500">
              {seconds > 0 ? `ارسال مجدد تا ${seconds} ثانیه دیگر` : "کد را دریافت نکردید؟"}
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
          <button disabled={busy || code.length !== 4} className="btn-primary w-full">
            {busy ? <Loader2 size={17} className="animate-spin" /> : null}
            تأیید و ادامه <ArrowLeft size={16} />
          </button>
        </form>
      )}

      {step === "profile" && (
        <form onSubmit={completeSignup} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">نام و نام خانوادگی</label>
              <input
                className="input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">نام کافی‌نت</label>
              <input
                className="input"
                value={form.cafeName}
                onChange={(e) => setForm({ ...form, cafeName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">استان</label>
              <select
                className="input"
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
                required
              >
                <option value="">انتخاب استان</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">شهر</label>
              <input
                className="input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">شماره تماس</label>
              <input
                className="input"
                dir="ltr"
                placeholder={phone}
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: digits(e.target.value) })}
              />
            </div>
            <div>
              <label className="label">گذرواژه</label>
              <PasswordField
                value={form.password}
                onChange={(v) => setForm({ ...form, password: v })}
                placeholder="حداقل ۶ کاراکتر"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="label">تأیید گذرواژه</label>
              <PasswordField
                value={form.confirm}
                onChange={(v) => setForm({ ...form, confirm: v })}
                placeholder="تکرار گذرواژه"
                autoComplete="new-password"
              />
            </div>
          </div>
          <button disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={17} className="animate-spin" /> : null}
            ثبت اطلاعات و ورود به داشبورد <ArrowLeft size={16} />
          </button>
        </form>
      )}
    </AuthShell>
  );
}
