import { all } from "@/lib/db";
import { json, withUser } from "@/lib/api";

/** Full JSON export of the current user's data (بک‌آپ روی کامپیوتر خودتان). */
export const GET = withUser(async ({ user }) => {
  const files = all<{ id: number; original_name: string; size: number; created_at: string }>(
    "SELECT id, original_name, size, created_at FROM files WHERE user_id = ?",
    user.id,
  );

  const payload = {
    app: "kafino",
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: {
      phone: user.phone,
      fullName: user.full_name,
      cafeName: user.cafe_name,
      province: user.province,
      city: user.city,
      plan: user.plan,
    },
    links: all("SELECT title, url, category, note FROM my_links WHERE user_id = ?", user.id),
    checklists: all<Record<string, unknown>>(
      "SELECT * FROM checklists WHERE user_id = ?",
      user.id,
    ).map((c) => ({
      ...c,
      items: all(
        "SELECT title, note, done FROM checklist_items WHERE checklist_id = ?",
        c.id,
      ),
    })),
    invoices: all<Record<string, unknown>>(
      "SELECT * FROM invoices WHERE user_id = ?",
      user.id,
    ).map(({ user_id: _u, ...rest }) => rest),
    customSystems: all(
      "SELECT title, url, category, description, tags FROM systems WHERE user_id = ?",
      user.id,
    ),
    tickets: all(
      "SELECT id, subject, status, priority, created_at FROM tickets WHERE user_id = ?",
      user.id,
    ),
    files,
  };

  return json(payload, {
    headers: {
      "Content-Disposition": `attachment; filename="kafino-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
});
