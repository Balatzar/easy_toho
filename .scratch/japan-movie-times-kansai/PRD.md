Status: ready-for-agent

# Japan Movie Times: Kansai region

## Problem Statement

Tokyo Movie Times only helps English-speaking moviegoers understand Cinema Screening options in Tokyo. A reader staying in Osaka or travelling around Osaka, Kyoto, and Hyōgo cannot use the product to find foreign movies shown in their original language, compare Cinemas, inspect IMAX Screenings, or understand Showtime Availability without returning to Japanese cinema websites.

The current product also assumes that the complete Cinema catalogue is the Tokyo catalogue. Its Cinema Map, cross-Cinema Movie Projection Lists, IMAX results, Stats, metadata, brand, and URL helpers all encode that assumption. Simply appending Kansai Cinemas would mix geographically unrelated results while continuing to label them as Tokyo.

## Solution

Rename the product to **Japan Movie Times** and introduce an explicit, URL-backed Region selection. The first two Regions are **Tokyo** and **Kansai**. Kansai covers the prefectures of Osaka, Kyoto, and Hyōgo.

Readers can select `Tokyo` or `Kansai` from the shared header. Cinemas, Movies, IMAX, Stats, Movie detail pages, and Cinema Maps operate only on the selected Region, using the same reader experience, Language Presentation rules, Schedule Source behavior, and editorial Cinema-selection policy already used for Tokyo. The Agenda remains a national Japan Release calendar, while retaining the selected Region as navigation context.

Kansai launches with the researched catalogue of 36 Cinemas that fit the existing Tokyo policy: 18 in Osaka, 7 in Kyoto, and 11 in Hyōgo. The catalogue includes relevant mainstream complexes, premium-format venues, and independent Cinemas likely to publish foreign movies in original-language presentations. Schedule Source ownership is explicit: 10 TOHO Cinemas, 3 SMT Cinemas, 2 T-Joy Cinemas, and 21 eiga.com Cinemas. No new Schedule Source is required.

Tokyo remains the default Region for URLs without a Region. T-Joy Umeda is the default Kansai Cinema. Existing Tokyo links continue to resolve without migration.

## User Stories

1. As an English-speaking moviegoer in Japan, I want the product name to describe coverage beyond Tokyo, so that I understand that it can help me in multiple Regions.
2. As a returning Tokyo reader, I want an old link without a Region parameter to keep opening Tokyo results, so that existing bookmarks and shared links continue to work.
3. As a reader planning a trip, I want to select Tokyo or Kansai explicitly, so that I never confuse Cinemas from distant Regions.
4. As a reader, I want my selected Region represented in the URL, so that refresh, browser history, and shared links preserve the same geographic context.
5. As a reader switching Regions, I want to remain on the same product section and Selected Day where possible, so that I can compare options without rebuilding my navigation state.
6. As a reader opening Kansai for the first time, I want a useful central Cinema selected automatically, so that I immediately see real Cinema Screenings.
7. As a Kansai reader, I want T-Joy Umeda to be the default Cinema, so that the initial planner view starts from a central Osaka Cinema.
8. As a reader, I want the header and page copy to name my active Region, so that the scope of every result is unambiguous.
9. As a reader, I want the Cinema selector to keep the familiar Map and List views, so that using Kansai requires no new workflow.
10. As a reader, I want the Kansai Cinema Map to fit only Kansai Cinemas, so that Osaka, Kyoto, and Hyōgo are readable without Tokyo distorting the viewport.
11. As a reader, I want each Kansai Cinema to show its name, area, Schedule Source, map destination, and Cinema IMAX Capability, so that I can choose a suitable venue.
12. As a reader, I want Kansai Cinema names and map coordinates to be curated reference data, so that selection remains stable when live schedule requests fail.
13. As a reader, I want the Kansai catalogue to include relevant Cinemas across Osaka, Kyoto, and Hyōgo, so that nearby original-language foreign-film options are not omitted solely because they are outside central Osaka.
14. As a reader, I want relevant independent Cinemas included as well as large chains, so that the catalogue reflects the same breadth as Tokyo.
15. As a reader, I want every selected Cinema to show all its Published Showtimes, so that the Kansai experience behaves exactly like the Tokyo planner.
16. As an English-speaking reader, I want English-Watchable Screenings ranked ahead of Japanese-Language Screenings, so that the most accessible options remain easy to find.
17. As a reader, I want original Language Presentation, Screening Format, Published Showtime, and Showtime Availability interpreted by the same rules in every Region, so that labels remain consistent.
18. As a reader, I want the Kansai Movies page to aggregate only Kansai Cinemas, so that every result is geographically useful.
19. As a reader, I want the Tokyo Movies page to continue aggregating only Tokyo Cinemas, so that adding Kansai does not dilute existing results.
20. As a reader, I want a Movie detail page to show its complete Movie Projection List within the selected Region, so that I can compare that Movie across nearby Cinemas.
21. As a reader, I want Movie Identity matching to remain conservative across Schedule Sources, so that adding another Region does not create false Movie merges.
22. As a reader, I want the Kansai IMAX page to include only Kansai IMAX Screenings on the Selected Day, so that Cinema IMAX Capability is not mistaken for a current screening.
23. As a reader, I want Kansai Stats to summarize only reporting Kansai Cinemas, so that the totals describe the selected Region rather than all of Japan.
24. As a reader, I want failed Kansai Cinema loads named in a Partial Schedule Result, so that successful Cinema schedules remain usable without hiding gaps.
25. As a reader, I want the Agenda to remain a national Release Calendar, so that a Japan Release is not incorrectly presented as Region-specific.
26. As a reader visiting Agenda, I want my Region choice preserved in navigation back to schedule pages, so that Agenda does not reset my planning context.
27. As a mobile reader, I want the Region selector and existing navigation to remain usable in the compact header, so that the expansion does not regress the mobile workflow.
28. As a reader, I want Japan-wide branding in metadata and social previews, so that shared pages do not incorrectly advertise Tokyo-only coverage.
29. As a maintainer, I want each Cinema to belong to exactly one Region and one Schedule Source, so that catalogue and adapter selection remain exhaustive at compile time.
30. As a maintainer, I want provider identifiers to remain private to Schedule Source adapters, so that adding Kansai does not leak source-specific fields into the universal Cinema model.
31. As a maintainer, I want cross-Cinema loads bounded to the active Region, so that adding Kansai does not cause Tokyo and Kansai schedules to be fetched together.
32. As a maintainer, I want representative captured-fixture verification and real-schedule verification for the new Cinema configurations, so that a green build reflects functioning provider integrations.

## Implementation Decisions

- Rename the reader-facing product, metadata, icons, social previews, and source-neutral copy from Tokyo Movie Times to Japan Movie Times. Region-specific headings identify Tokyo or Kansai.
- Introduce `Region` as a stable product reference concept with the initial identities `tokyo` and `kansai`. Kansai contains Osaka, Kyoto, and Hyōgo prefectures.
- Add Region and prefecture ownership to the curated source-neutral Cinema catalogue. Preserve Cinema slug, name, area, coordinates, Schedule Source identity, and Cinema IMAX Capability as stable reference data.
- Replace catalogue APIs that imply one global Tokyo list with Region-scoped catalogue lookup, Region-scoped defaults, and Region-scoped IMAX-capable subsets. Keep compile-time exhaustive Cinema-to-provider configuration checks.
- Use Tokyo when the Region URL value is missing or invalid. Use the existing Tokyo default Cinema for Tokyo and T-Joy Umeda for Kansai.
- Add a compact `Tokyo | Kansai` selector to the shared header. Switching Region preserves the current section and Selected Day. A Cinema that does not belong to the destination Region is replaced by that Region's default Cinema.
- Represent Region as `region=tokyo` or `region=kansai` in planner, Movies, IMAX, Stats, and Movie detail URLs. Route helpers own Region propagation so links do not silently fall back to another Region.
- Preserve existing Tokyo links without a Region parameter. No redirect or URL migration is required.
- Scope the Cinema selector, Cinema Map, multi-Cinema schedule loading, Movie aggregation, Movie Projection Lists, IMAX aggregation, Partial Schedule Results, and Stats to the active Region.
- Keep Movie Identity source-neutral and independent of Region. The Movie Projection List remains Region-scoped even when the same Movie Identity is present in both Regions.
- Keep the Agenda national. Agenda data does not vary by Region, but header navigation carries the active Region back to Region-scoped pages.
- Rename the domain's Tokyo-only geographic language where it now describes all supported Japan Regions. The Asia/Tokyo timezone remains the single correct timezone for the Planning Window, Selected Day, Schedule Snapshot, and Published Showtime behavior throughout Japan.
- Launch with the researched 36-Cinema catalogue: 18 Osaka, 7 Kyoto, and 11 Hyōgo Cinemas. The approved list, provider identifiers, source evidence, secondary candidates, and exclusions are recorded in the companion Schedule Source research note.
- Assign the ten approved TOHO Cinemas to the existing TOHO adapter, the three approved MOVIX Cinemas to the existing SMT adapter, T-Joy Umeda and T-Joy Kyoto to the existing T-Joy adapter, and the remaining 21 approved Cinemas to the existing eiga.com adapter.
- Do not add a new Schedule Source for the initial Kansai catalogue. Osaka Station City Cinema and Namba Parks Cinema use eiga.com initially because their partner-site hosts are outside the current SMT transport boundary.
- Keep all provider schedule codes, theater codes, site paths, and eiga.com theater paths private to their adapters. Do not add provider fields to the universal Cinema model.
- Curate the Kansai catalogue from current Schedule Source directories and actual programming evidence. Include relevant mainstream and independent Cinemas likely to publish foreign original-language presentations; do not impose a fixed count.
- Preserve the one-hour Schedule Snapshot cache, Planning Window, Language Presentation classification, Showtime Availability normalization, Published Showtime ordering, past-showtime filtering, and conservative Movie Identity rules.
- Keep concurrent multi-Cinema loading Region-bound and preserve Cinema catalogue order and provider error messages in Partial Schedule Results. Add bounded concurrency only if measurement shows that the larger Region catalogue makes unbounded fan-out unsuitable.
- Supersede or amend the Tokyo-only scope in ADR-0001 and ADR-0002. Preserve ADR-0005's URL-backed planner-state decision and ADR-0009's Schedule Source boundaries.

## Testing Decisions

- The primary test seam is public Region behavior: a URL with `region=kansai` must drive Region-correct Cinemas, defaults, headings, navigation, Movie results, Movie Projection Lists, IMAX results, Stats, and failure reporting without loading Tokyo Cinemas.
- Automated catalogue tests verify unique slugs, valid Region and prefecture ownership, stable defaults, Region partitioning, Cinema IMAX Capability subsets, and the absence of provider-specific fields from the universal Cinema interface.
- Automated route tests verify Region normalization and propagation across planner, Movies, Movie detail, IMAX, Stats, and Agenda navigation, including compatibility for Tokyo URLs without a Region.
- Existing adapter seams remain the preferred provider tests. Add representative captured fixtures when a new provider shape or parsing case appears; do not create one parser test per Cinema when only provider configuration differs.
- Every new Cinema configuration is checked against a real selectable day with Published Showtimes. Verify at least one representative Cinema per Schedule Source through the single-Cinema page.
- Browser verification covers both Regions on Cinemas, Movies, a Movie detail page, IMAX, Stats, and Agenda navigation. Check mobile and desktop headers, Map and List views, Region switching, browser history, refresh behavior, empty states, and app exceptions.
- Build, lint, and the full automated test suite must pass. Tests assert externally visible behavior and stable domain contracts rather than internal helper structure.

## Out of Scope

- Cinemas in Nara, Shiga, Wakayama, or other Japanese Regions.
- The qualified secondary Cinema candidates documented in the Schedule Source research note; they can be added later without rediscovery.
- A nationwide all-Cinema aggregation or a view that mixes Tokyo and Kansai schedules.
- New Language Presentation rules or a separate category for non-English foreign-language audio.
- Ticket purchase links, booking flows, seat maps, or user accounts.
- User-location permissions, distance sorting, or persistent Region preferences outside the URL.
- Region-specific Japan Release calendars; Agenda remains national.
- Publishing an intentionally partial Kansai product experience as a distinct rollout mode.

## Further Notes

- The current Schedule Source directories list 30 Cinemas in Osaka, 12 in Kyoto, and 24 in Hyōgo. Research found current dated schedules for 65 records and enabled subtitled programming for 61. These directories are the discovery pool, not an automatic requirement to include all 66 Cinemas; the approved curated catalogue contains 36.
- The approved catalogue and exact private provider configuration are documented in `SOURCES.md` beside this PRD.
- T-Joy Umeda is active, centrally located in Osaka, publishes reader-useful English labels, and is already compatible with the product's T-Joy adapter family.
- The feature deliberately changes the meaning of the complete Cinema catalogue. Any remaining constant, heading, accessibility label, metadata string, or test fixture that equates the catalogue with Tokyo must either become Region-scoped or remain explicitly Tokyo-only.
