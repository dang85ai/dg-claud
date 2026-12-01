"use client";
import { useEffect, useState } from "react";
import { matchPosters, torontoDateKey, upcomingMatchPosters, matchDateLabel, kickoffLabel } from "@/lib/match-posters";

export function MatchDayShowcase() {
  // Resolve time in the browser to avoid a cached build-time featured fixture.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      setToday(torontoDateKey());
      // Re-evaluate on the next wall-clock minute: rolls over at Toronto midnight,
      // including when daylight-saving time or the visitor's timezone differs.
      timer = setTimeout(refresh, 60000 - Date.now() % 60000 + 20);
    };
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("focus", refresh); };
  }, []);
  const upcoming = today ? upcomingMatchPosters(today) : [];
  const featured = upcoming[0];
  return (
    <section className="py-6 sm:py-10" aria-labelledby="match-day-title">
      <div className="container">
        <div className="mb-5">
          <p className="text-sm font-bold uppercase tracking-widest text-red-700">U9 Girls • 2026–27</p>
          <h2 id="match-day-title" className="mt-2 text-3xl font-black uppercase">{featured?.date === today ? "Today’s matchup" : "Next matchup"}</h2>
        </div>
        {!today ? <p role="status" className="card p-6">Loading the next matchup…</p> : featured ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
            <a href={featured.poster} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100" aria-label={`Open poster: Caledon United vs ${featured.opponent}, ${matchDateLabel(featured.date)}`}>
              {/* Native image preserves the complete poster without cropping. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={featured.poster} src={featured.poster} width={1254} height={1254} alt={`Caledon United FC vs ${featured.opponent} ${featured.squad}. ${matchDateLabel(featured.date)}, ${kickoffLabel(featured.kickoff)} at ${featured.venue}.`} className="h-auto w-full" fetchPriority="high" />
            </a>
            <div className="card h-fit p-5 sm:p-7">
              <p className="text-sm font-bold uppercase tracking-wide text-red-700">{featured.homeAway} • League game</p>
              <h3 className="mt-3 text-2xl font-black">Caledon United FC<br /><span className="text-neutral-500">vs</span> {featured.opponent}</h3>
              <p className="mt-2 font-bold">{featured.squad}</p>
              <dl className="mt-6 space-y-4">
                <div><dt className="text-sm text-neutral-600">Match day</dt><dd className="font-bold"><time dateTime={featured.date}>{matchDateLabel(featured.date)}</time></dd></div>
                <div><dt className="text-sm text-neutral-600">Kickoff</dt><dd className="font-bold">{kickoffLabel(featured.kickoff)} • Toronto time</dd></div>
                <div><dt className="text-sm text-neutral-600">Venue</dt><dd className="font-bold">{featured.venue}</dd></div>
              </dl>
              <a className="btn btn-primary mt-6" href={featured.poster} download={`Caledon-match-${featured.date}.webp`}>Download match poster</a>
              <p className="mt-4 text-sm leading-6 text-neutral-600">Check your Spond invite for arrival instructions and any changes. This featured matchup advances automatically after match day.</p>
              {upcoming[1] && <div className="mt-6 border-t border-neutral-200 pt-5"><p className="text-xs font-bold uppercase tracking-widest text-neutral-500">Coming up next</p><p className="mt-2 font-bold">{upcoming[1].opponent} • {upcoming[1].squad}</p><p className="mt-1 text-sm">{matchDateLabel(upcoming[1].date)}</p></div>}
            </div>
          </div>
        ) : <div className="card p-6"><h3 className="text-xl font-bold">More matchups coming soon</h3><p className="mt-2 text-neutral-600">The published match schedule is complete. Check Spond for newly scheduled games.</p></div>}
        <details className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5">
          <summary className="cursor-pointer text-lg font-bold">All match posters ({matchPosters.length})</summary>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {matchPosters.map(match => (
              <article key={match.date} className="overflow-hidden rounded-xl border border-neutral-200">
                <a href={match.poster} target="_blank" rel="noopener noreferrer" aria-label={`Open ${match.opponent} poster for ${matchDateLabel(match.date)}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={match.poster} width={1254} height={1254} loading="lazy" alt={`Caledon United vs ${match.opponent} ${match.squad}, ${matchDateLabel(match.date)}`} className="h-auto w-full" />
                </a>
                <div className="p-4"><p className="font-bold">{match.opponent}</p><p className="text-sm">{match.squad}</p><p className="mt-2 text-sm"><time dateTime={match.date}>{matchDateLabel(match.date)}</time></p><p className="text-sm">{kickoffLabel(match.kickoff)} ET{today && match.date < today ? " • Past match" : ""}</p><a href={match.poster} download className="mt-3 inline-flex min-h-11 items-center font-bold text-red-700 underline">Download poster</a></div>
              </article>
            ))}
          </div>
        </details>
        <p className="mt-3 text-xs text-neutral-500">Fixtures checked against Spond November 30, 2026. Spond remains the source for changes and cancellations.</p>
        <noscript><p className="mt-4">Enable JavaScript to show the current featured matchup. All dated posters are available above.</p></noscript>
      </div>
    </section>
  );
}
