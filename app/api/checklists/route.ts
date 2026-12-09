import { all, get, run } from "@/lib/db";
import { bad, json, str, withUser } from "@/lib/api";

type CheckRow = { id: number; title: string; icon: string | null; created_at: string };
type ItemRow = { id: number; checklist_id: number; title: string; note: string | null; done: number; sort_order: number };

export const GET = withUser(async ({ user }) => {
  const lists = all<CheckRow>(
    "SELECT * FROM checklists WHERE user_id = ? ORDER BY id DESC",
    user.id,
  );
  const items = all<ItemRow>(
    `SELECT i.* FROM checklist_items i
       JOIN checklists c ON c.id = i.checklist_id
      WHERE c.user_id = ?
      ORDER BY i.sort_order ASC, i.id ASC`,
    user.id,
  );
  return json({
    items: lists.map((l) => ({ ...l, items: items.filter((i) => i.checklist_id === l.id) })),
  });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const title = str(body.title, 120);
  if (title.length < 2) return bad("عنوان چک‌لیست را وارد کنید.");
  const info = run(
    "INSERT INTO checklists (user_id, title, icon) VALUES (?, ?, ?)",
    user.id,
    title,
    str(body.icon, 40) || "clipboard",
  );
  const id = Number(info.lastInsertRowid);
  const titles: string[] = Array.isArray(body.itemTitles)
    ? body.itemTitles.map((t: unknown) => str(t, 160)).filter(Boolean)
    : [];
  titles.forEach((t, i) =>
    run(
      "INSERT INTO checklist_items (checklist_id, title, done, sort_order) VALUES (?, ?, 0, ?)",
      id,
      t,
      i,
    ),
  );
  return json({ ok: true, id }, 201);
});

export const PATCH = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const id = Number(body.id);
  const row = get<{ user_id: number }>("SELECT user_id FROM checklists WHERE id = ?", id);
  if (!row || row.user_id !== user.id) return bad("چک‌لیست پیدا نشد.", 404);
  const title = str(body.title, 120);
  if (title.length < 2) return bad("عنوان چک‌لیست را وارد کنید.");
  run("UPDATE checklists SET title = ? WHERE id = ?", title, id);
  return json({ ok: true });
});

export const DELETE = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));
  run("DELETE FROM checklists WHERE id = ? AND user_id = ?", id, user.id);
  return json({ ok: true });
});
