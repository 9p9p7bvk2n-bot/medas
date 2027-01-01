import type { NextRequest } from "next/server";
import { currentStaff } from "@/lib/server/auth";
import { loadDay } from "@/lib/server/day";

/** Брони дня и новые брони. Панель спрашивает это каждые несколько секунд. Без входа ничего не отдаёт. */
export async function GET(request: NextRequest) {
  const asked = request.nextUrl.searchParams.get("date");
  const noStore = { headers: { "Cache-Control": "private, no-store" } };
  try {
    if (!(await currentStaff())) return Response.json({ error: "session" }, { status: 401, ...noStore });
    return Response.json(await loadDay(asked), noStore);
  } catch (e) {
    console.error("Панель не загрузила день:", e instanceof Error ? e.message : e);
    return Response.json({ error: "server" }, { status: 503, ...noStore });
  }
}
