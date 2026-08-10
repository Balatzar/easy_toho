import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getRegionContext,
  type Cinema,
  type RegionId,
} from "@/lib/cinemas";
import { getEnglishWatchableMovies } from "@/lib/schedule-aggregate";
import { routesFor } from "@/lib/routes";
import { resolvePlanningSelection } from "@/lib/schedules";
import {
  DateTabs,
  MoviePoster,
  PartialScheduleWarning,
} from "./components";
import { BrandHeader } from "../brand";
import { createPageMetadata } from "../metadata-utils";
import { PendingLink } from "../pending-link";
import { RegionSwitcher } from "../region-switcher";
import { SectionNav } from "../section-nav";

export const metadata: Metadata = createPageMetadata({
  title: "Movies",
  description: "English-watchable cinema movies across Japan's supported Regions.",
});

type SearchParams = Promise<{
  region?: string | string[];
  date?: string | string[];
}>;

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const context = getRegionContext(params.region);
  const routes = routesFor(context.region.id);
  const { days, selectedDate, selectedDay } = resolvePlanningSelection(
    params.date,
  );

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-950">
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-md border border-stone-200 bg-white px-4 py-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <BrandHeader title="English-watchable movies" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <RegionSwitcher
              activeRegionId={context.region.id}
              section="movies"
              selectedDate={selectedDate}
            />
            <p className="text-sm font-medium text-stone-500">
              Showtimes are in JST
            </p>
            <SectionNav
              active="movies"
              regionId={context.region.id}
              cinemaSlug={context.defaultCinema.slug}
              selectedDate={selectedDate}
            />
          </div>
        </header>

        <DateTabs
          days={days}
          selectedDate={selectedDate}
          hrefForDate={routes.movies}
        />

        <section className="min-w-0">
          <div className="mb-4 rounded-md border border-stone-200 bg-white p-4 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-red-700">
                English-watchable across {context.region.name}
              </p>
              <h2 className="mt-1 text-2xl font-semibold leading-tight text-stone-950">
                {selectedDay
                  ? `${selectedDay.weekday}, ${selectedDay.label}`
                  : selectedDate}
              </h2>
              <p className="text-sm text-stone-600">
                {context.cinemas.length} {context.region.name} Cinemas
              </p>
            </div>
          </div>

          <Suspense
            key={`${context.region.id}-${selectedDate}`}
            fallback={<MovieGridLoadingState />}
          >
            <MovieIndexSection
              selectedDate={selectedDate}
              regionId={context.region.id}
              cinemas={context.cinemas}
            />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

async function MovieIndexSection({
  selectedDate,
  regionId,
  cinemas,
}: {
  selectedDate: string;
  regionId: RegionId;
  cinemas: Cinema[];
}) {
  const result = await getEnglishWatchableMovies(selectedDate, cinemas);
  const routes = routesFor(regionId);

  if (result.movies.length === 0) {
    return (
      <div className="grid gap-3">
        <PartialScheduleWarning failedCinemas={result.failedCinemas} />
        <div className="rounded-md border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-stone-950">
            No English-watchable movies
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            No cinema schedule returned English-watchable screenings for this day.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <PartialScheduleWarning failedCinemas={result.failedCinemas} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
        {result.movies.map((movie) => (
          <PendingLink
            key={movie.id}
            href={routes.movie(movie.id, selectedDate)}
            className="group rounded-md border border-stone-200 bg-white p-2 shadow-sm transition-colors hover:border-stone-400"
          >
            <MoviePoster title={movie.title} artworkUrl={movie.artworkUrl} />
            {movie.artworkUrl ? (
              <h2 className="mt-2 break-words text-sm font-semibold leading-snug text-stone-950">
                {movie.title}
              </h2>
            ) : null}
          </PendingLink>
        ))}
      </div>
    </div>
  );
}

function MovieGridLoadingState() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 12 }, (_, index) => (
        <div
          key={index}
          className="rounded-md border border-stone-200 bg-white p-2 shadow-sm"
        >
          <div className="aspect-[2/3] animate-pulse rounded-md bg-stone-200" />
          <div className="mt-2 h-4 animate-pulse rounded bg-stone-200" />
        </div>
      ))}
    </div>
  );
}
