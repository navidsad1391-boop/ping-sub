import { all, get, run } from "@/lib/db";
import { bad, json, num, str, withUser } from "@/lib/api";

type Item = { title: string; qty: number; price: number };

function parseItems(raw: unknown): Item[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((r) => {
      const o = (r ?? {}) as Record<string, unknown>;
      return {
        title: str(o.title, 120),
        qty: Math.max(1, num(o.qty, 1)),
        price: Math.max(0, num(o.price, 0)),
      };
    })
    .filter((i) => i.title.length > 0);
}

export const GET = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  let sql = "SELECT * FROM invoices WHERE user_id = ?";
  const params: unknown[] = [user.id];
  if (q) {
    sql += " AND (number LIKE ? OR customer LIKE ? OR customer_phone LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY id DESC LIMIT 300";
  return json({
    items: all(sql, ...params).map((r) => ({
      ...r,
      items: JSON.parse(String((r as { items_json: string }).items_json || "[]")),
    })),
  });
});

export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const items = parseItems(body.items);
  if (items.length === 0) return bad("حداقل یک ردیف خدمت اضافه کنید.");

  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const discount = Math.min(total, Math.max(0, num(body.discount, 0)));
  const payable = total - discount;

  const last = get<{ n: number }>(
    "SELECT COALESCE(MAX(CAST(SUBSTR(number, 4) AS INTEGER)), 1000) AS n FROM invoices WHERE user_id = ?",
    user.id,
  );
  const number = `A5-${(last?.n ?? 1000) + 1}`;

  const info = run(
    `INSERT INTO invoices (user_id, number, customer, customer_phone, items_json, total, discount, payable, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    user.id,
    number,
    str(body.customer, 120) || "مشتری",
    str(body.customerPhone, 20),
    JSON.stringify(items),
    total,
    discount,
    payable,
    str(body.note, 500),
  );
  return json({ ok: true, id: Number(info.lastInsertRowid), number }, 201);
});

export const DELETE = withUser(async ({ user, req }) => {
  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));
  run("DELETE FROM invoices WHERE id = ? AND user_id = ?", id, user.id);
  return json({ ok: true });
});
