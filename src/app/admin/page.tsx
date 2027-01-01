import { redirect } from "next/navigation";
import { Suspense } from "react";
import { restaurant } from "@content/restaurant";
import { floors } from "@content/tables";
import { Panel } from "@/components/admin/Panel";
import { currentStaff } from "@/lib/server/auth";
import { getPurgedAt, getRetentionDays } from "@/lib/server/settings";
import { formatTime, tashkentClock } from "@/lib/time";
import { panelDate } from "@/i18n/format";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="wrap py-10 text-mist">Открываем панель…</p>}>
      <Gate />
    </Suspense>
  );
}

/** Без входа дальше этой проверки ничего не загружается. */
async function Gate() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin/login");
  const { open, close } = restaurant.hours;
  let settings = null;
  if (staff.role === "owner") {
    const [days, purgedAt] = await Promise.all([getRetentionDays(), getPurgedAt()]);
    const at = purgedAt ? tashkentClock(Date.parse(purgedAt)) : null;
    settings = { days, purged: at && `${panelDate(at.date)}, ${formatTime(at.minutes)}` };
  }
  return <Panel login={staff.login} floors={floors} hours={{ open, close }} settings={settings} />;
}
