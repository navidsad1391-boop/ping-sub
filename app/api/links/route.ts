import { all, run } from "@/lib/db";
import { bad, json, num, str, withUser } from "@/lib/api";

export const GET = withUser(async ({ user }) => {
  return json({
    items: all("SELECT * FROM my_links WHERE user_id = ? ORDER BY id DESC", user.id),
  });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const title = str(body.title, 120);
  let url = str(body.url, 500);
  if (title.length < 2) return bad("عنوان لینک را وارد کنید.");
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  if (!/^https:\/\/.+\..+/.test(url)) return bad("آدرس معتبر نیست.");

  const info = run(
    "INSERT INTO my_links (user_id, title, url, category, note) VALUES (?, ?, ?, ?, ?)",
    user.id,
    title,
    url,
    str(body.category, 60) || "عمومی",
    str(body.note, 300),
  );
  return json({ ok: true, id: Number(info.lastInsertRowid) }, 201);
});

export const DELETE = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const id = num(url.searchParams.get("id"));
  run("DELETE FROM my_links WHERE id = ? AND user_id = ?", id, user.id);
  return json({ ok: true });
});
