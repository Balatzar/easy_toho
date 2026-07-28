import type { Cinema } from "./cinemas";
import {
  type PlanningDay,
  type PlanningSelection,
  createPlanningWindow,
  resolvePlanningSelection as resolveSelection,
} from "./planning-window";
import type { ScheduleResult, ScheduleSourceId } from "./schedule-model";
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
