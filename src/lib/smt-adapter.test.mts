import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { createSmtAdapter } from "./smt-adapter-core.ts";

const FIXED_NOW = new Date("2026-07-28T03:00:00.000Z");
const PLANNING_FIXTURE = await fixture("shinjuku-planning-days.html");
const SCHEDULE_FIXTURE = await fixture("shinjuku-schedule-2026-07-28.html");

test("loads the SMT Planning Window through the Schedule Source interface", async () => {
  const harness = fixtureHarness();
  const adapter = createSmtAdapter(harness.runtime);

  const days = await adapter.getPlanningDays("shinjuku-piccadilly");
  const marunouchiDays = await adapter.getPlanningDays(
    "marunouchi-piccadilly",
  );

  assert.deepEqual(
    days.map(({ date, selectable, isToday }) => ({ date, selectable, isToday })),
    [
      { date: "2026-07-28", selectable: true, isToday: true },
      { date: "2026-07-29", selectable: true, isToday: false },
      { date: "2026-07-30", selectable: true, isToday: false },
      { date: "2026-07-31", selectable: true, isToday: false },
      { date: "2026-08-01", selectable: true, isToday: false },
      { date: "2026-08-02", selectable: true, isToday: false },
      { date: "2026-08-03", selectable: true, isToday: false },
    ],
  );
  assert.deepEqual(marunouchiDays, days);
  assert.deepEqual(harness.requests, [
    {
      url: "https://www.smt-cinema.com/html/site/pc/schedule/s0100_1051_schedule_daily_date_area.html",
      timeoutMs: 6_000,
    },
    {
      url: "https://www.smt-cinema.com/html/site/pc/schedule/s0100_1052_schedule_daily_date_area.html",
      timeoutMs: 6_000,
    },
  ]);
  assert.deepEqual(harness.cachePolicies, [
    { keyParts: ["smt-planning-days-v1"], revalidate: 3_600 },
    { keyParts: ["smt-schedule-snapshot-v2"], revalidate: 3_600 },
  ]);
});

test("normalizes a captured SMT Schedule Snapshot through one interface", async () => {
  const harness = fixtureHarness();
  const adapter = createSmtAdapter(harness.runtime);

  const result = await adapter.getSchedule(
    "shinjuku-piccadilly",
    "2026-07-28",
  );

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(
    result.cards.map((card) => ({
      id: card.id,
      title: card.title,
      artworkUrl: card.artworkUrl,
      runtimeMinutes: card.runtimeMinutes,
      rating: card.rating,
      language: card.language,
      showtimes: card.showtimes,
    })),
    [
      {
        id: "dead-mans-wire-105m",
        title: "Dead Man’s Wire",
        artworkUrl:
          "https://www.smt-cinema.com/movie_data/T0032086/T0032086_leafletimg_r_l.jpg",
        runtimeMinutes: 105,
        rating: null,
        language: "english",
        showtimes: [
          {
            start: "12:30",
            end: "14:25",
            screen: "シアター１０",
            formats: ["Subtitled"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "◎余裕あり",
            eventLabel: null,
          },
          {
            start: "17:15",
            end: "19:10",
            screen: "シアター１０",
            formats: ["Subtitled"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "◎余裕あり",
            eventLabel: null,
          },
        ],
      },
      {
        id: "the-presidents-cake-105m",
        title: "The President’s Cake",
        artworkUrl:
          "https://www.smt-cinema.com/movie_data/T0032128/T0032128_leafletimg_r_l.jpg",
        runtimeMinutes: 105,
        rating: "PG12",
        language: "english",
        showtimes: [
          {
            start: "19:40",
            end: "21:35",
            screen: "シアター９",
            formats: ["Subtitled"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "◎余裕あり",
            eventLabel: null,
          },
        ],
      },
      {
        id: "tillwemeetagain-on-thelilyhill-128m",
        title: "TillWeMeetAgain on theLilyHill",
        artworkUrl:
          "https://www.smt-cinema.com/movie_data/T0028783/T0028783_leafletimg_r_l.jpg",
        runtimeMinutes: 128,
        rating: null,
        language: "japanese",
        showtimes: [
          {
            start: "16:00",
            end: "18:30",
            screen: "シアター８",
            formats: [],
            language: "japanese",
            languageLabel: "Japanese",
            availability: "available",
            availabilityLabel: "◎余裕あり",
            eventLabel: "Special event",
          },
        ],
      },
    ],
  );
  assert.deepEqual(harness.requests, [
    {
      url: "https://www.smt-cinema.com/html/site/pc/schedule/s0100_1051_20260728_schedule_daily_movie_area.html",
      timeoutMs: 8_000,
    },
  ]);
});

test("keeps SMT fallback and configuration failures at the adapter seam", async () => {
  const adapter = createSmtAdapter(
    fixtureHarness(async () => {
      throw new Error("fixture transport unavailable");
    }).runtime,
  );

  const days = await adapter.getPlanningDays("shinjuku-piccadilly");
  const schedule = await adapter.getSchedule(
    "shinjuku-piccadilly",
    "2026-07-28",
  );

  assert.equal(days.length, 7);
  assert.equal(days[0]?.date, "2026-07-28");
  assert.deepEqual(
    days.map(({ selectable }) => selectable),
    [true, true, true, true, true, true, true],
  );
  assert.equal(schedule.ok, false);
  if (!schedule.ok) assert.equal(schedule.error, "fixture transport unavailable");
  await assert.rejects(
    adapter.getSchedule("not-an-smt-cinema", "2026-07-28"),
    /SMT has no provider configuration/,
  );
});

type FetchText = (url: string, timeoutMs: number) => Promise<string>;

function fixtureHarness(fetchTextOverride?: FetchText) {
  const requests: Array<{ url: string; timeoutMs: number }> = [];
  const cachePolicies: Array<{ keyParts: string[]; revalidate: number }> = [];
  const fetchText: FetchText =
    fetchTextOverride ??
    (async (url, timeoutMs) => {
      requests.push({ url, timeoutMs });
      if (url.endsWith("_schedule_daily_date_area.html")) {
        return PLANNING_FIXTURE;
      }
      if (url.endsWith("_20260728_schedule_daily_movie_area.html")) {
        return SCHEDULE_FIXTURE;
      }
      throw new Error(`Missing SMT fixture for ${url}`);
    });

  return {
    requests,
    cachePolicies,
    runtime: {
      now: () => new Date(FIXED_NOW),
      fetchText,
      cache: <Args extends unknown[], Result>(
        load: (...args: Args) => Promise<Result>,
        keyParts: string[],
        options: { revalidate: number },
      ) => {
        cachePolicies.push({ keyParts, revalidate: options.revalidate });
        return load;
      },
    },
  };
}

async function fixture(name: string): Promise<string> {
  return readFile(new URL(`../../test/fixtures/smt/${name}`, import.meta.url), "utf8");
}
