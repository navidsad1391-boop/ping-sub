import { all, run } from "@/lib/db";
import { bad, json, withUser } from "@/lib/api";
import { PLANS, planById } from "@/lib/constants";
import { accessStatus, activatePlan } from "@/lib/auth";

export const GET = withUser(async ({ user }) => {
  return json({
    plans: PLANS,
    access: accessStatus(user),
    history: all(
      "SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC LIMIT 20",
      user.id,
    ),
  });
});

/**
 * POST /api/subscription  body: { planId, gatewayRef? }
 * بدون درگاه پرداخت واقعی، اشتراک بلافاصله «آزمایشی» فعال می‌شود.
 * برای پرداخت واقعی، درگاه را در همین فایل وصل کنید.
 */
export const POST = withUser(async ({ user, req }) => {
  const body = await req.json().catch(() => ({}));
  const plan = planById(String(body.planId || ""));
  if (!plan) return bad("پلن انتخاب‌شده معتبر نیست.");

  const gateway = (process.env.PAYMENT_GATEWAY || "").trim();
  const isDemo = !gateway;

  run(
    "INSERT INTO subscriptions (user_id, plan, price, months, status, paid_at) VALUES (?, ?, ?, ?, ?, datetime('now'))",
    user.id,
    plan.id,
    plan.price,
    plan.months,
    isDemo ? "free" : "paid",
  );
  activatePlan(user.id, plan.id);

  return json({
    ok: true,
    demo: isDemo,
    message: isDemo
      ? "اشتراک در حالت دمو فعال شد. برای پرداخت واقعی، درگاه پرداخت را در .env تنظیم کنید."
      : "پرداخت ثبت و اشتراک فعال شد.",
  });
});
