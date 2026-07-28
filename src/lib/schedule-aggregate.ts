import { IMAX_CAPABLE_CINEMAS, TOKYO_CINEMAS, type Cinema } from "./cinemas";
import {
  type MovieCard,
  type ScheduleResult,
  type Showtime,
  getSchedule,
  isImaxScreening,
} from "./schedules";
import { earliestMinutes } from "./schedule-model";
import {
  type CinemaMovieCard,
  findMovieIdentityGroup,
  groupMovieIdentities,
} from "./movie-identity-groups";

export type CinemaScheduleFailure = {
  cinema: Cinema;
  error: string;
};

export type EnglishWatchableMovie = {
  id: string;
  title: string;
  artworkUrl: string | null;
};

export type EnglishWatchableMoviesResult = {
  movies: EnglishWatchableMovie[];
  failedCinemas: CinemaScheduleFailure[];
};

export type MovieProjectionCinema = {
  cinema: Cinema;
  card: MovieCard;
  englishShowtimes: Showtime[];
  otherShowtimes: Showtime[];
};

export type MovieProjectionResult = {
  movie: EnglishWatchableMovie | null;
  cinemas: MovieProjectionCinema[];
  failedCinemas: CinemaScheduleFailure[];
};

export type ImaxAvailableMovieCinema = {
  cinema: Cinema;
  card: MovieCard;
  englishShowtimes: Showtime[];
  otherShowtimes: Showtime[];
};

export type ImaxAvailableMovie = {
  id: string;
  title: string;
  artworkUrl: string | null;
  runtimeMinutes: number | null;
  rating: string | null;
  cinemas: ImaxAvailableMovieCinema[];
};

export type ImaxAvailableMoviesResult = {
  movies: ImaxAvailableMovie[];
  failedCinemas: CinemaScheduleFailure[];
};

export type LoadedCinemaSchedule = {
  cinema: Cinema;
  cards: MovieCard[];
};

export type MultiCinemaScheduleResult = {
  loaded: LoadedCinemaSchedule[];
  failedCinemas: CinemaScheduleFailure[];
};

type LanguageShowtimeBuckets = {
  englishShowtimes: Showtime[];
  otherShowtimes: Showtime[];
};

export async function getEnglishWatchableMovies(
  selectedDate: string,
): Promise<EnglishWatchableMoviesResult> {
  const schedules = await getCinemaSchedules(selectedDate);
  const movies = groupMovieIdentities(
    cinemaMovieCards(schedules.loaded).filter(({ card }) =>
      card.showtimes.some((showtime) => showtime.language === "english"),
    ),
  ).map((movie) => ({
    ...movie,
    earliestEnglishMinutes: earliestMinutes(
      movie.members.flatMap(({ card }) =>
        card.showtimes.filter((showtime) => showtime.language === "english"),
      ),
    ),
  }));

  return {
    movies: movies
      .sort((a, b) => {
        const time = a.earliestEnglishMinutes - b.earliestEnglishMinutes;
        if (time !== 0) return time;
        return a.title.localeCompare(b.title);
      })
      .map((movie) => ({
        id: movie.id,
        title: movie.title,
        artworkUrl: movie.artworkUrl,
      })),
    failedCinemas: schedules.failedCinemas,
  };
}

export async function getImaxAvailableMovies(
  selectedDate: string,
): Promise<ImaxAvailableMoviesResult> {
  const schedules = await getCinemaSchedules(
    selectedDate,
    IMAX_CAPABLE_CINEMAS,
  );
  const movies = groupMovieIdentities(
    cinemaMovieCards(schedules.loaded).filter(({ card }) =>
      card.showtimes.some(isImaxScreening),
    ),
  ).map((movie) => {
    const cinemas = movie.members.map(({ cinema, card }) => {
      const { englishShowtimes, otherShowtimes } = splitEnglishShowtimes(
        card.showtimes.filter(isImaxScreening),
      );

      return { cinema, card, englishShowtimes, otherShowtimes };
    });

    return {
      ...movie,
      cinemas,
      earliestImaxMinutes: earliestMinutes(
        cinemas.flatMap(({ englishShowtimes, otherShowtimes }) => [
          ...englishShowtimes,
          ...otherShowtimes,
        ]),
      ),
    };
  });

  return {
    movies: movies
      .sort((a, b) => {
        const time = a.earliestImaxMinutes - b.earliestImaxMinutes;
        if (time !== 0) return time;
        return a.title.localeCompare(b.title);
      })
      .map((movie) => ({
        id: movie.id,
        title: movie.title,
        artworkUrl: movie.artworkUrl,
        runtimeMinutes: movie.runtimeMinutes,
        rating: movie.rating,
        cinemas: movie.cinemas.sort(compareImaxMovieCinemas),
      })),
    failedCinemas: schedules.failedCinemas,
  };
}

export async function getMovieProjectionList(
  movieId: string,
  selectedDate: string,
): Promise<MovieProjectionResult> {
  const schedules = await getCinemaSchedules(selectedDate);
  const movie = findMovieIdentityGroup(
    cinemaMovieCards(schedules.loaded),
    movieId,
  );

  if (!movie) {
    return {
      movie: null,
      cinemas: [],
      failedCinemas: schedules.failedCinemas,
    };
  }

  const cinemas = movie.members.map(({ cinema, card }) => {
    const { englishShowtimes, otherShowtimes } =
      splitEnglishShowtimes(card.showtimes);

    return { cinema, card, englishShowtimes, otherShowtimes };
  });

  return {
    movie: {
      id: movie.id,
      title: movie.title,
      artworkUrl: movie.artworkUrl,
    },
    cinemas: cinemas.sort(compareProjectionCinemas),
    failedCinemas: schedules.failedCinemas,
  };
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

function compareProjectionCinemas(
  a: MovieProjectionCinema,
  b: MovieProjectionCinema,
): number {
  const aHasEnglish = a.englishShowtimes.length > 0;
  const bHasEnglish = b.englishShowtimes.length > 0;

  if (aHasEnglish !== bHasEnglish) return aHasEnglish ? -1 : 1;

  const aTime = earliestMinutes(
    aHasEnglish ? a.englishShowtimes : a.card.showtimes,
  );
  const bTime = earliestMinutes(
    bHasEnglish ? b.englishShowtimes : b.card.showtimes,
  );

  if (aTime !== bTime) return aTime - bTime;
  return a.cinema.name.localeCompare(b.cinema.name);
}

function compareImaxMovieCinemas(
  a: ImaxAvailableMovieCinema,
  b: ImaxAvailableMovieCinema,
): number {
  const aTime = earliestMinutes([...a.englishShowtimes, ...a.otherShowtimes]);
  const bTime = earliestMinutes([...b.englishShowtimes, ...b.otherShowtimes]);

  if (aTime !== bTime) return aTime - bTime;
  return a.cinema.name.localeCompare(b.cinema.name);
}

function splitEnglishShowtimes(
  showtimes: Showtime[],
): LanguageShowtimeBuckets {
  const englishShowtimes = showtimes.filter(
    (showtime) => showtime.language === "english",
  );
  const otherShowtimes = showtimes.filter(
    (showtime) => showtime.language !== "english",
  );

  return { englishShowtimes, otherShowtimes };
}

function cinemaMovieCards(
  schedules: LoadedCinemaSchedule[],
): CinemaMovieCard[] {
  return schedules.flatMap(({ cinema, cards }) =>
    cards.map((card) => ({ cinema, card })),
  );
}
