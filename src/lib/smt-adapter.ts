import { unstable_cache } from "next/cache";
import { createSmtAdapter } from "./smt-adapter-core";
import { fetchTextWithTimeout } from "./source-adapter-support";

const adapter = createSmtAdapter({
  now: () => new Date(),
  fetchText: (url, timeoutMs) =>
    fetchTextWithTimeout(url, {
      timeoutMs,
      cache: "no-store",
      errorMessage: (response) => `SMT request failed with ${response.status}`,
    }),
  cache: (load, keyParts, options) =>
    unstable_cache(load, keyParts, options),
});

export const getPlanningDays = adapter.getPlanningDays;
export const getSchedule = adapter.getSchedule;
