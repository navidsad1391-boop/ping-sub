import { all, run } from "@/lib/db";
import { bad, json, str, withUser } from "@/lib/api";

export const GET = withUser(async ({ req }) => {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const province = (url.searchParams.get("province") || "").trim();

  let sql = "SELECT * FROM ratebooks WHERE 1=1";
  const params: unknown[] = [];
  if (province) {
    sql += " AND province = ?";
    params.push(province);
  }
  if (q) {
    sql += " AND (title LIKE ? OR city LIKE ? OR province LIKE ? OR body LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY province ASC, id ASC";
  return json({ items: all(sql, ...params) });
});

/** Users may contribute a ratebook for their own province. */
export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const title = str(body.title, 160);
  const province = str(body.province, 40) || user.province || "";
  if (title.length < 3) return bad("عنوان نرخ‌نامه را وارد کنید.");
  if (!province) return bad("استان را انتخاب کنید.");
  const info = run(
    "INSERT INTO ratebooks (province, city, title, category, body) VALUES (?, ?, ?, ?, ?)",
    province,
    str(body.city, 40) || user.city || "",
    title,
    str(body.category, 60) || "عمومی",
    str(body.body, 5000),
  );
  return json({ ok: true, id: Number(info.lastInsertRowid) }, 201);
});
