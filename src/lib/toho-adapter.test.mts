import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { createTohoAdapter } from "./toho-adapter-core.ts";

const FIXED_NOW = new Date("2026-08-03T15:00:00.000Z");
const PLANNING_FIXTURE = JSON.parse(
  await fixture("planning-days-2026-08-04.json"),
);
const SCHEDULE_FIXTURE = JSON.parse(
  await fixture("hibiya-schedule-2026-08-04.json"),
);
const SPIDER_MAN_ARTWORK = await fixture("spider-man-artwork.html");
const PRESIDENTS_CAKE_ARTWORK = await fixture("presidents-cake-artwork.html");

test("loads the TOHO Planning Window through the Schedule Source interface", async () => {
  const harness = fixtureHarness();
  const adapter = createTohoAdapter(harness.runtime);

  const hibiyaDays = await adapter.getPlanningDays("hibiya");
  const chanterDays = await adapter.getPlanningDays("chanter");

  assert.deepEqual(
    hibiyaDays.map(({ date, selectable, isToday }) => ({
      date,
      selectable,
      isToday,
    })),
    [
      { date: "2026-08-04", selectable: true, isToday: true },
      { date: "2026-08-05", selectable: true, isToday: false },
      { date: "2026-08-06", selectable: true, isToday: false },
      { date: "2026-08-07", selectable: true, isToday: false },
      { date: "2026-08-08", selectable: true, isToday: false },
      { date: "2026-08-09", selectable: true, isToday: false },
      { date: "2026-08-10", selectable: true, isToday: false },
    ],
  );
  assert.deepEqual(chanterDays, hibiyaDays);
  assert.deepEqual(harness.requests, [
    {
      kind: "json",
      url: "https://api2.tohotheater.jp/api/schedule/v1/schedule/081/TNPI3050J03?__type__=html&__useResultInfo__=no&vg_cd=081&show_day=&term=99&seq_disp_term=7&enter_kbn=&_dc=1785769200",
      timeoutMs: 6_000,
    },
    {
      kind: "json",
      url: "https://api2.tohotheater.jp/api/schedule/v1/schedule/081/TNPI3050J03?__type__=html&__useResultInfo__=no&vg_cd=081&show_day=&term=99&seq_disp_term=7&enter_kbn=&_dc=1785769200",
      timeoutMs: 6_000,
    },
  ]);
  assert.deepEqual(harness.cachePolicies, [
    { keyParts: ["toho-planning-days-v1"], revalidate: 3_600 },
    { keyParts: ["toho-schedule-snapshot-v1"], revalidate: 3_600 },
  ]);
});

test("normalizes a captured TOHO Schedule Snapshot and artwork fan-out", async () => {
  const harness = fixtureHarness();
  const adapter = createTohoAdapter(harness.runtime);

  const result = await adapter.getSchedule("hibiya", "2026-08-04");

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.fetchedAt, FIXED_NOW.toISOString());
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
        id: "spider-man-brand-new-day-145m",
        title: "Spider-Man: Brand New Day",
        artworkUrl:
          "https://hlo.tohotheater.jp/images_net/movie/028679/SAKUHIN028679_1.jpg",
        runtimeMinutes: 145,
        rating: null,
        language: "english",
        showtimes: [
          {
            start: "8:50",
            end: "11:35",
            screen: "SCREEN4",
            formats: ["Subtitled", "IMAX Laser", "IMAX"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "notSelling",
            availabilityLabel: "G · Not selling",
            eventLabel: null,
          },
          {
            start: "14:35",
            end: "17:20",
            screen: "SCREEN4",
            formats: ["Subtitled", "IMAX Laser", "IMAX"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "B · Some",
            eventLabel: null,
          },
          {
            start: "20:50",
            end: "23:35",
            screen: "SCREEN4",
            formats: ["Subtitled", "IMAX Laser", "IMAX"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "A · Plenty",
            eventLabel: null,
          },
          {
            start: "12:30",
            end: "15:15",
            screen: "SCREEN5",
            formats: ["Subtitled", "Dolby Atmos"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "A · Plenty",
            eventLabel: null,
          },
          {
            start: "18:25",
            end: "21:10",
            screen: "SCREEN5",
            formats: ["Subtitled", "Dolby Atmos"],
            language: "english",
            languageLabel: "English-watchable",
            availability: "available",
            availabilityLabel: "A · Plenty",
            eventLabel: null,
          },
        ],
      },
    ],
  );
  assert.deepEqual(harness.requests, [
    {
      kind: "json",
      url: "https://api2.tohotheater.jp/api/schedule/v1/schedule/081/TNPI3050J02?__type__=html&__useResultInfo__=no&vg_cd=081&show_day=20260804&term=99&isMember=&enter_kbn=&_dc=1785769200",
      timeoutMs: 8_000,
    },
    {
      kind: "text",
      url: "https://hlo.tohotheater.jp/net/movie/TNPI3060J01.do?sakuhin_cd=028679",
      timeoutMs: 1_200,
    },
  ]);
});

test("selects a Shared Schedule Code Cinema and preserves artwork fallback", async () => {
  const harness = fixtureHarness({
    fetchOptionalText: async () => null,
  });
  const adapter = createTohoAdapter(harness.runtime);

  const result = await adapter.getSchedule("chanter", "2026-08-04");

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.cards.length, 1);
  assert.deepEqual(
    {
      id: result.cards[0]?.id,
      title: result.cards[0]?.title,
      artworkUrl: result.cards[0]?.artworkUrl,
      rating: result.cards[0]?.rating,
      showtimes: result.cards[0]?.showtimes.map(({ start, screen }) => ({
        start,
        screen,
      })),
    },
    {
      id: "the-presidents-cake-105m",
      title: "The Presidents Cake",
      artworkUrl:
        "https://www.tohotheater.jp/images_net/movie/028801/SAKUHIN028801_1.jpg",
      rating: "PG12",
      showtimes: [
        { start: "11:50", screen: "SCREEN2" },
        { start: "14:10", screen: "SCREEN2" },
        { start: "19:00", screen: "SCREEN2" },
      ],
    },
  );
});

test("keeps TOHO fallback and configuration failures at the adapter seam", async () => {
  const adapter = createTohoAdapter(
    fixtureHarness({
      fetchJson: async () => {
        throw new Error("fixture transport unavailable");
      },
    }).runtime,
  );

  const days = await adapter.getPlanningDays("hibiya");
  const schedule = await adapter.getSchedule("hibiya", "2026-08-04");

  assert.equal(days.length, 7);
  assert.equal(days[0]?.date, "2026-08-04");
  assert.deepEqual(
    days.map(({ selectable }) => selectable),
    [true, true, true, true, true, true, true],
  );
  assert.equal(schedule.ok, false);
  if (!schedule.ok) {
    assert.equal(schedule.error, "fixture transport unavailable");
    assert.equal(schedule.fetchedAt, FIXED_NOW.toISOString());
  }
  await assert.rejects(
    adapter.getSchedule("not-a-toho-cinema", "2026-08-04"),
    /TOHO has no provider configuration/,
  );
});

type HarnessOverrides = {
  fetchJson?: <T>(url: string, timeoutMs: number) => Promise<T>;
  fetchOptionalText?: (
    url: string,
    timeoutMs: number,
  ) => Promise<string | null>;
};

function fixtureHarness(overrides: HarnessOverrides = {}) {
  const requests: Array<{
    kind: "json" | "text";
    url: string;
    timeoutMs: number;
  }> = [];
  const cachePolicies: Array<{ keyParts: string[]; revalidate: number }> = [];

  return {
    requests,
    cachePolicies,
    runtime: {
      now: () => new Date(FIXED_NOW),
      fetchJson:
        overrides.fetchJson ??
        (async <T,>(url: string, timeoutMs: number): Promise<T> => {
          requests.push({ kind: "json", url, timeoutMs });
          if (url.includes("TNPI3050J03")) return PLANNING_FIXTURE as T;
          if (url.includes("TNPI3050J02")) return SCHEDULE_FIXTURE as T;
          throw new Error(`Missing TOHO JSON fixture for ${url}`);
        }),
      fetchOptionalText:
        overrides.fetchOptionalText ??
        (async (url: string, timeoutMs: number): Promise<string | null> => {
          requests.push({ kind: "text", url, timeoutMs });
          if (url.includes("sakuhin_cd=028679")) return SPIDER_MAN_ARTWORK;
          if (url.includes("sakuhin_cd=028801")) return PRESIDENTS_CAKE_ARTWORK;
          throw new Error(`Missing TOHO artwork fixture for ${url}`);
        }),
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
  return readFile(
    new URL(`../../test/fixtures/toho/${name}`, import.meta.url),
    "utf8",
  );
}
