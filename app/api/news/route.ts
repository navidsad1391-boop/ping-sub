import { all } from "@/lib/db";
import { json, withUser } from "@/lib/api";

export const GET = withUser(async () => {
  return json({
    items: all("SELECT * FROM news WHERE published = 1 ORDER BY id DESC"),
  });
});
