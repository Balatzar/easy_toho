import assert from "node:assert/strict";
import test from "node:test";

import { agendaHref, normalizeAgendaFilter } from "../src/lib/routes.ts";

test("uses the English Release Filter by default", () => {
  assert.equal(normalizeAgendaFilter(undefined), "english");
  assert.equal(agendaHref(), "/agenda?filter=english");
});

test("keeps the all-releases Agenda URL explicit", () => {
  assert.equal(normalizeAgendaFilter("all"), "all");
  assert.equal(agendaHref("2026-07", "all"), "/agenda?month=2026-07&filter=all");
});
