import { Suspense } from "react";
import Link from "next/link";
import api from "@/utils/api";
import { SEASON_2027_RACES } from "@/utils/season2027";
import ScheduleClient, { RaceInfo } from "./ScheduleClient";
import ScheduleSkeleton from "./ScheduleSkeleton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "F1 Season Schedule (2026 & 2027) | WH@F1",
  description:
    "Full Formula 1 season schedules — 2027 upcoming 24-race calendar with Sprint weekends and 2026 season results.",
};

interface RawRace {
  round: string;
  raceName: string;
  date: string;
  time?: string;
  isSprint?: boolean;
  highlightNote?: string;
  Circuit: {
    circuitName: string;
    Location: {
      locality: string;
      country: string;
    };
  };
  FirstPractice?: { date: string; time: string };
  SecondPractice?: { date: string; time: string };
  ThirdPractice?: { date: string; time: string };
  SprintShootout?: { date: string; time: string };
  SprintQualifying?: { date: string; time: string };
  Sprint?: { date: string; time: string };
  Qualifying?: { date: string; time: string };
}

function enrichRaces(
  rawRaces: RawRace[],
  circuitImages: Record<string, string>,
  raceWinners: Record<string, { name: string; code: string; team: string }>,
  now: Date
): RaceInfo[] {
  return rawRaces.map((race) => {
    const sessions: Array<{ name: string; dateStr: string }> = [];

    const pushSession = (name: string, sessionObj?: { date: string; time: string }) => {
      if (sessionObj?.date && sessionObj?.time) {
        sessions.push({ name, dateStr: `${sessionObj.date}T${sessionObj.time}` });
      }
    };

    pushSession("Practice 1", race.FirstPractice);
    pushSession("Practice 2", race.SecondPractice);
    pushSession("Practice 3", race.ThirdPractice);
    pushSession("Sprint Shootout", race.SprintShootout);
    pushSession("Sprint Qualifying", race.SprintQualifying);
    pushSession("Sprint", race.Sprint);
    pushSession("Qualifying", race.Qualifying);

    const timeStr = race.time || "14:00:00Z";
    if (race.date) {
      sessions.push({ name: "Race", dateStr: `${race.date}T${timeStr}` });
    }

    sessions.sort((a, b) => new Date(a.dateStr).getTime() - new Date(b.dateStr).getTime());

    const raceDate = new Date(`${race.date}T${timeStr}`);
    const firstSession = sessions[0] ? new Date(sessions[0].dateStr) : null;
    const raceEndTime = raceDate.getTime() + 2 * 60 * 60 * 1000;

    let status: "past" | "active" | "upcoming" = "upcoming";
    if (now.getTime() > raceEndTime) {
      status = "past";
    } else if (firstSession && firstSession <= now) {
      status = "active";
    }

    const circuitImage = circuitImages[race.Circuit.Location.country] || "";
    const winner = raceWinners[race.round] || null;

    return {
      round: race.round,
      raceName: race.raceName,
      circuitName: race.Circuit.circuitName,
      country: race.Circuit.Location.country,
      locality: race.Circuit.Location.locality,
      raceDate: `${race.date}T${timeStr}`,
      sessions,
      status,
      circuitImage,
      winner,
      isSprint: Boolean(race.isSprint || race.Sprint || race.SprintQualifying),
      highlightNote: race.highlightNote,
    };
  });
}

async function ScheduleContent({ requestedSeason }: { requestedSeason?: string }) {
  const { get } = api();
  const now = new Date();
  const currentYear = now.getFullYear();
  let races2026Raw: RawRace[] = [];
  let races2027Raw: RawRace[] = [];
  const circuitImages: Record<string, string> = {};
  const raceWinners2026: Record<string, { name: string; code: string; team: string }> = {};
  const raceWinners2027: Record<string, { name: string; code: string; team: string }> = {};

  try {
    const [res2026, res2027] = await Promise.all([
      currentYear <= 2026 ? get("2026.json").catch(() => null) : Promise.resolve(null),
      get("2027.json").catch(() => null),
    ]);

    if (res2026 && res2026.ok) {
      const data = await res2026.json();
      races2026Raw = data?.MRData?.RaceTable?.Races || [];
    }
    if (res2027 && res2027.ok) {
      const data27 = await res2027.json();
      races2027Raw = data27?.MRData?.RaceTable?.Races || [];
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    process.stdout?.write("Error fetching schedule: " + msg + "\n");
  }

  // Use curated 2027 24-race calendar when Jolpica hasn't published 2027 yet
  if (races2027Raw.length === 0) {
    races2027Raw = SEASON_2027_RACES;
  }

  // Fetch circuit images from OpenF1
  try {
    const meetingsRes = await fetch("https://api.openf1.org/v1/meetings?year=2026", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    });
    const meetingsData = await meetingsRes.json();
    if (Array.isArray(meetingsData)) {
      meetingsData.forEach((m: { country_name?: string; circuit_image?: string }) => {
        if (m.country_name && m.circuit_image) {
          circuitImages[m.country_name] = m.circuit_image;
        }
      });
    }
  } catch {
    // silent
  }

  // Fetch all race winners for the active year (results/1.json returns P1 of every round in one call)
  try {
    const resultsRes = await get(`${currentYear}/results/1.json`);
    if (resultsRes.ok) {
      const data = await resultsRes.json();
      const races = data?.MRData?.RaceTable?.Races || [];
      const targetWinners = currentYear >= 2027 ? raceWinners2027 : raceWinners2026;
      races.forEach(
        (r: {
          round: string;
          Results?: Array<{
            Driver: { givenName: string; familyName: string; code: string };
            Constructor: { name: string };
          }>;
        }) => {
          const winner = r.Results?.[0];
          if (winner) {
            targetWinners[r.round] = {
              name: `${winner.Driver.givenName} ${winner.Driver.familyName}`,
              code: winner.Driver.code,
              team: winner.Constructor.name,
            };
          }
        }
      );
    }
  } catch {
    // silent
  }

  const enriched2026 = enrichRaces(races2026Raw, circuitImages, raceWinners2026, now);
  const enriched2027 = enrichRaces(races2027Raw, circuitImages, raceWinners2027, now);

  const all2026Past =
    currentYear >= 2027 ||
    enriched2026.length === 0 ||
    enriched2026.every((r) => r.status === "past");

  const initialSeason: "2026" | "2027" =
    currentYear >= 2027
      ? "2027"
      : requestedSeason === "2026"
      ? "2026"
      : requestedSeason === "2027"
      ? "2027"
      : all2026Past
      ? "2027"
      : "2026";

  return (
    <ScheduleClient
      races2026={enriched2026}
      races2027={enriched2027}
      initialSeason={initialSeason}
      all2026Past={all2026Past}
    />
  );
}

export default async function SchedulePage({
  searchParams,
}: {
  searchParams?: Promise<{ season?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">
      {/* Background ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-red-600/5 blur-[180px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 py-20">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-zinc-800 pb-8 mb-10 gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-widest hover:text-white transition-colors mb-4"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M19 12H5M12 5l-7 7 7 7"
                />
              </svg>
              Back
            </Link>
            <h1 className="text-5xl md:text-7xl font-black italic uppercase text-white tracking-tighter leading-[0.9]">
              Season <span className="text-red-600">Schedule</span>
            </h1>
            <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest mt-3">
              2027 Next-Season Calendar &bull; 2026 Archive &bull; Local times
            </p>
          </div>
          <div className="flex items-center gap-6 pb-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
              <span className="text-xs text-zinc-500 uppercase tracking-widest font-mono">
                Past
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
              <span className="text-xs text-red-400 uppercase tracking-widest font-mono">
                Active / Up Next
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
              <span className="text-xs text-zinc-400 uppercase tracking-widest font-mono">
                Upcoming
              </span>
            </div>
          </div>
        </div>

        <Suspense fallback={<ScheduleSkeleton />}>
          <ScheduleContent requestedSeason={resolvedParams?.season} />
        </Suspense>
      </div>
    </div>
  );
}
