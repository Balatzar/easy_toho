import { unstable_cache } from "next/cache";
import { createTohoAdapter } from "./toho-adapter-core";

async function fetchJson<T>(url: string, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`TOHO request failed with ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchOptionalText(
  url: string,
  timeoutMs: number,
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

const adapter = createTohoAdapter({
  now: () => new Date(),
  fetchJson,
  fetchOptionalText,
  cache: (load, keyParts, options) =>
    unstable_cache(load, keyParts, options),
});

export const getPlanningDays = adapter.getPlanningDays;
export const getSchedule = adapter.getSchedule;
