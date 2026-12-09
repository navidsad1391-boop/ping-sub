"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  FileArchive,
  FileText,
  Image as ImageIcon,
  Loader2,
  Printer,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { PageHeader, Empty } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";

type FileRow = {
  id: number;
  original_name: string;
  mime: string | null;
  size: number;
  status: "received" | "sent" | "print";
  note: string | null;
  created_at: string;
  uploader_name: string | null;
  user_id: number;
};
type Member = { id: number; full_name: string | null; phone: string; role: string };

const STATUS: Record<string, { label: string; cls: string }> = {
  received: { label: "دریافتی", cls: "bg-sky-50 text-sky-700" },
  sent: { label: "ارسالی", cls: "bg-emerald-50 text-emerald-700" },
  print: { label: "آمادهٔ چاپ", cls: "bg-amber-50 text-amber-800" },
};

function sizeText(bytes: number) {
  if (bytes < 1024) return `${bytes} بایت`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} کیلوبایت`;
  return `${(bytes / 1024 ** 2).toFixed(1)} مگابایت`;
}

function iconFor(mime: string | null) {
  if (mime?.startsWith("image/")) return ImageIcon;
  if (mime?.includes("zip") || mime?.includes("rar")) return FileArchive;
  return FileText;
}

export default function FilesPage() {
  const [items, setItems] = useState<FileRow[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("received");
  const [recipient, setRecipient] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const res = await fetch(`/api/files?status=${filter}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setMembers(data.members ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [filter]);

  async function upload(file: File) {
    setError("");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("status", status);
    fd.append("note", note);
    if (recipient) fd.append("recipient", recipient);
    const res = await fetch("/api/files", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) return setError(data.error || "آپلود انجام نشد");
    setNote("");
    if (inputRef.current) inputRef.current.value = "";
    load();
  }

  async function setFileStatus(id: number, next: string) {
    await fetch(`/api/files/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    load();
  }

  async function remove(id: number) {
    if (!confirm("این فایل حذف شود؟")) return;
    await fetch(`/api/files/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <PageHeader
        title="فایل‌رسان داخلی"
        subtitle="فایل بین مدیر و پرسنل، دریافت‌ها و ارسال‌ها و فایل‌های آمادهٔ چاپ در یک مسیر مشخص."
      />

      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="card h-fit p-5">
          <h2 className="font-bold text-ink-900">ارسال فایل</h2>
          <p className="mt-1 text-xs leading-6 text-ink-500">حداکثر حجم هر فایل ۲۵ مگابایت.</p>
          {error && <div className="mt-3"><Alert kind="error">{error}</Alert></div>}

          <div className="mt-4 space-y-3">
            <div>
              <label className="label">وضعیت ابتدایی</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="received">دریافتی از مشتری</option>
                <option value="print">آمادهٔ چاپ</option>
                <option value="sent">ارسالی</option>
              </select>
            </div>
            {members.length > 1 && (
              <div>
                <label className="label">گیرنده</label>
                <select className="input" value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                  <option value="">همهٔ اعضای دفتر</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name || m.phone} ({m.role === "owner" ? "مدیر" : "پرسنل"})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="label">یادداشت</label>
              <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثلاً: برای چاپ رنگی" />
            </div>

            <label className="grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-ink-200 bg-ink-50/60 px-4 py-8 text-center transition hover:border-brand-300 hover:bg-brand-50/40">
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f);
                }}
              />
              {uploading ? (
                <Loader2 className="animate-spin text-brand-600" />
              ) : (
                <>
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <Upload size={20} />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-ink-700">انتخاب فایل برای آپلود</span>
                  <span className="mt-1 text-xs text-ink-400">یا فایل را همین‌جا رها کنید</span>
                </>
              )}
            </label>
          </div>
        </div>

        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {[
              ["", "همه"],
              ["received", "دریافتی"],
              ["print", "آمادهٔ چاپ"],
              ["sent", "ارسالی"],
            ].map(([v, label]) => (
              <button
                key={v}
                onClick={() => setFilter(v)}
                className={`chip border px-3 py-1.5 ${
                  filter === v
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-ink-200 bg-white text-ink-600 hover:border-ink-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid place-items-center py-16 text-ink-400"><Loader2 className="animate-spin" /></div>
          ) : items.length === 0 ? (
            <Empty title="فایلی وجود ندارد" desc="اولین فایل را از پنل سمت راست آپلود کنید." />
          ) : (
            <div className="space-y-2">
              {items.map((f) => {
                const Icon = iconFor(f.mime);
                return (
                  <div key={f.id} className="card flex flex-wrap items-center gap-3 p-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-100 text-ink-600">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-ink-900">{f.original_name}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-400">
                        <span>{sizeText(f.size)}</span>
                        <span>·</span>
                        <span>{f.uploader_name || "کاربر"}</span>
                        <span>·</span>
                        <span>{new Date(f.created_at + "Z").toLocaleDateString("fa-IR")}</span>
                        {f.note && <><span>·</span><span className="text-ink-500">{f.note}</span></>}
                      </div>
                    </div>
                    <span className={`chip ${STATUS[f.status]?.cls ?? ""}`}>{STATUS[f.status]?.label}</span>
                    <div className="flex items-center gap-1">
                      <a
                        href={`/api/files/${f.id}`}
                        className="rounded-lg p-1.5 text-ink-500 hover:bg-brand-50 hover:text-brand-700"
                        title="دانلود"
                      >
                        <Download size={16} />
                      </a>
                      <button
                        onClick={() => setFileStatus(f.id, "print")}
                        className="rounded-lg p-1.5 text-ink-500 hover:bg-amber-50 hover:text-amber-700"
                        title="علامت‌زدن به‌عنوان آمادهٔ چاپ"
                      >
                        <Printer size={16} />
                      </button>
                      <button
                        onClick={() => setFileStatus(f.id, "sent")}
                        className="rounded-lg p-1.5 text-ink-500 hover:bg-emerald-50 hover:text-emerald-700"
                        title="علامت‌زدن به‌عنوان ارسال‌شده"
                      >
                        <Send size={16} />
                      </button>
                      <button
                        onClick={() => remove(f.id)}
                        className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600"
                        title="حذف"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
