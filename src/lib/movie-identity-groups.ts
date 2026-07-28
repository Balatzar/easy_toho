import type { Cinema } from "./cinemas.ts";
import {
  type MovieCard,
  sameMovieIdentity,
} from "./schedule-model.ts";

export type CinemaMovieCard = {
  cinema: Cinema;
  card: MovieCard;
};

export type MovieIdentityGroup = {
  id: string;
  title: string;
  artworkUrl: string | null;
  runtimeMinutes: number | null;
  rating: string | null;
  rawEnglishLabels: string[];
  members: CinemaMovieCard[];
};

export function groupMovieIdentities(
  entries: CinemaMovieCard[],
): MovieIdentityGroup[] {
  const groups: MovieIdentityGroup[] = [];

  for (const entry of entries) {
    const group = groups.find((candidate) =>
      sameMovieIdentity(candidate, entry.card),
    );

    if (group) {
      mergeMovieIdentityGroup(group, entry);
    } else {
      groups.push(createMovieIdentityGroup(entry));
    }
  }

  return groups;
}

export function findMovieIdentityGroup(
  entries: CinemaMovieCard[],
  movieId: string,
): MovieIdentityGroup | null {
  return (
    groupMovieIdentities(entries).find((group) =>
      group.members.some((entry) => entry.card.id === movieId),
    ) ?? null
  );
}

function createMovieIdentityGroup(
  entry: CinemaMovieCard,
): MovieIdentityGroup {
  const { card } = entry;

  return {
    id: card.id,
    title: card.title,
    artworkUrl: card.artworkUrl,
    runtimeMinutes: card.runtimeMinutes,
    rating: card.rating,
    rawEnglishLabels: card.rawEnglishLabels,
    members: [entry],
  };
}

function mergeMovieIdentityGroup(
  group: MovieIdentityGroup,
  entry: CinemaMovieCard,
): void {
  const { card } = entry;

  if (card.title.length < group.title.length) group.title = card.title;
  group.artworkUrl ??= card.artworkUrl;
  group.runtimeMinutes ??= card.runtimeMinutes;
  group.rating ??= card.rating;
  group.members.push(entry);
}
