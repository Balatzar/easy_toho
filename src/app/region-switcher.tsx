import {
  SUPPORTED_REGION_IDS,
  getRegionContext,
  type RegionId,
} from "@/lib/cinemas";
import {
  routesFor,
  type AgendaFilter,
} from "@/lib/routes";
import { PendingLink } from "./pending-link";

export type RegionSection =
  | "cinemas"
  | "agenda"
  | "movies"
  | "movie"
  | "imax"
  | "stats";

type RegionSwitcherProps = {
  activeRegionId: RegionId;
  section: RegionSection;
  selectedDate: string;
  movieId?: string;
  agendaMonth?: string;
  agendaFilter?: AgendaFilter;
};

export function RegionSwitcher({
  activeRegionId,
  section,
  selectedDate,
  movieId,
  agendaMonth,
  agendaFilter,
}: RegionSwitcherProps) {
  return (
    <nav
      className="flex rounded-md border border-stone-200 bg-stone-50 p-1 text-xs font-semibold"
      aria-label="Cinema Region"
    >
      {SUPPORTED_REGION_IDS.map((regionId) => {
        const context = getRegionContext(regionId);
        const active = regionId === activeRegionId;

        return (
          <PendingLink
            key={regionId}
            href={regionHref({
              regionId,
              section,
              selectedDate,
              movieId,
              agendaMonth,
              agendaFilter,
            })}
            aria-current={active ? "page" : undefined}
            className={[
              "rounded px-2.5 py-1.5 transition-colors",
              active
                ? "bg-stone-900 text-white shadow-sm"
                : "text-stone-600 hover:bg-white hover:text-stone-950",
            ].join(" ")}
          >
            {context.region.name}
          </PendingLink>
        );
      })}
    </nav>
  );
}

function regionHref({
  regionId,
  section,
  selectedDate,
  movieId,
  agendaMonth,
  agendaFilter,
}: Omit<RegionSwitcherProps, "activeRegionId"> & { regionId: RegionId }) {
  const routes = routesFor(regionId);

  switch (section) {
    case "cinemas":
      return routes.planner(
        getRegionContext(regionId).defaultCinema.slug,
        selectedDate,
      );
    case "agenda":
      return routes.agenda(agendaMonth, agendaFilter);
    case "movies":
      return routes.movies(selectedDate);
    case "movie":
      return routes.movie(movieId ?? "", selectedDate);
    case "imax":
      return routes.imax(selectedDate);
    case "stats":
      return routes.stats(selectedDate);
  }
}
