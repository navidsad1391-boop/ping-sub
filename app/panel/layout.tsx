import { redirect } from "next/navigation";
import { accessStatus, currentUser } from "@/lib/auth";
import { Sidebar } from "@/components/panel/Sidebar";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/login");

  const access = accessStatus(user);
  const badge =
    access.kind === "paid"
      ? `اشتراک فعال — ${access.daysLeft} روز باقی‌مانده`
      : access.kind === "trial"
        ? `دورهٔ آزمایشی — ${access.daysLeft} روز باقی‌مانده`
        : "دورهٔ آزمایشی تمام شده";

  return (
    <div className="flex min-h-screen bg-ink-50">
      <Sidebar
        user={{
          name: user.full_name || "کاربر کافینو",
          cafe: user.cafe_name || "کافی‌نت من",
          phone: user.phone,
          badge,
        }}
      />
      <div className="min-w-0 flex-1">
        {!access.ok && (
          <div className="bg-amber-50 px-4 py-2.5 text-center text-sm text-amber-800">
            دورهٔ آزمایشی شما به پایان رسیده است. برای ادامهٔ استفاده،{" "}
            <a href="/panel/subscription" className="font-bold underline">پلن خود را فعال کنید</a>.
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
