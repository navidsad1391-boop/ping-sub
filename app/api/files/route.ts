import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { all, get, run } from "@/lib/db";
import { bad, json, num, str, withUser, myCompanyMembers } from "@/lib/api";

function storageDir() {
  return process.env.KAFINO_STORAGE || path.join(process.cwd(), "storage");
}
const MAX_SIZE = 25 * 1024 * 1024;

function companyId(userId: number) {
  return (
    get<{ company_id: number }>(
      "SELECT company_id FROM company_members WHERE user_id = ? LIMIT 1",
      userId,
    )?.company_id ?? null
  );
}

export const GET = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "";
  const cid = companyId(user.id);

  let sql = `SELECT f.*, u.full_name AS uploader_name
               FROM files f
               LEFT JOIN users u ON u.id = f.user_id
              WHERE (f.user_id = ? OR (f.company_id IS NOT NULL AND f.company_id = ?))`;
  const params: unknown[] = [user.id, cid];
  if (status) {
    sql += " AND f.status = ?";
    params.push(status);
  }
  sql += " ORDER BY f.id DESC LIMIT 200";

  return json({
    items: all(sql, ...params),
    members: myCompanyMembers(user.id),
    quota: { maxSize: MAX_SIZE, used: all<{ s: number }>("SELECT COALESCE(SUM(size),0) AS s FROM files WHERE user_id = ?", user.id)[0]?.s ?? 0 },
  });
});

export const POST = withUser(async ({ user, req }) => {
  const form = await req.formData().catch(() => null);
  if (!form) return bad("درخواست نامعتبر است.");
  const file = form.get("file");
  if (!(file instanceof File)) return bad("فایلی انتخاب نشده است.");
  if (file.size === 0) return bad("فایل خالی است.");
  if (file.size > MAX_SIZE) return bad("حجم فایل بیشتر از ۲۵ مگابایت است.", 413);

  const recipientRaw = form.get("recipient");
  const recipientId = recipientRaw ? num(recipientRaw, 0) || null : null;
  const status = ["received", "sent", "print"].includes(String(form.get("status")))
    ? String(form.get("status"))
    : "received";

  const ext = path.extname(file.name).slice(0, 12).replace(/[^\w.]/g, "");
  const stored = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
  await fs.mkdir(storageDir(), { recursive: true });
  await fs.writeFile(path.join(storageDir(), stored), Buffer.from(await file.arrayBuffer()));

  const info = run(
    `INSERT INTO files (user_id, company_id, recipient_id, original_name, stored_name, mime, size, status, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    user.id,
    companyId(user.id),
    recipientId,
    str(file.name, 200) || "file",
    stored,
    file.type || "application/octet-stream",
    file.size,
    status,
    str(form.get("note"), 300),
  );

  return json({ ok: true, id: Number(info.lastInsertRowid) }, 201);
});
