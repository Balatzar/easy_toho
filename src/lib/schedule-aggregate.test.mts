import assert from "node:assert/strict";
import test from "node:test";

import type { Cinema } from "./cinemas.ts";
import type { ImaxAvailableMovie } from "./schedule-aggregate.ts";
import { sortImaxAvailableMovies } from "./imax-movie-order.ts";
import type { MovieCard, Showtime } from "./schedule-model.ts";

test("prioritizes IMAX-Available Movies with English-Watchable Screenings", () => {
  const movies = [
    imaxMovie("Japanese first", "10:00", "japanese"),
    imaxMovie("English late", "21:00", "english"),
    imaxMovie("English early", "19:00", "english"),
  ];

  assert.deepEqual(
    sortImaxAvailableMovies(movies).map((movie) => movie.title),
    ["English early", "English late", "Japanese first"],
  );
});

function imaxMovie(
  title: string,
  start: string,
  language: Showtime["language"],
): ImaxAvailableMovie {
  const showtime: Showtime = {
    start,
    end: null,
    screen: "Screen 1",
    formats: ["IMAX"],
    language,
    languageLabel:
      language === "english" ? "English-watchable" : "Japanese",
    availability: "unknown",
    availabilityLabel: "Unknown",
    eventLabel: null,
  };
  const cinema: Cinema = {
    slug: "test-cinema",
    name: "Test Cinema",
    area: "Osaka",
    prefecture: "Osaka",
    regionId: "kansai",
    coordinates: { lat: 34.7, lng: 135.5 },
    imax: "imax",
    source: { id: "eiga", name: "eiga.com" },
  };
  const card: MovieCard = {
    id: title.toLowerCase().replaceAll(" ", "-"),
    title,
    sourceLabels: [],
    rawEnglishLabels: [],
    artworkUrl: null,
    runtimeMinutes: null,
    rating: null,
    language,
    showtimes: [showtime],
  };

  return {
    id: card.id,
    title,
    artworkUrl: null,
    runtimeMinutes: null,
    rating: null,
    cinemas: [
      {
        cinema,
        card,
        englishShowtimes: language === "english" ? [showtime] : [],
        otherShowtimes: language === "english" ? [] : [showtime],
      },
    ],
  };
}
