import { unstable_cache } from "next/cache";
import type { CinemaSlugFor } from "./cinemas";
import {
  type PlanningDay,
  type SourcePlanningDay,
  createPlanningWindow,
} from "./planning-window";
import {
  SOURCE_CACHE_SECONDS,
  type LanguageRank,
  type MovieCard,
  type ScheduleResult,
  type Showtime,
  type ShowtimeAvailability,
  compactDateToDate,
  createMovieCard,
  dateToCompactDate,
  extractFormats,
  hidePastShowtimes,
  languageLabel,
  normalizeTime,
  sortMovieCards,
  unique,
} from "./schedule-model";
import {
  fetchTextWithTimeout,
  htmlText,
} from "./source-adapter-support";

const EIGA_BASE = "https://eiga.com";
const EIGA_SCREEN_LABEL = "Screen not listed";

type EigaCinemaConfig = {
  theaterPath: string;
};

const EIGA_CINEMA_CONFIGS = {
  "grand-cinema-sunshine": { theaterPath: "/theater/13/130501/3291/" },
  "109-premium-shinjuku": { theaterPath: "/theater/13/130201/3318/" },
  "united-cinemas-toyosu": { theaterPath: "/theater/13/130708/3079/" },
  "cinema-sunshine-heiwajima": { theaterPath: "/theater/13/130704/3077/" },
  "109-futakotamagawa": { theaterPath: "/theater/13/130615/3264/" },
  "bunkamura-le-cinema": { theaterPath: "/theater/13/130301/3321/" },
  "human-trust-shibuya": { theaterPath: "/theater/13/130301/3042/" },
  "image-forum": { theaterPath: "/theater/13/130301/3028/" },
  "eurospace": { theaterPath: "/theater/13/130301/3044/" },
  "cinema-vera": { theaterPath: "/theater/13/130301/3298/" },
  "cine-quinto": { theaterPath: "/theater/13/130301/3283/" },
  "white-cine-quinto": { theaterPath: "/theater/13/130301/3295/" },
  "shibuya-humax": { theaterPath: "/theater/13/130301/3041/" },
  "yebisu-garden-cinema": { theaterPath: "/theater/13/130608/3261/" },
  "shinjuku-musashinokan": { theaterPath: "/theater/13/130201/3026/" },
  "theatre-shinjuku": { theaterPath: "/theater/13/130201/3022/" },
  "cinemart-shinjuku": { theaterPath: "/theater/13/130201/3020/" },
  "ks-cinema": { theaterPath: "/theater/13/130201/3018/" },
  "kino-cinema-shinjuku": { theaterPath: "/theater/13/130201/3322/" },
  "human-trust-yurakucho": { theaterPath: "/theater/13/130102/3004/" },
  "kadokawa-yurakucho": { theaterPath: "/theater/13/130102/3248/" },
  "cine-switch-ginza": { theaterPath: "/theater/13/130101/3005/" },
  "shin-bungeiza": { theaterPath: "/theater/13/130501/3055/" },
  "cinema-rosa": { theaterPath: "/theater/13/130501/3052/" },
  "pole-pole-higashi-nakano": { theaterPath: "/theater/13/130612/3292/" },
  "stranger": { theaterPath: "/theater/13/130718/3319/" },
  "meguro-cinema": { theaterPath: "/theater/13/130609/3069/" },
  "waseda-shochiku": { theaterPath: "/theater/13/130611/3071/" },
  "laputa-asagaya": { theaterPath: "/theater/13/130610/3070/" },
  "uplink-kichijoji": { theaterPath: "/theater/13/130809/3285/" },
  "osaka-station-city-cinema": { theaterPath: "/theater/27/270102/5117/" },
  "namba-parks-cinema": { theaterPath: "/theater/27/270103/5025/" },
  "109-osaka-expocity": { theaterPath: "/theater/27/271401/5070/" },
  "theatre-umeda": { theaterPath: "/theater/27/270102/5034/" },
  "kino-cinema-shinsaibashi": { theaterPath: "/theater/27/270105/5131/" },
  "cine-nouveau": { theaterPath: "/theater/27/270106/5042/" },
  "cine-nouveau-x": { theaterPath: "/theater/27/270106/5220/" },
  "seventh-art-theater": { theaterPath: "/theater/27/270108/5027/" },
  "theater-seven": { theaterPath: "/theater/27/270108/5079/" },
  "kyoto-cinema": { theaterPath: "/theater/26/260104/5014/" },
  "uplink-kyoto": { theaterPath: "/theater/26/260107/5127/" },
  "demachiza": { theaterPath: "/theater/26/260106/5125/" },
  "aeon-cinema-kyoto-katsuragawa": { theaterPath: "/theater/26/260105/5113/" },
  "109-hat-kobe": { theaterPath: "/theater/28/280101/5071/" },
  "os-cinemas-mint-kobe": { theaterPath: "/theater/28/280102/5072/" },
  "kino-cinema-kobe-kokusai": { theaterPath: "/theater/28/280102/5225/" },
  "os-cinemas-kobe-harborland": { theaterPath: "/theater/28/280104/5120/" },
  "cine-libre-kobe": { theaterPath: "/theater/28/280107/5077/" },
  "motomachi-eigakan": { theaterPath: "/theater/28/280107/5119/" },
  "tsukaguchi-sun-sun-theater": { theaterPath: "/theater/28/280202/5083/" },
  "earth-cinemas-himeji": { theaterPath: "/theater/28/280401/5122/" },
} satisfies Record<CinemaSlugFor<"eiga">, EigaCinemaConfig>;

function eigaCinemaConfig(cinemaSlug: string): EigaCinemaConfig {
  const config = (
    EIGA_CINEMA_CONFIGS as Partial<Record<string, EigaCinemaConfig>>
  )[cinemaSlug];

  if (!config) {
    throw new Error(`eiga.com has no provider configuration for Cinema ${cinemaSlug}.`);
  }

  return config;
}

type EigaMovieDetail = {
  originalTitle: string | null;
  runtimeMinutes: number | null;
};

type ParsedEigaMovie = {
  providerMovieId: string;
  sourceLabel: string;
  runtimeMinutes: number | null;
  rating: string | null;
  artworkUrl: string | null;
  rawShowtimes: RawEigaShowtime[];
};

type RawEigaShowtime = Omit<Showtime, "end" | "languageLabel"> & {
  explicitEnd: string | null;
};

export async function getPlanningDays(
  cinemaSlug: string,
): Promise<PlanningDay[]> {
  const config = eigaCinemaConfig(cinemaSlug);
  try {
    const sourceDays = await getCachedPlanningDays(config.theaterPath);

    if (sourceDays.length === 0) throw new Error("eiga.com returned no planning days.");
    return createPlanningWindow(sourceDays, new Date());
  } catch {
    return createPlanningWindow(undefined, new Date());
  }
}

const getCachedPlanningDays = unstable_cache(
  async (theaterPath: string): Promise<SourcePlanningDay[]> => {
    const html = await fetchEigaText(eigaUrl(theaterPath), 8_000);
    return parsePlanningDays(html);
  },
  ["eiga-planning-days-v1"],
  { revalidate: SOURCE_CACHE_SECONDS },
);

export async function getSchedule(
  cinemaSlug: string,
  selectedDate: string,
): Promise<ScheduleResult> {
  const config = eigaCinemaConfig(cinemaSlug);
  try {
    const schedule = await getCachedScheduleSnapshot(
      config.theaterPath,
      selectedDate,
    );

    return hidePastShowtimes(schedule, selectedDate, new Date());
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not fetch live eiga.com showtimes right now.",
      fetchedAt: new Date().toISOString(),
    };
  }
}

const getCachedScheduleSnapshot = unstable_cache(
  async (
    theaterPath: string,
    selectedDate: string,
  ): Promise<Extract<ScheduleResult, { ok: true }>> => {
    const fetchedAt = new Date().toISOString();
    const html = await fetchEigaText(eigaUrl(theaterPath), 10_000);

    return {
      ok: true,
      cards: sortMovieCards(await parseMovieCards(html, selectedDate)),
      fetchedAt,
    };
  },
  ["eiga-schedule-snapshot-v2"],
  { revalidate: SOURCE_CACHE_SECONDS },
);

const getCachedMovieDetail = unstable_cache(
  async (providerMovieId: string): Promise<EigaMovieDetail> => {
    const html = await fetchEigaText(
      `${EIGA_BASE}/movie/${providerMovieId}/`,
      8_000,
    );
    return parseMovieDetail(html);
  },
  ["eiga-movie-detail-v1"],
  { revalidate: SOURCE_CACHE_SECONDS },
);

function parsePlanningDays(html: string): SourcePlanningDay[] {
  const dates = new Set<string>();

  for (const match of html.matchAll(/<option[^>]*value="(\d{8})"[^>]*>/g)) {
    dates.add(compactDateToDate(match[1]));
  }

  if (dates.size === 0) {
    for (const match of html.matchAll(/<td[^>]*data-date="(\d{8})"[^>]*>/g)) {
      dates.add(compactDateToDate(match[1]));
    }
  }

  return Array.from(dates)
    .sort()
    .map((date) => ({ date, selectable: true }));
}

async function parseMovieCards(
  html: string,
  selectedDate: string,
): Promise<MovieCard[]> {
  const compactDate = dateToCompactDate(selectedDate);
  const movies = parseMovieSections(html, compactDate).filter(
    (movie) => movie.rawShowtimes.length > 0,
  );

  return Promise.all(movies.map(toMovieCard));
}

function parseMovieSections(
  html: string,
  compactDate: string,
): ParsedEigaMovie[] {
  const movies: ParsedEigaMovie[] = [];
  const sectionRegex =
    /<section\s+id="m(\d+)"[^>]*data-title="([^"]*)"[^>]*>[\s\S]*?(?=<section\s+id="m\d+"|<div class="notice-bottom-timetable"|<\/main>|$)/g;

  for (const match of html.matchAll(sectionRegex)) {
    const [section, providerMovieId, encodedTitle] = match;
    const sourceLabel = htmlText(encodedTitle);
    const runtimeMinutes = parseRuntimeMinutes(section);
    const rawShowtimes = parseSectionShowtimes(section, compactDate);

    movies.push({
      providerMovieId,
      sourceLabel,
      runtimeMinutes,
      rating: parseRating(section),
      artworkUrl: normalizeUrl(
        section.match(/<img[^>]+src="([^"]+)"[^>]*>/)?.[1] ?? null,
      ),
      rawShowtimes,
    });
  }

  return movies;
}

function parseSectionShowtimes(
  section: string,
  compactDate: string,
): RawEigaShowtime[] {
  const showtimes: RawEigaShowtime[] = [];
  const scheduleRegex =
    /<div class="movie-schedule"[^>]*>[\s\S]*?(?=<div class="movie-schedule"|<div class="more-schedule"|<\/section>|$)/g;

  for (const match of section.matchAll(scheduleRegex)) {
    const scheduleBlock = match[0];
    const typeLabels = parseTypeLabels(scheduleBlock);
    const language = classifyEigaLanguage(typeLabels);
    const formats = parseFormats(typeLabels);
    const cell = scheduleBlock.match(
      new RegExp(`<td[^>]*data-date="${compactDate}"[^>]*>([\\s\\S]*?)<\\/td>`),
    )?.[1];

    if (!cell) continue;
    showtimes.push(...parseShowtimeCell(cell, formats, language));
  }

  return showtimes;
}

function parseShowtimeCell(
  cell: string,
  formats: string[],
  language: LanguageRank,
): RawEigaShowtime[] {
  const showtimes: RawEigaShowtime[] = [];

  for (const match of cell.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const [, attributes, content] = match;
    const parsedTime = parseShowtimeText(content);
    if (!parsedTime) continue;

    const className = attr(attributes, "class") ?? "";
    const availability = eigaAvailability(className);

    showtimes.push({
      start: parsedTime.start,
      explicitEnd: parsedTime.end,
      screen: EIGA_SCREEN_LABEL,
      formats,
      language,
      availability,
      availabilityLabel: eigaAvailabilityLabel(className, availability),
      eventLabel: null,
    });
  }

  for (const match of cell.matchAll(
    /<span>\s*(\d{1,2}:\d{2})([\s\S]*?)<\/span>/g,
  )) {
    const parsedTime = parseShowtimeText(match[0]);
    if (!parsedTime) continue;

    showtimes.push({
      start: parsedTime.start,
      explicitEnd: parsedTime.end,
      screen: EIGA_SCREEN_LABEL,
      formats,
      language,
      availability: "unknown",
      availabilityLabel: "Unknown",
      eventLabel: null,
    });
  }

  return showtimes;
}

async function toMovieCard(movie: ParsedEigaMovie): Promise<MovieCard> {
  const needsDetail =
    movie.rawShowtimes.some((showtime) => showtime.language === "english") ||
    movie.runtimeMinutes === null;
  const detail = needsDetail
    ? await getCachedMovieDetail(movie.providerMovieId)
    : null;
  const rawEnglishLabels = detail?.originalTitle ? [detail.originalTitle] : [];
  const sourceLabels = [movie.sourceLabel];
  const runtimeMinutes = movie.runtimeMinutes ?? detail?.runtimeMinutes ?? null;
  const showtimes = movie.rawShowtimes.map((showtime) => {
    const language = resolvedEigaLanguage(
      showtime.language,
      movie.sourceLabel,
      detail,
    );

    return {
      ...showtime,
      end: showtime.explicitEnd ?? computedEnd(showtime.start, runtimeMinutes),
      language,
      languageLabel: languageLabel(language),
    };
  });

  return createMovieCard({
    sourceId: "eiga",
    rawEnglishLabels,
    sourceLabels,
    artworkUrl: movie.artworkUrl,
    runtimeMinutes,
    rating: movie.rating,
    showtimes,
  });
}

function parseTypeLabels(block: string): string[] {
  const match = block.match(/<div class="movie-type">([\s\S]*?)<\/div>/);
  if (!match) return [];

  return Array.from(match[1].matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g))
    .map((span) => htmlText(span[1]))
    .filter(Boolean);
}

function parseFormats(typeLabels: string[]): string[] {
  const typeText = typeLabels.join(" ");
  return unique(extractFormats(typeText, typeText));
}

function classifyEigaLanguage(typeLabels: string[]): LanguageRank {
  const typeText = typeLabels.join(" ");
  if (/字幕/.test(typeText)) return "english";
  return "japanese";
}

function resolvedEigaLanguage(
  language: LanguageRank,
  sourceLabel: string,
  detail: EigaMovieDetail | null,
): LanguageRank {
  if (language !== "english") return language;
  if (detail?.originalTitle) return language;
  if (!hasJapaneseScript(sourceLabel)) return language;

  return "japanese";
}

function hasJapaneseScript(value: string): boolean {
  return /[\u3040-\u30ff\u3400-\u9fff]/.test(value);
}

function parseShowtimeText(html: string): { start: string; end: string | null } | null {
  const text = htmlText(html);
  const match = text.match(/(\d{1,2}:\d{2})(?:\s*[～~-]\s*(\d{1,2}:\d{2}))?/);
  if (!match) return null;

  return {
    start: normalizeTime(match[1]),
    end: match[2] ? normalizeTime(match[2]) : null,
  };
}

function parseMovieDetail(html: string): EigaMovieDetail {
  const dataBlock = html.match(/<p class="data">([\s\S]*?)<\/p>/)?.[1] ?? "";
  const originalTitle =
    htmlText(dataBlock.match(/原題または英題：([\s\S]*?)(?:<br\s*\/?>|$)/)?.[1] ?? "") ||
    null;

  return {
    originalTitle,
    runtimeMinutes: parseRuntimeMinutes(dataBlock),
  };
}

function parseRuntimeMinutes(html: string): number | null {
  const match = htmlText(html).match(/(\d+)\s*分/);
  return match ? Number(match[1]) : null;
}

function parseRating(html: string): string | null {
  const dataBlock = html.match(/<p class="data">([\s\S]*?)<\/p>/)?.[1] ?? "";
  const spans = Array.from(dataBlock.matchAll(/<span>([\s\S]*?)<\/span>/g)).map(
    (match) => htmlText(match[1]),
  );
  const rating = spans.find((span) => /^(G|PG12|R15\+|R18\+)$/.test(span));
  return rating ?? null;
}

function computedEnd(start: string, runtimeMinutes: number | null): string | null {
  if (!runtimeMinutes) return null;

  const [hour = 0, minute = 0] = start.split(":").map(Number);
  const totalMinutes = hour * 60 + minute + runtimeMinutes;
  const endHour = Math.floor(totalMinutes / 60);
  const endMinute = totalMinutes % 60;
  return `${endHour}:${String(endMinute).padStart(2, "0")}`;
}

function eigaAvailability(className: string): ShowtimeAvailability {
  if (/\bticket2\b|\bticket3\b/.test(className)) return "available";
  if (/\bticket4\b/.test(className)) return "limited";
  if (/\bticket5\b/.test(className)) return "soldOut";
  if (/\bticket6\b|\bticket7\b/.test(className)) return "notSelling";
  return "unknown";
}

function eigaAvailabilityLabel(
  className: string,
  fallback: ShowtimeAvailability,
): string {
  if (/\bticket1\b/.test(className)) return "残席未定";
  if (/\bticket2\b/.test(className)) return "余裕あり";
  if (/\bticket3\b/.test(className)) return "あり";
  if (/\bticket4\b/.test(className)) return "残りわずか";
  if (/\bticket5\b/.test(className)) return "残席なし";
  if (/\bticket6\b/.test(className)) return "販売期間外";
  if (/\bticket7\b/.test(className)) return "販売終了";
  return fallback === "unknown" ? "Unknown" : fallback;
}

async function fetchEigaText(url: string, timeoutMs: number): Promise<string> {
  return fetchTextWithTimeout(url, {
    timeoutMs,
    init: {
      headers: {
        "user-agent": "EasyToho/0.1 (+https://eiga.com schedule adapter)",
      },
    },
    errorMessage: (response, requestUrl) =>
      `eiga.com returned ${response.status} for ${requestUrl}`,
  });
}

function eigaUrl(path: string): string {
  return path.startsWith("http") ? path : `${EIGA_BASE}${path}`;
}

function normalizeUrl(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("//")) return `https:${value}`;
  if (value.startsWith("/")) return `${EIGA_BASE}${value}`;
  return value;
}

function attr(attributes: string, name: string): string | null {
  return (
    attributes.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ??
    attributes.match(new RegExp(`\\b${name}='([^']*)'`))?.[1] ??
    null
  );
}
