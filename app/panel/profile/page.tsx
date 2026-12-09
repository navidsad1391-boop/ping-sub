"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { PasswordField } from "@/components/ui/PasswordField";
import { PROVINCES } from "@/lib/constants";

type Me = {
  user: {
    phone: string;
    full_name: string | null;
    cafe_name: string | null;
    province: string | null;
    city: string | null;
    contact_phone: string | null;
    plan: string;
    trial_ends_at: string;
  } | null;
  access?: { kind: string; daysLeft: number };
};

export default function ProfilePage() {
  const [me, setMe] = useState<Me["user"]>(null);
  const [access, setAccess] = useState<Me["access"]>(undefined);
  const [form, setForm] = useState({
    fullName: "",
    cafeName: "",
    province: "",
    city: "",
    contactPhone: "",
  });
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [pass, setPass] = useState({ current: "", next: "", confirm: "" });
  const [passMsg, setPassMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [passBusy, setPassBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: Me) => {
        if (d.user) {
          setMe(d.user);
          setForm({
            fullName: d.user.full_name ?? "",
            cafeName: d.user.cafe_name ?? "",
            province: d.user.province ?? "",
            city: d.user.city ?? "",
            contactPhone: d.user.contact_phone ?? "",
          });
        }
        setAccess(d.access);
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    setMsg(res.ok ? { kind: "success", text: "تغییرات ذخیره شد." } : { kind: "error", text: data.error });
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPassMsg(null);
    if (pass.next !== pass.confirm)
      return setPassMsg({ kind: "error", text: "گذرواژه جدید و تکرار آن یکسان نیستند." });
    setPassBusy(true);
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current: pass.current, next: pass.next }),
    });
    const data = await res.json();
    setPassBusy(false);
    if (!res.ok) return setPassMsg({ kind: "error", text: data.error });
    setPass({ current: "", next: "", confirm: "" });
    setPassMsg({ kind: "success", text: "گذرواژه تغییر کرد." });
  }

  if (!me) {
    return <div className="grid place-items-center py-20 text-ink-400"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div>
      <PageHeader title="حساب کاربری" subtitle="مشخصات کافی‌نت و اطلاعات ورود خود را مدیریت کنید." />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-ink-900">
            <UserRound size={17} /> مشخصات
          </h2>
          {msg && <div className="mb-3"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">نام و نام خانوادگی</label>
              <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <label className="label">نام کافی‌نت</label>
              <input className="input" value={form.cafeName} onChange={(e) => setForm({ ...form, cafeName: e.target.value })} />
            </div>
            <div>
              <label className="label">استان</label>
              <select className="input" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
                <option value="">انتخاب استان</option>
                {PROVINCES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">شهر</label>
              <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <label className="label">شماره تماس</label>
              <input className="input" dir="ltr" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
            </div>
            <div>
              <label className="label">شماره موبایل حساب</label>
              <input className="input num" dir="ltr" value={me.phone} disabled />
            </div>
            <button className="btn-primary sm:col-span-2" disabled={busy}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} ذخیره تغییرات
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-bold text-ink-900">وضعیت اشتراک</h2>
            <p className="mt-2 text-sm text-ink-500">
              {access?.kind === "paid"
                ? `اشتراک فعال — ${access.daysLeft} روز باقی‌مانده`
                : access?.kind === "trial"
                  ? `دورهٔ آزمایشی — ${access.daysLeft} روز باقی‌مانده`
                  : "اشتراک منقضی شده"}
            </p>
            <a href="/panel/subscription" className="btn-soft mt-3 w-full justify-center">مدیریت اشتراک</a>
          </div>

          <form onSubmit={changePassword} className="card space-y-3 p-5">
            <h2 className="font-bold text-ink-900">تغییر گذرواژه</h2>
            {passMsg && <Alert kind={passMsg.kind}>{passMsg.text}</Alert>}
            <div>
              <label className="label">گذرواژه فعلی</label>
              <PasswordField value={pass.current} onChange={(v) => setPass({ ...pass, current: v })} autoComplete="current-password" />
            </div>
            <div>
              <label className="label">گذرواژه جدید</label>
              <PasswordField value={pass.next} onChange={(v) => setPass({ ...pass, next: v })} autoComplete="new-password" />
            </div>
            <div>
              <label className="label">تکرار گذرواژه جدید</label>
              <PasswordField value={pass.confirm} onChange={(v) => setPass({ ...pass, confirm: v })} autoComplete="new-password" />
            </div>
            <button className="btn-primary w-full" disabled={passBusy}>
              {passBusy && <Loader2 size={16} className="animate-spin" />} تغییر گذرواژه
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
