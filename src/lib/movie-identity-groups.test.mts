import assert from "node:assert/strict";
import test from "node:test";

import type { Cinema } from "./cinemas.ts";
import {
  type CinemaMovieCard,
  findMovieIdentityGroup,
  groupMovieIdentities,
} from "./movie-identity-groups.ts";
import type { MovieCard } from "./schedule-model.ts";

test("groups cross-source Movie Cards and reconciles canonical metadata", () => {
  const toho = cinema("toho", "TOHO Cinemas");
  const smt = cinema("smt", "SMT Cinemas");
  const entries = [
    cinemaMovieCard(toho, {
      id: "dune-2-runtime-unknown",
      title: "Dune Part Two",
      rawEnglishLabels: ["DUNE 2 / SUB"],
      runtimeMinutes: null,
    }),
    cinemaMovieCard(smt, {
      id: "dune-2-166m",
      title: "Dune 2",
      rawEnglishLabels: ["IMAX DUNE 2 / SUB"],
      artworkUrl: "https://example.com/dune.jpg",
      runtimeMinutes: 166,
      rating: "PG12",
    }),
  ];
  const originalEntries = structuredClone(entries);

  const groups = groupMovieIdentities(entries);

  assert.deepEqual(entries, originalEntries);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0], {
    id: "dune-2-runtime-unknown",
    title: "Dune 2",
    artworkUrl: "https://example.com/dune.jpg",
    runtimeMinutes: 166,
    rating: "PG12",
    rawEnglishLabels: ["DUNE 2 / SUB"],
    members: entries,
  });
});

test("keeps four-minute runtime differences and Unmatched Movies separate", () => {
  const toho = cinema("toho", "TOHO Cinemas");
  const eiga = cinema("eiga", "eiga.com");
  const entries = [
    cinemaMovieCard(toho, {
      id: "encore-90m",
      title: "Encore",
      rawEnglishLabels: ["ENCORE / SUB"],
      runtimeMinutes: 90,
    }),
    cinemaMovieCard(eiga, {
      id: "encore-94m",
      title: "Encore",
      rawEnglishLabels: ["ENCORE"],
      runtimeMinutes: 94,
    }),
    cinemaMovieCard(toho, {
      id: "unmatched-toho-film-runtime-unknown",
      title: "映画",
      rawEnglishLabels: [],
      runtimeMinutes: null,
    }),
    cinemaMovieCard(eiga, {
      id: "unmatched-eiga-film-runtime-unknown",
      title: "映画",
      rawEnglishLabels: [],
      runtimeMinutes: null,
    }),
  ];

  const groups = groupMovieIdentities(entries);

  assert.deepEqual(
    groups.map((group) => group.members.map((member) => member.card.id)),
    entries.map((entry) => [entry.card.id]),
  );
});

test("groups exact Movie Identity ids without English labels", () => {
  const toho = cinema("toho", "TOHO Cinemas");
  const entries = [
    cinemaMovieCard(toho, {
      id: "unmatched-toho-same-film-90m",
      title: "同じ映画（特別上映）",
      rawEnglishLabels: [],
      runtimeMinutes: 90,
    }),
    cinemaMovieCard(toho, {
      id: "unmatched-toho-same-film-90m",
      title: "同じ映画",
      rawEnglishLabels: [],
      runtimeMinutes: 90,
    }),
  ];

  const groups = groupMovieIdentities(entries);

  assert.equal(groups.length, 1);
  assert.equal(groups[0]?.title, "同じ映画");
  assert.deepEqual(groups[0]?.members, entries);
});

test("resolves a Movie Projection List from one conservative identity group", () => {
  const toho = cinema("toho", "TOHO Cinemas");
  const entries = [100, 103, 106].map((runtimeMinutes) =>
    cinemaMovieCard(toho, {
      id: `runtime-chain-${runtimeMinutes}m`,
      title: "Runtime Chain",
      rawEnglishLabels: ["RUNTIME CHAIN / SUB"],
      runtimeMinutes,
    }),
  );

  const groups = groupMovieIdentities(entries);
  const requested = findMovieIdentityGroup(entries, "runtime-chain-103m");

  assert.deepEqual(
    groups.map((group) => group.members.map((member) => member.card.id)),
    [
      ["runtime-chain-100m", "runtime-chain-103m"],
      ["runtime-chain-106m"],
    ],
  );
  assert.deepEqual(
    requested?.members.map((member) => member.card.id),
    ["runtime-chain-100m", "runtime-chain-103m"],
  );
  assert.deepEqual(
    findMovieIdentityGroup(entries, "runtime-chain-106m")?.members.map(
      (member) => member.card.id,
    ),
    ["runtime-chain-106m"],
  );
  assert.equal(findMovieIdentityGroup(entries, "missing"), null);
});

function cinema(sourceId: Cinema["source"]["id"], sourceName: string): Cinema {
  return {
    slug: `${sourceId}-cinema`,
    name: `${sourceName} Cinema`,
    area: "Tokyo",
    prefecture: "Tokyo",
    regionId: "tokyo",
    coordinates: { lat: 35.68, lng: 139.76 },
    imax: null,
    source: { id: sourceId, name: sourceName },
  };
}

function cinemaMovieCard(
  cinema: Cinema,
  card: Partial<MovieCard> &
    Pick<MovieCard, "id" | "title" | "rawEnglishLabels" | "runtimeMinutes">,
): CinemaMovieCard {
  return {
    cinema,
    card: {
      sourceLabels: [],
      artworkUrl: null,
      rating: null,
      language: "english",
      showtimes: [],
      ...card,
    },
  };
}
