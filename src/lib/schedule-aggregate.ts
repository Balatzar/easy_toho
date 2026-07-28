import { IMAX_CAPABLE_CINEMAS, type Cinema } from "./cinemas";
import {
  type CinemaScheduleFailure,
  type LoadedCinemaSchedule,
  type MovieCard,
  type Showtime,
  getCinemaSchedules,
  isImaxScreening,
} from "./schedules";
import { earliestMinutes } from "./schedule-model";
import {
  type CinemaMovieCard,
  findMovieIdentityGroup,
  groupMovieIdentities,
} from "./movie-identity-groups";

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
