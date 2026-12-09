import { all, run } from "@/lib/db";
import { bad, json, str, withUser } from "@/lib/api";

export const GET = withUser(async ({ user }) => {
  return json({
    items: all(
      `SELECT t.*, (SELECT COUNT(*) FROM ticket_messages m WHERE m.ticket_id = t.id) AS message_count
         FROM tickets t WHERE t.user_id = ? ORDER BY t.id DESC`,
      user.id,
    ),
  });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const subject = str(body.subject, 160);
  const message = str(body.message, 3000);
  if (subject.length < 3) return bad("موضوع تیکت را وارد کنید.");
  if (message.length < 5) return bad("متن پیام را وارد کنید.");

  const info = run(
    "INSERT INTO tickets (user_id, subject, priority) VALUES (?, ?, ?)",
    user.id,
    subject,
    ["low", "normal", "high"].includes(body.priority) ? body.priority : "normal",
  );
  const id = Number(info.lastInsertRowid);
  run(
    "INSERT INTO ticket_messages (ticket_id, user_id, from_admin, body) VALUES (?, ?, 0, ?)",
    id,
    user.id,
    message,
  );
  return json({ ok: true, id }, 201);
});
