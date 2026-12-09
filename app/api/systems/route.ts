import { all, run } from "@/lib/db";
import { bad, str, withUser, json } from "@/lib/api";

export const GET = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const category = url.searchParams.get("category") || "";

  let sql = `SELECT * FROM systems WHERE (user_id IS NULL OR user_id = ?)`;
  const params: unknown[] = [user.id];
  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  if (q) {
    sql += " AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY is_builtin DESC, sort_order ASC, id ASC";

  return json({ items: all(sql, ...params) });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const title = str(body.title, 120);
  const url = str(body.url, 500);
  if (title.length < 2) return bad("عنوان سامانه را وارد کنید.");
  if (!/^https?:\/\/.+\..+/.test(url)) return bad("آدرس باید با http یا https شروع شود.");

  const info = run(
    "INSERT INTO systems (user_id, title, url, category, description, tags, is_builtin) VALUES (?, ?, ?, ?, ?, ?, 0)",
    user.id,
    title,
    url,
    str(body.category, 60) || "سایر خدمات",
    str(body.description, 300),
    str(body.tags, 200),
  );
  return json({ ok: true, id: Number(info.lastInsertRowid) }, 201);
});
