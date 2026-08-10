import {
  earliestMinutes,
  type Showtime,
} from "./schedule-model.ts";

type ImaxMovieOrderCandidate = {
  title: string;
  cinemas: Array<{
    englishShowtimes: Showtime[];
    otherShowtimes: Showtime[];
  }>;
};

export function sortImaxAvailableMovies<
  Movie extends ImaxMovieOrderCandidate,
>(movies: readonly Movie[]): Movie[] {
  return [...movies].sort((a, b) => {
    const englishPriority = Number(hasEnglishShowtime(b)) -
      Number(hasEnglishShowtime(a));
    if (englishPriority !== 0) return englishPriority;

    const time = earliestMovieMinutes(a) - earliestMovieMinutes(b);
    if (time !== 0) return time;

    return a.title.localeCompare(b.title);
  });
}

function hasEnglishShowtime(movie: ImaxMovieOrderCandidate): boolean {
  return movie.cinemas.some((cinema) => cinema.englishShowtimes.length > 0);
}

function earliestMovieMinutes(movie: ImaxMovieOrderCandidate): number {
  return earliestMinutes(
    movie.cinemas.flatMap(({ englishShowtimes, otherShowtimes }) => [
      ...englishShowtimes,
      ...otherShowtimes,
    ]),
  );
}
