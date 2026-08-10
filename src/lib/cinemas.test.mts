import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import {
  DEFAULT_CINEMA_SLUG,
  KANSAI_CINEMAS,
  TOKYO_CINEMAS,
  getCinemaBySlug,
  getRegionContext,
} from "./cinemas.ts";

const EXPECTED_CINEMA_SLUGS = [
  "hibiya",
  "chanter",
  "marunouchi-piccadilly",
  "shinjuku",
  "shinjuku-wald-9",
  "t-joy-seibu-oizumi",
  "shinjuku-piccadilly",
  "t-joy-prince-shinagawa",
  "ikebukuro",
  "nihonbashi",
  "ueno",
  "roppongi-hills",
  "shibuya",
  "oimachi",
  "nishiarai",
  "minamiosawa",
  "fuchu",
  "tachikawa-tachihi",
  "kinshicho",
  "grand-cinema-sunshine",
  "109-premium-shinjuku",
  "united-cinemas-toyosu",
  "cinema-sunshine-heiwajima",
  "109-futakotamagawa",
  "bunkamura-le-cinema",
  "human-trust-shibuya",
  "image-forum",
  "eurospace",
  "cinema-vera",
  "cine-quinto",
  "white-cine-quinto",
  "shibuya-humax",
  "yebisu-garden-cinema",
  "shinjuku-musashinokan",
  "theatre-shinjuku",
  "cinemart-shinjuku",
  "ks-cinema",
  "kino-cinema-shinjuku",
  "human-trust-yurakucho",
  "kadokawa-yurakucho",
  "cine-switch-ginza",
  "shin-bungeiza",
  "cinema-rosa",
  "pole-pole-higashi-nakano",
  "stranger",
  "meguro-cinema",
  "waseda-shochiku",
  "laputa-asagaya",
  "uplink-kichijoji",
];

const EXPECTED_CATALOG_DIGEST =
  "bf78a94b8752d2a14c6d5ad1d6af48bf6146f18618f767bb349a14a9937b00f0";

const EXPECTED_KANSAI_CINEMA_SLUGS = [
  "umeda-toho",
  "namba-toho",
  "senboku-toho",
  "otori-toho",
  "kuzuha-mall-toho",
  "seven-park-amami-toho",
  "lalaport-kadoma-toho",
  "movix-yao",
  "t-joy-umeda",
  "osaka-station-city-cinema",
  "namba-parks-cinema",
  "109-osaka-expocity",
  "theatre-umeda",
  "kino-cinema-shinsaibashi",
  "cine-nouveau",
  "cine-nouveau-x",
  "seventh-art-theater",
  "theater-seven",
  "nijo-toho",
  "movix-kyoto",
  "t-joy-kyoto",
  "kyoto-cinema",
  "uplink-kyoto",
  "demachiza",
  "aeon-cinema-kyoto-katsuragawa",
  "nishinomiya-os-toho",
  "itami-toho",
  "movix-amagasaki",
  "109-hat-kobe",
  "os-cinemas-mint-kobe",
  "kino-cinema-kobe-kokusai",
  "os-cinemas-kobe-harborland",
  "cine-libre-kobe",
  "motomachi-eigakan",
  "tsukaguchi-sun-sun-theater",
  "earth-cinemas-himeji",
];

const EXPECTED_KANSAI_CATALOG_DIGEST =
  "c4d94249a72cd025137950bd1c2b94c96e3c4506de18028a85b9e4b23efc1965";

test("preserves the curated Tokyo Cinema catalogue and ordering", () => {
  assert.deepEqual(
    TOKYO_CINEMAS.map((cinema) => cinema.slug),
    EXPECTED_CINEMA_SLUGS,
  );
  assert.equal(new Set(EXPECTED_CINEMA_SLUGS).size, TOKYO_CINEMAS.length);

  assert.deepEqual(
    Object.fromEntries(
      ["toho", "smt", "tjoy", "eiga"].map((sourceId) => [
        sourceId,
        TOKYO_CINEMAS.filter((cinema) => cinema.source.id === sourceId).length,
      ]),
    ),
    { toho: 14, smt: 2, tjoy: 3, eiga: 30 },
  );

  assert.equal(
    createHash("sha256")
      .update(JSON.stringify(TOKYO_CINEMAS))
      .digest("hex"),
    EXPECTED_CATALOG_DIGEST,
    "Cinema names, areas, coordinates, Region, IMAX Capability, or sources changed",
  );
});

test("keeps provider configuration out of the Cinema interface", () => {
  const providerFields = [
    "scheduleCode",
    "theaterCode",
    "schedulePrefix",
    "sitePath",
    "theaterId",
    "theaterPath",
  ];

  for (const cinema of TOKYO_CINEMAS) {
    for (const field of providerFields) {
      assert.equal(field in cinema, false, `${cinema.slug} exposes ${field}`);
    }
  }
});

test("falls back to the curated default Cinema", () => {
  assert.equal(getCinemaBySlug(undefined).slug, DEFAULT_CINEMA_SLUG);
  assert.equal(getCinemaBySlug("not-a-cinema").slug, DEFAULT_CINEMA_SLUG);
});

test("resolves one complete Cinema catalogue for the selected Region", () => {
  const fallback = getRegionContext("not-a-region");
  const kansai = getRegionContext("kansai");

  assert.deepEqual(
    {
      fallback: {
        region: fallback.region.id,
        defaultCinema: fallback.defaultCinema.slug,
        cinemaCount: fallback.cinemas.length,
      },
      kansai: {
        region: kansai.region.id,
        defaultCinema: kansai.defaultCinema.slug,
        cinemaCount: kansai.cinemas.length,
        sources: Object.fromEntries(
          ["toho", "smt", "tjoy", "eiga"].map((sourceId) => [
            sourceId,
            kansai.cinemas.filter((cinema) => cinema.source.id === sourceId)
              .length,
          ]),
        ),
        prefectures: Object.fromEntries(
          ["Osaka", "Kyoto", "Hyogo"].map((prefecture) => [
            prefecture,
            kansai.cinemas.filter((cinema) => cinema.prefecture === prefecture)
              .length,
          ]),
        ),
      },
    },
    {
      fallback: {
        region: "tokyo",
        defaultCinema: "ikebukuro",
        cinemaCount: 49,
      },
      kansai: {
        region: "kansai",
        defaultCinema: "t-joy-umeda",
        cinemaCount: 36,
        sources: { toho: 10, smt: 3, tjoy: 2, eiga: 21 },
        prefectures: { Osaka: 18, Kyoto: 7, Hyogo: 11 },
      },
    },
  );

  assert.deepEqual(
    KANSAI_CINEMAS.map((cinema) => cinema.slug),
    EXPECTED_KANSAI_CINEMA_SLUGS,
  );
  assert.equal(
    createHash("sha256")
      .update(JSON.stringify(KANSAI_CINEMAS))
      .digest("hex"),
    EXPECTED_KANSAI_CATALOG_DIGEST,
    "Kansai Cinema names, areas, coordinates, Region, IMAX Capability, or sources changed",
  );
});
