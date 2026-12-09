import { json } from "@/lib/api";
import { accessStatus, currentUser } from "@/lib/auth";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ user: null });
  const { password_hash: _omit, ...safe } = user as unknown as Record<string, unknown>;
  return json({ user: safe, access: accessStatus(user) });
}
