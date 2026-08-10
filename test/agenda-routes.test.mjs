import assert from "node:assert/strict";
import test from "node:test";

import {
  normalizeAgendaFilter,
  routesFor,
} from "../src/lib/routes.ts";

test("uses the English Release Filter by default", () => {
  assert.equal(normalizeAgendaFilter(undefined), "english");
  assert.equal(routesFor("tokyo").agenda(), "/agenda?region=tokyo&filter=english");
});

test("keeps the all-releases Agenda URL explicit", () => {
  assert.equal(normalizeAgendaFilter("all"), "all");
  assert.equal(
    routesFor("tokyo").agenda("2026-07", "all"),
    "/agenda?region=tokyo&month=2026-07&filter=all",
  );
});

test("keeps the selected Region in every product URL", () => {
  const routes = routesFor("kansai");

  assert.deepEqual(
    {
      planner: routes.planner("t-joy-umeda", "2026-08-10"),
      movies: routes.movies("2026-08-10"),
      movie: routes.movie("spider-man", "2026-08-10"),
      imax: routes.imax("2026-08-10"),
      stats: routes.stats("2026-08-10"),
      agenda: routes.agenda("2026-08", "all"),
    },
    {
      planner: "/?region=kansai&cinema=t-joy-umeda&date=2026-08-10",
      movies: "/movies?region=kansai&date=2026-08-10",
      movie: "/movies/spider-man?region=kansai&date=2026-08-10",
      imax: "/imax?region=kansai&date=2026-08-10",
      stats: "/stats?region=kansai&date=2026-08-10",
      agenda: "/agenda?region=kansai&month=2026-08&filter=all",
    },
  );
});
