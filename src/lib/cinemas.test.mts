import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import {
  DEFAULT_CINEMA_SLUG,
  TOKYO_CINEMAS,
  getCinemaBySlug,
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
  "1205d6bd102781e849b8c66774d4d9876149a77f76c2c4bee137c05d11c84f18";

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
    "Cinema names, areas, coordinates, IMAX Capability, or sources changed",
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
