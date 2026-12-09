import fs from "node:fs/promises";
import path from "node:path";
import { get, run } from "@/lib/db";
import { bad, json, withUser } from "@/lib/api";

function storageDir() {
  return process.env.KAFINO_STORAGE || path.join(process.cwd(), "storage");
}

type P = { id: string };
type FileRow = {
  id: number;
  user_id: number;
  company_id: number | null;
  original_name: string;
  stored_name: string;
  mime: string | null;
};

function canAccess(userId: number, row: FileRow) {
  if (row.user_id === userId) return true;
  if (!row.company_id) return false;
  const membership = get(
    "SELECT 1 AS ok FROM company_members WHERE company_id = ? AND user_id = ?",
    row.company_id,
    userId,
  );
  return Boolean(membership);
}

export const GET = withUser<P>(async ({ user, params }) => {
  const row = get<FileRow>("SELECT * FROM files WHERE id = ?", Number(params.id));
  if (!row) return bad("فایل پیدا نشد.", 404);
  if (!canAccess(user.id, row)) return bad("دسترسی ندارید.", 403);

  const buf = await fs.readFile(path.join(storageDir(), row.stored_name)).catch(() => null);
  if (!buf) return bad("فایل روی سرور موجود نیست.", 410);

  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": row.mime || "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.original_name)}`,
      "Content-Length": String(buf.byteLength),
      "Cache-Control": "private, no-store",
    },
  });
});

export const PATCH = withUser<P>(async ({ user, req, params }) => {
  const id = Number(params.id);
  const row = get<FileRow>("SELECT * FROM files WHERE id = ?", id);
  if (!row) return bad("فایل پیدا نشد.", 404);
  if (!canAccess(user.id, row)) return bad("دسترسی ندارید.", 403);

  const body = await req.json().catch(() => ({}));
  if (["received", "sent", "print"].includes(body.status)) {
    run("UPDATE files SET status = ? WHERE id = ?", body.status, id);
  }
  return json({ ok: true });
});

export const DELETE = withUser<P>(async ({ user, params }) => {
  const id = Number(params.id);
  const row = get<FileRow>("SELECT * FROM files WHERE id = ?", id);
  if (!row) return bad("فایل پیدا نشد.", 404);
  if (row.user_id !== user.id) return bad("فقط فرستنده می‌تواند فایل را حذف کند.", 403);

  run("DELETE FROM files WHERE id = ?", id);
  await fs.unlink(path.join(storageDir(), row.stored_name)).catch(() => {});
  return json({ ok: true });
});
