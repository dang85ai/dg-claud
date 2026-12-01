// Public fixture details verified against Spond on November 30, 2026.
// This is a reviewed snapshot; Spond remains authoritative for schedule changes.
export type MatchPoster = {
  date: string; opponent: string; squad: string; kickoff: string;
  venue: string; homeAway: string; poster: string;
};
export const matchPosters: MatchPoster[] = [
  {
    "date": "2026-12-05",
    "opponent": "Erin Mills SC",
    "squad": "GU9 Green",
    "kickoff": "18:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2026-12-05.webp"
  },
  {
    "date": "2026-12-13",
    "opponent": "Future Girls Soccer United",
    "squad": "GU9 White",
    "kickoff": "09:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2026-12-13.webp"
  },
  {
    "date": "2026-12-19",
    "opponent": "Milton United SC",
    "squad": "GU9 White",
    "kickoff": "10:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2026-12-19.webp"
  },
  {
    "date": "2027-01-02",
    "opponent": "Burlington SC",
    "squad": "GU9 Blue",
    "kickoff": "13:00",
    "venue": "The Rock Athletic Centre • Mini Blue 1",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2027-01-02.webp"
  },
  {
    "date": "2027-01-09",
    "opponent": "Milton United SC",
    "squad": "GU9 Pink",
    "kickoff": "10:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2027-01-09.webp"
  },
  {
    "date": "2027-01-23",
    "opponent": "Oakville SC",
    "squad": "GU9 1",
    "kickoff": "15:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2027-01-23.webp"
  },
  {
    "date": "2027-02-06",
    "opponent": "Future Girls Soccer United",
    "squad": "GU9 Green",
    "kickoff": "11:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Home",
    "poster": "/assets/match-posters/2027-02-06.webp"
  },
  {
    "date": "2027-02-20",
    "opponent": "Storm FC",
    "squad": "GU9",
    "kickoff": "18:00",
    "venue": "Caledon Soccer Dome 5v5",
    "homeAway": "Away",
    "poster": "/assets/match-posters/2027-02-20.webp"
  }
];
export function torontoDateKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now);
  const get = (type: string) => parts.find(part => part.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function upcomingMatchPosters(today: string, matches: MatchPoster[] = matchPosters): MatchPoster[] {
  return matches.filter(match => match.date >= today).sort((a,b) => a.date.localeCompare(b.date));
}
export function matchDateLabel(date: string): string {
  return new Intl.DateTimeFormat("en-CA", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(date + "T12:00:00Z"));
}
export function kickoffLabel(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2,"0")} ${hours >= 12 ? "PM" : "AM"}`;
}
