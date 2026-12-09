import { all, get, run } from "./db";
import { toEnglishDigits } from "./validate";
import { currentUser, type User } from "./auth";
import { NextResponse } from "next/server";

export function json(data: unknown, init?: number | ResponseInit) {
  return NextResponse.json(data, typeof init === "number" ? { status: init } : init);
}

export function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

type Handler<T> = (ctx: { user: User; req: Request; params: T }) => Promise<Response> | Response;

/** Wraps an API handler with auth + JSON errors. */
export function withUser<T = Record<string, string>>(handler: Handler<T>) {
  return async (req: Request, ctx: { params: Promise<T> }) => {
    const user = await currentUser();
    if (!user) return bad("برای ادامه باید وارد حساب شوید.", 401);
    try {
      const params = ctx?.params ? await ctx.params : ({} as T);
      return await handler({ user, req, params });
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "خطای سرور";
      return bad(message, 500);
    }
  };
}

export function str(input: unknown, max = 500): string {
  return typeof input === "string" ? input.trim().slice(0, max) : "";
}

export function num(input: unknown, fallback = 0): number {
  const n = typeof input === "number" ? input : parseInt(String(input ?? ""), 10);
  return Number.isFinite(n) ? n : fallback;
}

export function userFileScope(user: User) {
  const company = get<{ id: number }>(
    "SELECT company_id AS id FROM company_members WHERE user_id = ? LIMIT 1",
    user.id,
  );
  return { userId: user.id, companyId: company?.id ?? null };
}

export function countFiles(userId: number) {
  return (
    get<{ c: number }>("SELECT COUNT(*) AS c FROM files WHERE user_id = ?", userId)?.c ?? 0
  );
}

export function myCompanyMembers(userId: number) {
  return all(
    `SELECT u.id, u.full_name, u.phone, cm.role
       FROM company_members cm
       JOIN users u ON u.id = cm.user_id
      WHERE cm.company_id = (SELECT company_id FROM company_members WHERE user_id = ? LIMIT 1)`,
    userId,
  );
}

export { run };

