import { get, run } from "@/lib/db";
import { bad, json, str, withUser } from "@/lib/api";

function ownList(userId: number, checklistId: number) {
  return get<{ id: number }>(
    "SELECT id FROM checklists WHERE id = ? AND user_id = ?",
    checklistId,
    userId,
  );
}

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const checklistId = Number(body.checklistId);
  if (!ownList(user.id, checklistId)) return bad("چک‌لیست پیدا نشد.", 404);
  const title = str(body.title, 160);
  if (!title) return bad("متن مورد را وارد کنید.");
  const max = get<{ m: number }>(
    "SELECT COALESCE(MAX(sort_order), -1) AS m FROM checklist_items WHERE checklist_id = ?",
    checklistId,
  );
  const info = run(
    "INSERT INTO checklist_items (checklist_id, title, note, done, sort_order) VALUES (?, ?, ?, 0, ?)",
    checklistId,
    title,
    str(body.note, 300),
    (max?.m ?? -1) + 1,
  );
  return json({ ok: true, id: Number(info.lastInsertRowid) }, 201);
});

export const PATCH = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const id = Number(body.id);
  const item = get<{ checklist_id: number }>(
    "SELECT checklist_id FROM checklist_items WHERE id = ?",
    id,
  );
  if (!item || !ownList(user.id, item.checklist_id)) return bad("مورد پیدا نشد.", 404);

  if (typeof body.done === "boolean") {
    run(
      "UPDATE checklist_items SET done = ?, done_at = CASE WHEN ? THEN datetime('now') ELSE NULL END WHERE id = ?",
      body.done ? 1 : 0,
      body.done ? 1 : 0,
      id,
    );
  }
  if (typeof body.title === "string") {
    const title = str(body.title, 160);
    if (title) run("UPDATE checklist_items SET title = ? WHERE id = ?", title, id);
  }
  return json({ ok: true });
});

export const DELETE = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));
  const item = get<{ checklist_id: number }>(
    "SELECT checklist_id FROM checklist_items WHERE id = ?",
    id,
  );
  if (!item || !ownList(user.id, item.checklist_id)) return bad("مورد پیدا نشد.", 404);
  run("DELETE FROM checklist_items WHERE id = ?", id);
  return json({ ok: true });
});
