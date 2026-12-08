export interface Season2027Race {
  round: string;
  raceName: string;
  date: string;
  time: string;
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
  SprintQualifying?: { date: string; time: string };
  Sprint?: { date: string; time: string };
  Qualifying?: { date: string; time: string };
}

function offsetDate(raceDate: string, daysDelta: number): string {
  const d = new Date(`${raceDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + daysDelta);
  return d.toISOString().split("T")[0];
}

function buildRace(
  round: number,
  raceName: string,
  circuitName: string,
  locality: string,
  country: string,
  date: string,
  time: string,
  isSprint = false,
  highlightNote?: string
): Season2027Race {
  const friday = offsetDate(date, -2);
  const saturday = offsetDate(date, -1);

  if (isSprint) {
    return {
      round: String(round),
      raceName,
      date,
      time,
      isSprint: true,
      highlightNote,
      Circuit: { circuitName, Location: { locality, country } },
      FirstPractice: { date: friday, time: "10:30:00Z" },
      SprintQualifying: { date: friday, time: "14:30:00Z" },
      Sprint: { date: saturday, time: "10:00:00Z" },
      Qualifying: { date: saturday, time: "14:00:00Z" },
    };
  }

  return {
    round: String(round),
    raceName,
    date,
    time,
    isSprint: false,
    highlightNote,
    Circuit: { circuitName, Location: { locality, country } },
    FirstPractice: { date: friday, time: "11:30:00Z" },
    SecondPractice: { date: friday, time: "15:00:00Z" },
    ThirdPractice: { date: saturday, time: "10:30:00Z" },
    Qualifying: { date: saturday, time: "14:00:00Z" },
  };
}

// Official 2027 FIA Formula One World Championship 24-Race Calendar
export const SEASON_2027_RACES: Season2027Race[] = [
  buildRace(1, "Bahrain Grand Prix", "Bahrain International Circuit", "Sakhir", "Bahrain", "2027-03-14", "15:00:00Z", true, "2027 Season Opener"),
  buildRace(2, "Saudi Arabian Grand Prix", "Jeddah Corniche Circuit", "Jeddah", "Saudi Arabia", "2027-03-21", "17:00:00Z", false),
  buildRace(3, "Australian Grand Prix", "Albert Park Grand Prix Circuit", "Melbourne", "Australia", "2027-04-04", "05:00:00Z", true),
  buildRace(4, "Japanese Grand Prix", "Suzuka Circuit", "Suzuka", "Japan", "2027-04-11", "05:00:00Z", true),
  buildRace(5, "Chinese Grand Prix", "Shanghai International Circuit", "Shanghai", "China", "2027-04-18", "07:00:00Z", false),
  buildRace(6, "Miami Grand Prix", "Miami International Autodrome", "Miami", "USA", "2027-05-02", "20:00:00Z", false),
  buildRace(7, "Canadian Grand Prix", "Circuit Gilles Villeneuve", "Montreal", "Canada", "2027-05-23", "18:00:00Z", true),
  buildRace(8, "Monaco Grand Prix", "Circuit de Monaco", "Monte-Carlo", "Monaco", "2027-06-06", "13:00:00Z", true),
  buildRace(9, "Portuguese Grand Prix", "Autódromo Internacional do Algarve", "Portimão", "Portugal", "2027-06-20", "14:00:00Z", false, "Circuit Returns"),
  buildRace(10, "British Grand Prix", "Silverstone Circuit", "Silverstone", "UK", "2027-07-04", "14:00:00Z", true),
  buildRace(11, "Austrian Grand Prix", "Red Bull Ring", "Spielberg", "Austria", "2027-07-11", "13:00:00Z", false),
  buildRace(12, "Belgian Grand Prix", "Circuit de Spa-Francorchamps", "Spa", "Belgium", "2027-07-25", "13:00:00Z", false),
  buildRace(13, "Hungarian Grand Prix", "Hungaroring", "Budapest", "Hungary", "2027-08-01", "13:00:00Z", false),
  buildRace(14, "Italian Grand Prix", "Autodromo Nazionale di Monza", "Monza", "Italy", "2027-09-05", "13:00:00Z", true),
  buildRace(15, "Spanish Grand Prix", "Madring (Madrid Circuit)", "Madrid", "Spain", "2027-09-12", "13:00:00Z", false, "Madrid Street Debut"),
  buildRace(16, "Azerbaijan Grand Prix", "Baku City Circuit", "Baku", "Azerbaijan", "2027-09-26", "11:00:00Z", false),
  buildRace(17, "Turkish Grand Prix", "Istanbul Park", "Istanbul", "Turkey", "2027-10-03", "12:00:00Z", false, "Circuit Returns"),
  buildRace(18, "Singapore Grand Prix", "Marina Bay Street Circuit", "Marina Bay", "Singapore", "2027-10-10", "12:00:00Z", false),
  buildRace(19, "United States Grand Prix", "Circuit of the Americas", "Austin", "USA", "2027-10-24", "19:00:00Z", false),
  buildRace(20, "Mexico City Grand Prix", "Autódromo Hermanos Rodríguez", "Mexico City", "Mexico", "2027-10-31", "20:00:00Z", false),
  buildRace(21, "São Paulo Grand Prix", "Autódromo José Carlos Pace", "São Paulo", "Brazil", "2027-11-07", "17:00:00Z", true),
  buildRace(22, "Las Vegas Grand Prix", "Las Vegas Strip Street Circuit", "Las Vegas", "USA", "2027-11-20", "04:00:00Z", false),
  buildRace(23, "Qatar Grand Prix", "Lusail International Circuit", "Lusail", "Qatar", "2027-12-05", "16:00:00Z", true),
  buildRace(24, "Abu Dhabi Grand Prix", "Yas Marina Circuit", "Abu Dhabi", "UAE", "2027-12-12", "13:00:00Z", true, "2027 Season Finale"),
];

export interface SeasonKeyMoment {
  id: string;
  tag: string;
  title: string;
  summary: string;
  accentHex: string;
  roundOrDate: string;
}

export const SEASON_2026_KEY_MOMENTS: SeasonKeyMoment[] = [
  {
    id: "antonelli-youngest-wdc",
    tag: "WORLD CHAMPION",
    title: "Antonelli Seals Historic Crown",
    summary:
      "At 20 years old, Andrea Kimi Antonelli clinched the 2026 Drivers' Title for Mercedes with 10 wins, becoming F1's youngest champion and first Italian since 1953.",
    accentHex: "#00D2BE",
    roundOrDate: "Mexico City GP • 442 PTS",
  },
  {
    id: "abu-dhabi-1pt-twist",
    tag: "FINALE DRAMA",
    title: "1-Point Constructors' Twist",
    summary:
      "Red Bull and McLaren entered Abu Dhabi tied. Max Verstappen's finale win combined with a late 5s penalty for Lando Norris gave Red Bull P3 overall (485 vs 484).",
    accentHex: "#3671C6",
    roundOrDate: "Abu Dhabi • 485 vs 484",
  },
  {
    id: "five-in-a-row",
    tag: "DOMINANCE",
    title: "Five Consecutive Wins & Mercedes WCC",
    summary:
      "Nailing the 2026 50/50 hybrid & active-aero regulations, Mercedes swept 734 points as Antonelli rattled off five straight victories from China to Monaco.",
    accentHex: "#22C55E",
    roundOrDate: "Constructors' P1 • 734 PTS",
  },
  {
    id: "verstappen-surge",
    tag: "COMEBACK",
    title: "Verstappen's Late-Season Surge",
    summary:
      "After a tricky start under the new 2026 aero rules, Verstappen won 5 of the final 8 Grands Prix to storm back to P2 in the standings with 341 points.",
    accentHex: "#EAB308",
    roundOrDate: "Final 8 Rounds • 5 Wins",
  },
];

export interface DriverMovement2027 {
  id: string;
  driverName: string;
  fromTeam: string;
  toTeam: string;
  status: "JOINING" | "DEPARTING" | "RETAINED";
  note: string;
  teamColour: string;
}

export const SEASON_2027_MOVEMENTS: DriverMovement2027[] = [
  {
    id: "camara-haas",
    driverName: "Rafael Câmara",
    fromTeam: "Ferrari Driver Academy / F2",
    toTeam: "Haas F1 Team",
    status: "JOINING",
    note: "Full-time 2027 F1 debut alongside Oliver Bearman.",
    teamColour: "#B6BABD",
  },
  {
    id: "ocon-out",
    driverName: "Esteban Ocon",
    fromTeam: "Haas F1 Team",
    toTeam: "Free Agent",
    status: "DEPARTING",
    note: "Sole major grid exit after late-2026 split; 10 of 11 teams stay unchanged.",
    teamColour: "#EF4444",
  },
  {
    id: "grid-stability",
    driverName: "Top-10 Teams",
    fromTeam: "2026 Lineups",
    toTeam: "2027 Continuity",
    status: "RETAINED",
    note: "Mercedes, Ferrari, Red Bull, McLaren, Aston Martin, Williams, Alpine, Audi & Cadillac all lock in stability.",
    teamColour: "#00D2BE",
  },
];
