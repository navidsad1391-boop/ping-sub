import { all, get, run } from "@/lib/db";
import { bad, json, str, withUser } from "@/lib/api";

type P = { id: string };

export const GET = withUser<P>(async ({ user, params }) => {
  const id = Number(params.id);
  const ticket = get<{ id: number; user_id: number }>(
    "SELECT * FROM tickets WHERE id = ?",
    id,
  );
  if (!ticket || ticket.user_id !== user.id) return bad("تیکت پیدا نشد.", 404);
  return json({
    ticket,
    messages: all(
      "SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC",
      id,
    ),
  });
});

export const POST = withUser<P>(async ({ user, req, params }) => {
  const id = Number(params.id);
  const ticket = get<{ id: number; user_id: number; status: string }>(
    "SELECT * FROM tickets WHERE id = ?",
    id,
  );
  if (!ticket || ticket.user_id !== user.id) return bad("تیکت پیدا نشد.", 404);
  if (ticket.status === "closed") return bad("این تیکت بسته شده است.", 409);

  const body = await req.json().catch(() => ({}));
  const text = str(body.body, 3000);
  if (text.length < 2) return bad("متن پیام را وارد کنید.");
  run(
    "INSERT INTO ticket_messages (ticket_id, user_id, from_admin, body) VALUES (?, ?, 0, ?)",
    id,
    user.id,
    text,
  );
  run("UPDATE tickets SET status = 'open' WHERE id = ?", id);
  return json({ ok: true }, 201);
});
