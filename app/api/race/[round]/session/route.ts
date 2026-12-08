import { NextResponse } from "next/server";
import { getWeekendSessions } from "@/utils/sessionResults";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ round: string }> }
) {
  try {
    const { round } = await context.params;
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!round || !sessionId) {
      return NextResponse.json(
        { error: "Missing round or sessionId" },
        { status: 400 }
      );
    }

    const { sessions } = await getWeekendSessions(round);
    const targetSession = sessions.find((s) => s.id === sessionId);

    if (!targetSession) {
      return NextResponse.json(
        { error: "Session not found", sessionId },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { session: targetSession },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Failed to fetch session result on-demand:", error);
    return NextResponse.json(
      { error: "Failed to fetch session results" },
      { status: 500 }
    );
  }
}
