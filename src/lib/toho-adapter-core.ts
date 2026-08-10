import type { CinemaSlugFor } from "./cinemas.ts";
import {
  type PlanningDay,
  type SourcePlanningDay,
  createPlanningWindow,
} from "./planning-window.ts";
import {
  type MovieCard,
  type ScheduleResult,
  type Showtime,
  type ShowtimeAvailability,
  SOURCE_CACHE_SECONDS,
  classifyLanguage,
  compactDateToDate,
  createMovieCard,
  dateToCompactDate,
  extractFormats,
  hidePastShowtimes,
  languageLabel,
  normalizeTime,
  sortMovieCards,
  toHalfWidth,
  unique,
} from "./schedule-model.ts";

const TOHO_API_BASE = "https://api2.tohotheater.jp";
const TOHO_MOVIE_BASE = "https://hlo.tohotheater.jp/net/movie/TNPI3060J01.do";
const TOHO_IMAGE_BASE = "https://www.tohotheater.jp/images_net/movie";

type TohoCinemaConfig = {
  scheduleCode: string;
  theaterCode: string;
};

const TOHO_CINEMA_CONFIGS = {
  "hibiya": { scheduleCode: "081", theaterCode: "081" },
  "chanter": { scheduleCode: "081", theaterCode: "041" },
  "shinjuku": { scheduleCode: "076", theaterCode: "076" },
  "ikebukuro": { scheduleCode: "084", theaterCode: "084" },
  "nihonbashi": { scheduleCode: "073", theaterCode: "073" },
  "ueno": { scheduleCode: "080", theaterCode: "080" },
  "roppongi-hills": { scheduleCode: "009", theaterCode: "009" },
  "shibuya": { scheduleCode: "043", theaterCode: "043" },
  "oimachi": { scheduleCode: "090", theaterCode: "090" },
  "nishiarai": { scheduleCode: "040", theaterCode: "040" },
  "minamiosawa": { scheduleCode: "006", theaterCode: "006" },
  "fuchu": { scheduleCode: "012", theaterCode: "012" },
  "tachikawa-tachihi": { scheduleCode: "085", theaterCode: "085" },
  "kinshicho": { scheduleCode: "029", theaterCode: "029" },
  "umeda-toho": { scheduleCode: "037", theaterCode: "037" },
  "namba-toho": { scheduleCode: "032", theaterCode: "032" },
  "senboku-toho": { scheduleCode: "005", theaterCode: "005" },
  "otori-toho": { scheduleCode: "045", theaterCode: "045" },
  "kuzuha-mall-toho": { scheduleCode: "072", theaterCode: "072" },
  "seven-park-amami-toho": { scheduleCode: "086", theaterCode: "086" },
  "lalaport-kadoma-toho": { scheduleCode: "088", theaterCode: "088" },
  "nijo-toho": { scheduleCode: "023", theaterCode: "023" },
  "nishinomiya-os-toho": { scheduleCode: "064", theaterCode: "064" },
  "itami-toho": { scheduleCode: "038", theaterCode: "038" },
} satisfies Record<CinemaSlugFor<"toho">, TohoCinemaConfig>;

function tohoCinemaConfig(cinemaSlug: string): TohoCinemaConfig {
  const config = (
    TOHO_CINEMA_CONFIGS as Partial<Record<string, TohoCinemaConfig>>
  )[cinemaSlug];

  if (!config) {
    throw new Error(`TOHO has no provider configuration for Cinema ${cinemaSlug}.`);
  }

  return config;
}
type SeatSalesStatusCode = "A" | "B" | "C" | "D" | "G" | "unknown";

type LoadedScheduleResult = Extract<ScheduleResult, { ok: true }>;

type TohoCalendarResponse = {
  status: string;
  data?: Array<{
    date?: string;
    dayOfWeek?: number;
    selectable?: string;
  }>;
};

type TohoScheduleResponse = {
  status: string;
  data?: Array<{
    showDay?: { date?: string };
    list?: TohoTheater[];
  }>;
};

type TohoTheater = {
  code?: string;
  name?: string;
  list?: TohoMovie[];
};

type TohoMovie = {
  code?: string;
  mcode?: string;
  ename?: string;
  name?: string;
  hours?: number;
  ratingCd?: string;
  thumbnail?: string;
  list?: TohoScreen[];
};

type TohoScreen = {
  code?: string;
  ename?: string;
  name?: string;
  iconNm1?: string;
  iconNm2?: string;
  iconNm3?: string;
  facilities?: Array<{ name?: string }>;
  list?: TohoScheduleItem[];
};

type TohoScheduleItem = {
  showingStart?: string;
  showingEnd?: string;
  eventIcon?: string;
  unsoldSeatInfo?: {
    unsoldSeatStatus?: string;
  } | null;
  code?: number;
};

type MovieGroup = {
  mcode: string;
  rawEnglishLabels: Set<string>;
  sourceLabels: Set<string>;
  runtimeMinutes: number | null;
  rating: string | null;
  thumbnail: string | null;
  showtimes: Showtime[];
};

type TohoAdapterRuntime = {
  now(): Date;
  fetchJson<T>(url: string, timeoutMs: number): Promise<T>;
  fetchOptionalText(url: string, timeoutMs: number): Promise<string | null>;
  cache<Args extends unknown[], Result>(
    load: (...args: Args) => Promise<Result>,
    keyParts: string[],
    options: { revalidate: number },
  ): (...args: Args) => Promise<Result>;
};

export function createTohoAdapter(runtime: TohoAdapterRuntime) {
  const getCachedPlanningDays = runtime.cache(
    async (scheduleCode: string): Promise<SourcePlanningDay[]> => {
      const days = await fetchPlanningDays(runtime, scheduleCode);
      if (days.length === 0) {
        throw new Error("TOHO returned no planning days.");
      }

      return days;
    },
    ["toho-planning-days-v1"],
    { revalidate: SOURCE_CACHE_SECONDS },
  );

  const getCachedScheduleSnapshot = runtime.cache(
    async (
      scheduleCode: string,
      theaterCode: string,
      selectedDate: string,
    ): Promise<LoadedScheduleResult> => {
      return fetchScheduleSnapshot(
        runtime,
        scheduleCode,
        theaterCode,
        selectedDate,
      );
    },
    ["toho-schedule-snapshot-v1"],
    { revalidate: SOURCE_CACHE_SECONDS },
  );

  async function getPlanningDays(
    cinemaSlug: string,
  ): Promise<PlanningDay[]> {
    const config = tohoCinemaConfig(cinemaSlug);
    try {
      return createPlanningWindow(
        await getCachedPlanningDays(config.scheduleCode),
        runtime.now(),
      );
    } catch {
      return createPlanningWindow(undefined, runtime.now());
    }
  }

  async function getSchedule(
    cinemaSlug: string,
    selectedDate: string,
  ): Promise<ScheduleResult> {
    const config = tohoCinemaConfig(cinemaSlug);
    try {
      const schedule = await getCachedScheduleSnapshot(
        config.scheduleCode,
        config.theaterCode,
        selectedDate,
      );
      return hidePastShowtimes(schedule, selectedDate, runtime.now());
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Could not fetch live TOHO showtimes right now.",
        fetchedAt: runtime.now().toISOString(),
      };
    }
  }

  return { getPlanningDays, getSchedule };
}

async function fetchPlanningDays(
  runtime: TohoAdapterRuntime,
  scheduleCode: string,
): Promise<SourcePlanningDay[]> {
  const params = new URLSearchParams({
    __type__: "html",
    __useResultInfo__: "no",
    vg_cd: scheduleCode,
    show_day: "",
    term: "99",
    seq_disp_term: "7",
    enter_kbn: "",
    _dc: unixSeconds(runtime.now()),
  });

  const data = await runtime.fetchJson<TohoCalendarResponse>(
    `${TOHO_API_BASE}/api/schedule/v1/schedule/${scheduleCode}/TNPI3050J03?${params}`,
    6_000,
  );

  return (
    data.data
      ?.filter((day) => typeof day.date === "string")
      .slice(0, 7)
      .map((day) => ({
        date: compactDateToDate(day.date!),
        selectable: day.selectable === "1",
      })) ?? []
  );
}

async function fetchScheduleSnapshot(
  runtime: TohoAdapterRuntime,
  scheduleCode: string,
  theaterCode: string,
  selectedDate: string,
): Promise<LoadedScheduleResult> {
  const fetchedAt = runtime.now().toISOString();
  const showDay = dateToCompactDate(selectedDate);
  const params = new URLSearchParams({
    __type__: "html",
    __useResultInfo__: "no",
    vg_cd: scheduleCode,
    show_day: showDay,
    term: "99",
    isMember: "",
    enter_kbn: "",
    _dc: unixSeconds(runtime.now()),
  });

  const data = await runtime.fetchJson<TohoScheduleResponse>(
    `${TOHO_API_BASE}/api/schedule/v1/schedule/${scheduleCode}/TNPI3050J02?${params}`,
    8_000,
  );

  if (data.status !== "0") {
    throw new Error("TOHO returned an unavailable schedule response.");
  }

  const theaters = data.data?.[0]?.list ?? [];
  const theater =
    theaters.find((item) => item.code === theaterCode) ?? theaters[0];
  const groups = normalizeMovieGroups(theater?.list ?? []);
  const artworkByCode = await getArtworkByMovieCode(runtime, groups);
  const cards = sortMovieCards(
    groups.map((group) => toMovieCard(group, artworkByCode)),
  );

  return {
    ok: true,
    cards,
    fetchedAt,
  };
}

function normalizeMovieGroups(movies: TohoMovie[]): MovieGroup[] {
  const groups = new Map<string, MovieGroup>();

  for (const movie of movies) {
    const mcode = movie.mcode || movie.code;
    if (!mcode) continue;

    let group = groups.get(mcode);
    if (!group) {
      group = {
        mcode,
        rawEnglishLabels: new Set(),
        sourceLabels: new Set(),
        runtimeMinutes: null,
        rating: null,
        thumbnail: null,
        showtimes: [],
      };
      groups.set(mcode, group);
    }

    if (movie.ename) group.rawEnglishLabels.add(toHalfWidth(movie.ename));
    if (movie.name) group.sourceLabels.add(movie.name);
    group.runtimeMinutes ??= typeof movie.hours === "number" ? movie.hours : null;
    group.rating ??= ratingLabel(movie.ratingCd);
    group.thumbnail ??= normalizeThumbnail(movie.thumbnail);

    const language = classifyLanguage(movie.ename ?? "", movie.name ?? "");
    const rowFormats = extractFormats(movie.ename ?? "", movie.name ?? "");

    for (const screen of movie.list ?? []) {
      const screenFormats = extractScreenFormats(screen);
      const formats = unique([...rowFormats, ...screenFormats]);
      const screenName = toHalfWidth(screen.ename || screen.name || "Screen");

      for (const item of screen.list ?? []) {
        if (!item.showingStart || item.code === 0) continue;

        const seatStatus = seatStatusCode(
          item.unsoldSeatInfo?.unsoldSeatStatus,
        );

        group.showtimes.push({
          start: normalizeTime(item.showingStart),
          end: item.showingEnd ? normalizeTime(item.showingEnd) : null,
          screen: screenName,
          formats,
          language,
          languageLabel: languageLabel(language),
          availability: toAvailability(seatStatus),
          availabilityLabel: seatStatusLabel(seatStatus),
          eventLabel: eventLabel(item.eventIcon),
        });
      }
    }
  }

  return Array.from(groups.values()).filter(
    (group) => group.showtimes.length > 0,
  );
}

async function getArtworkByMovieCode(
  runtime: TohoAdapterRuntime,
  groups: MovieGroup[],
): Promise<Map<string, string>> {
  const entries = await Promise.all(
    groups.map(async (group) => {
      const detailUrl = await fetchArtworkFromDetailPage(runtime, group.mcode);
      const artworkUrl =
        detailUrl ?? group.thumbnail ?? deterministicArtworkUrl(group.mcode);

      return [group.mcode, artworkUrl] as const;
    }),
  );

  return new Map(entries);
}

async function fetchArtworkFromDetailPage(
  runtime: TohoAdapterRuntime,
  mcode: string,
): Promise<string | null> {
  const params = new URLSearchParams({ sakuhin_cd: mcode });
  const html = await runtime.fetchOptionalText(
    `${TOHO_MOVIE_BASE}?${params}`,
    1_200,
  );

  if (!html) return null;

  const escaped = escapeRegExp(mcode);
  const match = html.match(
    new RegExp(
      `https?://[^"'<>\\s]+/images_net/movie/${escaped}/SAKUHIN${escaped}_[^"'<>\\s]+?\\.jpg`,
      "i",
    ),
  );

  return match?.[0].replace(/^http:/, "https:") ?? null;
}

function toMovieCard(
  group: MovieGroup,
  artworkByCode: Map<string, string>,
): MovieCard {
  const rawEnglishLabels = Array.from(group.rawEnglishLabels);
  const sourceLabels = Array.from(group.sourceLabels);

  return createMovieCard({
    sourceId: "toho",
    rawEnglishLabels,
    sourceLabels,
    artworkUrl: artworkByCode.get(group.mcode) ?? null,
    runtimeMinutes: group.runtimeMinutes,
    rating: group.rating,
    showtimes: group.showtimes,
  });
}

function toAvailability(status: SeatSalesStatusCode): ShowtimeAvailability {
  switch (status) {
    case "A":
    case "B":
      return "available";
    case "C":
      return "limited";
    case "D":
      return "soldOut";
    case "G":
      return "notSelling";
    default:
      return "unknown";
  }
}

function extractScreenFormats(screen: TohoScreen): string[] {
  const iconNames = [screen.iconNm1, screen.iconNm2, screen.iconNm3]
    .filter(Boolean)
    .join(" ");
  const facilities = (screen.facilities ?? [])
    .map((facility) => facility.name)
    .filter(Boolean)
    .join(" ");

  return extractFormats(`${iconNames} ${facilities}`, `${iconNames} ${facilities}`);
}

function ratingLabel(ratingCd: string | undefined): string | null {
  switch (ratingCd) {
    case "01":
      return "PG12";
    case "02":
      return "R15+";
    case "03":
      return "R18+";
    default:
      return null;
  }
}

function seatStatusCode(status: string | undefined): SeatSalesStatusCode {
  if (status === "A" || status === "B" || status === "C" || status === "D" || status === "G") {
    return status;
  }

  return "unknown";
}

function seatStatusLabel(status: SeatSalesStatusCode): string {
  switch (status) {
    case "A":
      return "A · Plenty";
    case "B":
      return "B · Some";
    case "C":
      return "C · Few";
    case "D":
      return "D · Sold out";
    case "G":
      return "G · Not selling";
    default:
      return "? · Unknown";
  }
}

function eventLabel(eventIcon: string | undefined): string | null {
  const filename = eventIcon?.split("/").at(-1);

  switch (filename) {
    case "schedule_ico02-1.gif":
      return "First day";
    case "schedule_ico02-3.gif":
      return "Late show";
    case "schedule_ico02-4.gif":
      return "Night show";
    case "schedule_ico02-5.gif":
    case "cal-icon-kaiin.gif":
      return "Member day";
    case "schedule_ico02-6.gif":
      return "TOHO Cinemas day";
    case "schedule_ico02-7.gif":
      return "Mamas club theater";
    case "schedule_ico02-8.gif":
      return "Special price";
    case "schedule_ico02-9.gif":
      return "Purchase limit";
    case "schedule_ico02-10.gif":
      return "Free seating";
    case "schedule_ico02-11.gif":
      return "Matinee";
    case "schedule_ico02-12.gif":
      return "Soiree";
    case "schedule_ico02-13.gif":
      return "au Monday";
    case "001":
      return "Baby club";
    default:
      return null;
  }
}

function normalizeThumbnail(thumbnail: string | undefined): string | null {
  if (!thumbnail) return null;
  if (thumbnail.startsWith("http://")) return thumbnail.replace("http://", "https://");
  if (thumbnail.startsWith("https://")) return thumbnail;
  return `https://www.tohotheater.jp${thumbnail.startsWith("/") ? "" : "/"}${thumbnail}`;
}

function deterministicArtworkUrl(mcode: string): string {
  return `${TOHO_IMAGE_BASE}/${mcode}/SAKUHIN${mcode}_1.jpg`;
}

function unixSeconds(now: Date): string {
  return Math.floor(now.getTime() / 1000).toString();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
