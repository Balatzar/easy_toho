import { TOKYO_CINEMAS, type Cinema } from "./cinemas";
import {
  type PlanningDay,
  type PlanningSelection,
  createPlanningWindow,
  resolvePlanningSelection as resolveSelection,
} from "./planning-window";
import type {
  MovieCard,
  ScheduleResult,
  ScheduleSourceId,
} from "./schedule-model";
import * as eigaAdapter from "./eiga-adapter";
import * as smtAdapter from "./smt-adapter";
import * as tjoyAdapter from "./tjoy-adapter";
import * as tohoAdapter from "./toho-adapter";

type ScheduleSourceAdapter = {
  getPlanningDays(cinemaSlug: string): Promise<PlanningDay[]>;
  getSchedule(
    cinemaSlug: string,
    selectedDate: string,
  ): Promise<ScheduleResult>;
};

export type CinemaScheduleFailure = {
  cinema: Cinema;
  error: string;
};

export type LoadedCinemaSchedule = {
  cinema: Cinema;
  cards: MovieCard[];
};

export type MultiCinemaScheduleResult = {
  loaded: LoadedCinemaSchedule[];
  failedCinemas: CinemaScheduleFailure[];
};

const SCHEDULE_SOURCE_ADAPTERS = {
  toho: tohoAdapter,
  smt: smtAdapter,
  tjoy: tjoyAdapter,
  eiga: eigaAdapter,
} satisfies Record<ScheduleSourceId, ScheduleSourceAdapter>;

export {
  type LanguageRank,
  type MovieCard,
  type ScheduleResult,
  type Showtime,
  type ShowtimeAvailability,
  isImaxScreening,
} from "./schedule-model";

export {
  type PlanningDay,
  type PlanningSelection,
} from "./planning-window";

export function resolvePlanningSelection(
  rawDate: string | string[] | undefined,
  days = createPlanningWindow(undefined, new Date()),
): PlanningSelection {
  return resolveSelection(rawDate, days);
}

export async function getPlanningDays(cinema: Cinema): Promise<PlanningDay[]> {
  return SCHEDULE_SOURCE_ADAPTERS[cinema.source.id].getPlanningDays(
    cinema.slug,
  );
}

export async function getSchedule(
  cinema: Cinema,
  selectedDate: string,
): Promise<ScheduleResult> {
  return SCHEDULE_SOURCE_ADAPTERS[cinema.source.id].getSchedule(
    cinema.slug,
    selectedDate,
  );
}

export async function getCinemaSchedules(
  selectedDate: string,
  cinemas: Cinema[] = TOKYO_CINEMAS,
): Promise<MultiCinemaScheduleResult> {
  const results = await Promise.all(
    cinemas.map(async (cinema) => {
      const schedule = await getSchedule(cinema, selectedDate);
      return { cinema, schedule };
    }),
  );

  return results.reduce<MultiCinemaScheduleResult>(
    (aggregate, result) => {
      if (isLoadedSchedule(result.schedule)) {
        aggregate.loaded.push({
          cinema: result.cinema,
          cards: result.schedule.cards,
        });
      } else {
        aggregate.failedCinemas.push({
          cinema: result.cinema,
          error: result.schedule.error,
        });
      }

      return aggregate;
    },
    { loaded: [], failedCinemas: [] },
  );
}

function isLoadedSchedule(
  schedule: ScheduleResult,
): schedule is Extract<ScheduleResult, { ok: true }> {
  return schedule.ok;
}
