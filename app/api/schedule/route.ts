import { NextResponse, type NextRequest } from "next/server";
import { currentJstWeekday, getWeeklySchedule } from "@/lib/jikan";
import { isWeekday } from "@/lib/types";

export const runtime = "nodejs";

/**
 * GET /api/schedule?day=<weekday>
 * Cached server-side proxy for Jikan's weekly airing schedule.
 * Responses are shared across all visitors via the Next.js Data Cache,
 * keeping us comfortably within Jikan's rate limits.
 */
export async function GET(request: NextRequest) {
  const requestedDay = request.nextUrl.searchParams.get("day");

  if (requestedDay !== null && !isWeekday(requestedDay)) {
    return NextResponse.json(
      { error: "Invalid day — expected one of: monday…sunday." },
      { status: 400 },
    );
  }

  const day = requestedDay ?? currentJstWeekday();

  try {
    const data = await getWeeklySchedule(day);
    return NextResponse.json({ day, data });
  } catch (error) {
    console.error(`Schedule lookup failed for day=${day}`, error);
    return NextResponse.json(
      { error: "The release calendar is unavailable right now. Please try again shortly." },
      { status: 502 },
    );
  }
}
