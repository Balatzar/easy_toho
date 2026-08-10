---
status: accepted
---

# Use Region-Scoped Japan Cinema Catalogues

Japan Movie Times supports multiple curated Cinema catalogues behind one stable
product model. Tokyo remains the default Region for URLs that omit `region`.
Kansai is the second Region and contains Cinemas in Osaka, Kyoto, and Hyogo.

Every product route carries `region=tokyo|kansai`. Changing Region preserves the
selected date and section, chooses that Region's default Cinema on the planner,
and never mixes Cinema schedules across Regions. T-Joy Umeda is Kansai's default
Cinema. The national Agenda is not filtered by Region, but it preserves Region
in navigation so returning to schedules keeps the user's geographic context.

Cinema names, prefectures, areas, map coordinates, Schedule Source identities,
and IMAX Capability remain curated static reference data. Provider identifiers
remain private exhaustive maps in each source adapter. The initial Kansai
catalogue has 36 Cinemas: 18 in Osaka, 7 in Kyoto, and 11 in Hyogo. Existing
TOHO, SMT, T-Joy, and eiga.com adapters own those schedules; no Kansai-specific
Schedule Source is introduced.

This decision expands the Tokyo-only scope in ADR-0001 and ADR-0002. Their map
and static-reference-data choices still apply independently to each Region.
