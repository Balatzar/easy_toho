import type { RegionId } from "./cinemas";

export type AgendaFilter = "all" | "english";

export type RegionRoutes = {
  planner(cinema: string, date: string): string;
  movies(date: string): string;
  movie(movieId: string, date: string): string;
  imax(date: string): string;
  stats(date: string): string;
  agenda(month?: string, filter?: AgendaFilter): string;
};

export function routesFor(regionId: RegionId): RegionRoutes {
  const dateHref = (pathname: string, date: string) => {
    const params = new URLSearchParams({ region: regionId, date });
    return `${pathname}?${params}`;
  };

  return {
    planner(cinema, date) {
      const params = new URLSearchParams({ region: regionId, cinema, date });
      return `/?${params}`;
    },
    movies(date) {
      return dateHref("/movies", date);
    },
    movie(movieId, date) {
      return dateHref(`/movies/${encodeURIComponent(movieId)}`, date);
    },
    imax(date) {
      return dateHref("/imax", date);
    },
    stats(date) {
      return dateHref("/stats", date);
    },
    agenda(month, filter = "english") {
      const params = new URLSearchParams({ region: regionId });
      if (month) params.set("month", month);
      params.set("filter", filter);
      return `/agenda?${params}`;
    },
  };
}

export function normalizeAgendaFilter(
  value: string | undefined,
): AgendaFilter {
  return value === "all" ? "all" : "english";
}
