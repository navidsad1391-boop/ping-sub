"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageSquare, Plus, Send, X } from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

type Ticket = {
  id: number;
  subject: string;
  status: string;
  priority: string;
  created_at: string;
  message_count: number;
};
type Msg = { id: number; body: string; from_admin: number; created_at: string };

const STATUS: Record<string, { label: string; cls: string }> = {
  open: { label: "باز", cls: "bg-sky-50 text-sky-700" },
  answered: { label: "پاسخ داده شده", cls: "bg-emerald-50 text-emerald-700" },
  closed: { label: "بسته", cls: "bg-ink-100 text-ink-500" },
};

export default function TicketsPage() {
  const [items, setItems] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("normal");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [active, setActive] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [reply, setReply] = useState("");

  async function load() {
    const res = await fetch("/api/tickets");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, message, priority }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "ثبت تیکت انجام نشد");
    setOpen(false);
    setSubject(""); setMessage("");
    load();
  }

  async function openTicket(t: Ticket) {
    setActive(t);
    const res = await fetch(`/api/tickets/${t.id}`);
    const data = await res.json();
    setMessages(data.messages ?? []);
  }

  async function sendReply() {
    if (!active || reply.trim().length < 2) return;
    await fetch(`/api/tickets/${active.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: reply }),
    });
    setReply("");
    openTicket(active);
    load();
  }

  return (
    <div>
      <PageHeader
        title="تیکت پشتیبانی"
        subtitle="سؤال یا مشکل خود را ثبت کنید و پاسخ را همان‌جا پیگیری کنید."
        actions={
          <button className="btn-primary" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={16} /> : <Plus size={16} />} {open ? "بستن" : "تیکت جدید"}
          </button>
        }
      />

      {open && (
        <form onSubmit={create} className="card mb-5 space-y-3 p-5">
          {error && <Alert kind="error">{error}</Alert>}
          <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
            <div>
              <label className="label">موضوع</label>
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} required />
            </div>
            <div>
              <label className="label">اولویت</label>
              <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">کم</option>
                <option value="normal">معمولی</option>
                <option value="high">فوری</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">متن پیام</label>
            <textarea className="input min-h-28" value={message} onChange={(e) => setMessage(e.target.value)} required />
          </div>
          <button className="btn-primary" disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} ارسال تیکت
          </button>
        </form>
      )}

      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="space-y-2">
          {loading ? (
            <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
          ) : items.length === 0 ? (
            <Empty title="تیکتی ثبت نشده" desc="اگر سؤالی دربارهٔ پنل یا امکانات دارید، تیکت بزنید." />
          ) : (
            items.map((t) => (
              <button
                key={t.id}
                onClick={() => openTicket(t)}
                className={`card w-full p-4 text-right transition ${
                  active?.id === t.id ? "border-brand-300 ring-2 ring-brand-100" : "hover:border-ink-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink-900">{t.subject}</h3>
                  <span className={`chip ${STATUS[t.status]?.cls ?? ""}`}>{STATUS[t.status]?.label ?? t.status}</span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-ink-400">
                  <MessageSquare size={13} /> {t.message_count} پیام
                  <span>·</span>
                  {new Date(t.created_at + "Z").toLocaleDateString("fa-IR")}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="card flex min-h-[300px] flex-col p-5">
          {!active ? (
            <div className="grid flex-1 place-items-center text-center text-sm text-ink-400">
              یک تیکت را انتخاب کنید تا گفتگو نمایش داده شود.
            </div>
          ) : (
            <>
              <div className="border-b border-ink-100 pb-3">
                <h2 className="font-bold text-ink-900">{active.subject}</h2>
              </div>
              <div className="flex-1 space-y-3 py-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-6 ${
                      m.from_admin
                        ? "bg-brand-50 text-brand-900"
                        : "mr-auto bg-ink-100 text-ink-800"
                    }`}
                  >
                    <div className="mb-1 text-[11px] font-bold opacity-60">
                      {m.from_admin ? "پشتیبانی کافینو" : "شما"}
                    </div>
                    {m.body}
                  </div>
                ))}
              </div>
              {active.status !== "closed" ? (
                <div className="flex gap-2 border-t border-ink-100 pt-3">
                  <input
                    className="input"
                    placeholder="پاسخ خود را بنویسید…"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendReply()}
                  />
                  <button onClick={sendReply} className="btn-primary shrink-0 px-3">
                    <Send size={16} />
                  </button>
                </div>
              ) : (
                <p className="border-t border-ink-100 pt-3 text-center text-xs text-ink-400">
                  این تیکت بسته شده است.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
