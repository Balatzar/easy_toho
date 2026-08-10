# Kansai cinema Schedule Sources

Research snapshot: 2026-08-10 (Asia/Tokyo).

## Conclusion

Yes: the Cinemas we are looking for are sourceable without inventing a new
Schedule Source.

- `eiga.com` currently lists **66 Cinema records** across the agreed perimeter:
  [Osaka 30](https://eiga.com/theater/27/),
  [Kyoto 12](https://eiga.com/theater/26/), and
  [Hyogo 24](https://eiga.com/theater/28/).
- 65 of those records currently publish dated schedules (the stale Kobe Art
  Village record is the exception). In this snapshot, 61 pages have an enabled
  `字幕` filter and at least one schedule row marked as subtitled. This is direct
  evidence that the catalogue contains the original-language/foreign-film
  programming Japan Movie Times is looking for; it is not merely a list of
  nearby venues.
- The existing first-party adapters can directly own **15 Cinemas**: ten TOHO,
  three SMT, and two T-Joy. Every recommended non-native Cinema below has a
  working `eiga.com` theater path compatible with the existing eiga adapter.
- Therefore **no new adapter is required for the Kansai launch**. Use each
  first-party adapter where it already applies, and use `eiga.com` for the
  others, matching the current Tokyo catalogue's ownership rule in practice.

The recommended initial catalogue below contains **36 Cinemas** (18 Osaka,
7 Kyoto, 11 Hyogo): all first-party-supported venues plus the main urban
multiplexes and the independent Cinemas most likely to add foreign-language
films that the multiplexes do not carry. A second table records additional
qualified candidates so that expanding later does not require rediscovery.

## What the repository already supports

The repository has four Schedule Source identities in
[`src/lib/schedule-model.ts`](../../src/lib/schedule-model.ts) and registers all
four in [`src/lib/schedules.ts`](../../src/lib/schedules.ts):

| Source | Existing provider configuration | Relevant convention |
|---|---|---|
| TOHO Cinemas | [`toho-adapter-core.ts`](../../src/lib/toho-adapter-core.ts) | `scheduleCode` + `theaterCode`; for all Kansai records below the two codes are identical |
| SMT Cinemas | [`smt-adapter-core.ts`](../../src/lib/smt-adapter-core.ts) | `schedulePrefix: "s0100"` + `theaterCode` |
| T-Joy | [`tjoy-adapter.ts`](../../src/lib/tjoy-adapter.ts) | `sitePath` + numeric `theaterId` |
| eiga.com | [`eiga-adapter.ts`](../../src/lib/eiga-adapter.ts) | exact `theaterPath`, such as `/theater/27/270102/5117/` |

Provider identifiers belong in those adapter-private exhaustive maps, not in
the Cinema catalogue; this is explicitly required by
[`docs/agents/source-adapters.md`](../../docs/agents/source-adapters.md).

## First-party adapter coverage and identifiers

### TOHO Cinemas — 10 Cinemas, existing adapter

TOHO's current official [Kansai theater directory](https://www.tohotheater.jp/theater/find.html)
publishes the schedule paths and facility formats. Its live API uses the same
request shape already parsed by the repository. The directory also identifies
Namba, Nijo, and Nishinomiya OS as IMAX venues (Nijo and Nishinomiya OS are IMAX
Laser), which should feed Cinema IMAX Capability separately from source choice.

| Prefecture | Cinema | `scheduleCode` | `theaterCode` | Official schedule |
|---|---|---:|---:|---|
| Osaka | TOHO Cinemas Umeda | `037` | `037` | [official](https://www.tohotheater.jp/net/schedule/037/TNPI2000J01.do) |
| Osaka | TOHO Cinemas Namba (Main/Annex) | `032` | `032` | [official](https://www.tohotheater.jp/net/schedule/032/TNPI2000J01.do) |
| Osaka | TOHO Cinemas Senboku | `005` | `005` | [official](https://www.tohotheater.jp/net/schedule/005/TNPI2000J01.do) |
| Osaka | TOHO Cinemas Otori | `045` | `045` | [official](https://www.tohotheater.jp/net/schedule/045/TNPI2000J01.do) |
| Osaka | TOHO Cinemas Kuzuha Mall | `072` | `072` | [official](https://www.tohotheater.jp/net/schedule/072/TNPI2000J01.do) |
| Osaka | TOHO Cinemas Seven Park Amami | `086` | `086` | [official](https://www.tohotheater.jp/net/schedule/086/TNPI2000J01.do) |
| Osaka | TOHO Cinemas LaLaport Kadoma | `088` | `088` | [official](https://www.tohotheater.jp/net/schedule/088/TNPI2000J01.do) |
| Kyoto | TOHO Cinemas Nijo | `023` | `023` | [official](https://www.tohotheater.jp/net/schedule/023/TNPI2000J01.do) |
| Hyogo | TOHO Cinemas Nishinomiya OS | `064` | `064` | [official](https://www.tohotheater.jp/net/schedule/064/TNPI2000J01.do) |
| Hyogo | TOHO Cinemas Itami | `038` | `038` | [official](https://www.tohotheater.jp/net/schedule/038/TNPI2000J01.do) |

The live TOHO JSON responses were also checked with the adapter's existing J03
calendar and J02 day endpoints. Each day response identifies the expected
Cinema with the code above; Namba is one source record named `本館・別館`, so it
should remain one Multi-Site Cinema rather than two product Cinemas.

### SMT — 3 directly supported Cinemas

The current official [SMT theater list](https://www.smt-cinema.com/assets/module/page_theater_list_partner.html)
exposes the numeric theater codes. Each Cinema's own `assets/js/top.js` uses the
same `s0100` fragment convention already implemented by the adapter.

| Prefecture | Cinema | `schedulePrefix` | `theaterCode` | Official schedule |
|---|---|---:|---:|---|
| Osaka | MOVIX Yao | `s0100` | `1029` | [official](https://www.smt-cinema.com/site/yao/) |
| Kyoto | MOVIX Kyoto | `s0100` | `1032` | [official](https://www.smt-cinema.com/site/kyoto/) |
| Hyogo | MOVIX Amagasaki | `s0100` | `1031` | [official](https://www.smt-cinema.com/site/amagasaki/) |

SMT also calls [Osaka Station City Cinema](https://www.osakastationcitycinema.com/)
and [Namba Parks Cinema](https://www.parkscinema.com/) partner Cinemas. They are
not covered by the existing SMT adapter: it hard-codes `www.smt-cinema.com`,
while each partner has its own base site. Both have complete eiga pages, so the
recommended launch ownership is `eiga`, not an expansion of the SMT transport.

### T-Joy — 2 Cinemas, existing adapter

T-Joy's official [Cinema list](https://tjoy.jp/mypagelist/) contains exactly two
venues in the perimeter. Their live pages expose `theaterId` in a hidden input,
the same value posted by the current adapter to `scheduleGetHtmlApi`.

| Prefecture | Cinema | `sitePath` | `theaterId` | Official schedule |
|---|---|---|---:|---|
| Osaka | T-Joy Umeda | `t-joy_umeda` | `320` | [official](https://tjoy.jp/t-joy_umeda) |
| Kyoto | T-Joy Kyoto | `t-joy_kyoto` | `360` | [official](https://tjoy.jp/t-joy_kyoto) |

T-Joy Umeda is a sound default Cinema for Kansai: it is central and its official
[facilities page](https://tjoy.jp/t-joy_umeda/facilities) confirms Dolby Cinema.

## Recommended initial catalogue

`Native` means the first-party adapter above should own the Cinema. `eiga`
means no source code is needed beyond adding the exact path to the existing
eiga provider map. Each linked eiga page had a dated schedule and enabled
`字幕` filter in the research snapshot.

### Osaka — 18

| Cinema | Source owner | Provider identifier/path | Why it belongs |
|---|---|---|---|
| TOHO Cinemas Umeda | TOHO | `037` / `037` | Central mainstream/premium venue; subtitled rows in live schedule |
| TOHO Cinemas Namba (Main/Annex) | TOHO | `032` / `032` | Central mainstream + IMAX; one Multi-Site source record |
| TOHO Cinemas Senboku | TOHO | `005` / `005` | Osaka-prefecture mainstream coverage |
| TOHO Cinemas Otori | TOHO | `045` / `045` | Osaka-prefecture mainstream coverage |
| TOHO Cinemas Kuzuha Mall | TOHO | `072` / `072` | Northeast Osaka coverage |
| TOHO Cinemas Seven Park Amami | TOHO | `086` / `086` | South Osaka coverage |
| TOHO Cinemas LaLaport Kadoma | TOHO | `088` / `088` | East Osaka + Dolby Cinema |
| MOVIX Yao | SMT | `s0100` / `1029` | Existing adapter; current official schedule includes `字幕` / `Sub/` films |
| T-Joy Umeda | T-Joy | `t-joy_umeda` / `320` | Agreed default; central + Dolby Cinema |
| Osaka Station City Cinema | eiga | [`/theater/27/270102/5117/`](https://eiga.com/theater/27/270102/5117/); official `thnumber=1071` | Major Umeda multiplex and current subtitled programming |
| Namba Parks Cinema | eiga | [`/theater/27/270103/5025/`](https://eiga.com/theater/27/270103/5025/); official `thnumber=1070` | Major Namba multiplex and current subtitled programming |
| 109 Cinemas Osaka Expocity | eiga | [`/theater/27/271401/5070/`](https://eiga.com/theater/27/271401/5070/); official `tsc=1170` [schedule](https://cinema.109cinemas.net/cgi-bin/pc/site/det.cgi?tsc=1170) | Major destination multiplex; IMAX Laser/GT |
| Theatre Umeda | eiga | [`/theater/27/270102/5034/`](https://eiga.com/theater/27/270102/5034/) | First-party [program](https://ttcg.jp/ttcg_umeda/) is strongly international/arthouse |
| kino cinema Shinsaibashi | eiga | [`/theater/27/270105/5131/`](https://eiga.com/theater/27/270105/5131/) | Central arthouse with current subtitled films |
| Cine Nouveau | eiga | [`/theater/27/270106/5042/`](https://eiga.com/theater/27/270106/5042/) | Independent/arthouse and repertory programming |
| Cine Nouveau X | eiga | [`/theater/27/270106/5220/`](https://eiga.com/theater/27/270106/5220/) | Separate eiga schedule; foreign/repertory overflow screen |
| 7th Art Theater | eiga | [`/theater/27/270108/5027/`](https://eiga.com/theater/27/270108/5027/) | Independent/documentary programming with subtitled films |
| Theater Seven | eiga | [`/theater/27/270108/5079/`](https://eiga.com/theater/27/270108/5079/) | Separate regular schedule with subtitled independent films |

### Kyoto — 7

| Cinema | Source owner | Provider identifier/path | Why it belongs |
|---|---|---|---|
| TOHO Cinemas Nijo | TOHO | `023` / `023` | Major multiplex + IMAX Laser |
| MOVIX Kyoto | SMT | `s0100` / `1032` | Central multiplex + Dolby Cinema; official schedule publishes English labels and `字幕` |
| T-Joy Kyoto | T-Joy | `t-joy_kyoto` / `360` | Major Kyoto Station multiplex |
| Kyoto Cinema | eiga | [`/theater/26/260104/5014/`](https://eiga.com/theater/26/260104/5014/) | Core arthouse Cinema; dense current subtitled programme |
| Uplink Kyoto | eiga | [`/theater/26/260107/5127/`](https://eiga.com/theater/26/260107/5127/) | First-party [line-up](https://kyoto.uplink.co.jp/movie) is heavily international |
| Demachiza | eiga | [`/theater/26/260106/5125/`](https://eiga.com/theater/26/260106/5125/) | Independent Cinema with a regular first-party [schedule](https://demachiza.com/schedule) |
| AEON Cinema Kyoto Katsuragawa | eiga | [`/theater/26/260105/5113/`](https://eiga.com/theater/26/260105/5113/) | Large west-Kyoto multiplex with current subtitled films |

### Hyogo — 11

| Cinema | Source owner | Provider identifier/path | Why it belongs |
|---|---|---|---|
| TOHO Cinemas Nishinomiya OS | TOHO | `064` / `064` | Major Hanshin multiplex + IMAX Laser |
| TOHO Cinemas Itami | TOHO | `038` / `038` | Major Hanshin multiplex |
| MOVIX Amagasaki | SMT | `s0100` / `1031` | Existing native adapter family and current subtitled films |
| 109 Cinemas HAT Kobe | eiga | [`/theater/28/280101/5071/`](https://eiga.com/theater/28/280101/5071/); official `tsc=1146` [schedule](https://cinema.109cinemas.net/cgi-bin/pc/site/det.cgi?tsc=1146) | Major Kobe multiplex |
| OS Cinemas Mint Kobe | eiga | [`/theater/28/280102/5072/`](https://eiga.com/theater/28/280102/5072/); official `tsc=21080` [schedule](https://www.oscinemas.net/cgi-bin/pc/site/det.cgi?tsc=21080) | Central Sannomiya mainstream venue |
| kino cinema Kobe Kokusai | eiga | [`/theater/28/280102/5225/`](https://eiga.com/theater/28/280102/5225/) | Central arthouse/mainstream mix |
| OS Cinemas Kobe Harborland | eiga | [`/theater/28/280104/5120/`](https://eiga.com/theater/28/280104/5120/); official `tsc=21120` [schedule](https://www.oscinemas.net/cgi-bin/pc/site/det.cgi?tsc=21120) | Large central Kobe multiplex |
| Cine Libre Kobe | eiga | [`/theater/28/280107/5077/`](https://eiga.com/theater/28/280107/5077/) | First-party [programme](https://ttcg.jp/cinelibre_kobe/) is strongly international/arthouse |
| Motomachi Eigakan | eiga | [`/theater/28/280107/5119/`](https://eiga.com/theater/28/280107/5119/) | Independent Cinema with regular first-party [schedule](https://www.motoei.com/) |
| Tsukaguchi Sun Sun Theater | eiga | [`/theater/28/280202/5083/`](https://eiga.com/theater/28/280202/5083/) | Distinctive foreign/repertory programming; official [schedule](https://www.sunsun.info/schedule/) marks subtitle versions |
| Earth Cinemas Himeji | eiga | [`/theater/28/280401/5122/`](https://eiga.com/theater/28/280401/5122/) | Major western-Hyogo multiplex with current subtitled films |

## Additional qualified candidates

These are sourceable today and frequently or currently show subtitled foreign
films, but add less unique coverage than the initial 36. They are good expansion
candidates if the product intends prefecture-wide rather than population-centre
coverage.

### Osaka

| Cinema | Recommended owner / exact path |
|---|---|
| Abeno Apollo Cinema | eiga — [`/theater/27/270101/5021/`](https://eiga.com/theater/27/270101/5021/) |
| Ogimachi Kinema | eiga — [`/theater/27/270102/5223/`](https://eiga.com/theater/27/270102/5223/) (officially a regular documentary/independent [mini-theater](https://omcube.jp/kinema/)) |
| Planet Plus One | eiga — [`/theater/27/270102/5129/`](https://eiga.com/theater/27/270102/5129/) |
| AEON Cinema Theatus Shinsaibashi | eiga — [`/theater/27/270105/5130/`](https://eiga.com/theater/27/270105/5130/) |
| AEON Cinema Ibaraki | eiga — [`/theater/27/270501/5061/`](https://eiga.com/theater/27/270501/5061/) |
| United Cinemas Kishiwada | eiga — [`/theater/27/270601/5062/`](https://eiga.com/theater/27/270601/5062/) |
| AEON Cinema Rinku Sennan | eiga — [`/theater/27/270701/5063/`](https://eiga.com/theater/27/270701/5063/) |
| Takatsuki Alex Cinema | eiga — [`/theater/27/270801/5224/`](https://eiga.com/theater/27/270801/5224/) |
| 109 Cinemas Minoh | eiga — [`/theater/27/271101/5067/`](https://eiga.com/theater/27/271101/5067/) |
| AEON Cinema Dainichi | eiga — [`/theater/27/271201/5068/`](https://eiga.com/theater/27/271201/5068/) |
| AEON Cinema Shijonawate | eiga — [`/theater/27/271501/5075/`](https://eiga.com/theater/27/271501/5075/) |

### Kyoto

| Cinema | Recommended owner / exact path |
|---|---|
| AEON Cinema Kumiyama | eiga — [`/theater/26/260401/5019/`](https://eiga.com/theater/26/260401/5019/) |
| AEON Cinema Takanohara | eiga — [`/theater/26/260501/5020/`](https://eiga.com/theater/26/260501/5020/) |
| Fukuchiyama Cinema | eiga — [`/theater/26/260201/5017/`](https://eiga.com/theater/26/260201/5017/) |
| Maizuru Yachiyokan | eiga — [`/theater/26/260301/5018/`](https://eiga.com/theater/26/260301/5018/); active regular Cinema, but its `字幕` filter was disabled in this snapshot, so verify frequency before including |

### Hyogo

| Cinema | Recommended owner / exact path |
|---|---|
| Cinema KOBE | eiga — [`/theater/28/280106/5115/`](https://eiga.com/theater/28/280106/5115/) (official [two-film/repertory line-up](https://cinemakobe.jimdofree.com/)) |
| Pal Cinema Shinko-en | eiga — [`/theater/28/280106/5078/`](https://eiga.com/theater/28/280106/5078/) |
| AEON Cinema Akashi | eiga — [`/theater/28/280302/5084/`](https://eiga.com/theater/28/280302/5084/) |
| Cine Pipia 1 | eiga — [`/theater/28/280701/5092/`](https://eiga.com/theater/28/280701/5092/) |
| Cine Pipia 2 | eiga — [`/theater/28/280701/5128/`](https://eiga.com/theater/28/280701/5128/); eiga publishes this as a separate schedule from screen 1 |
| AEON Cinema Sanda Woody Town | eiga — [`/theater/28/280801/5093/`](https://eiga.com/theater/28/280801/5093/) |
| Toyooka Theater | eiga — [`/theater/28/280601/5097/`](https://eiga.com/theater/28/280601/5097/) |
| Plat Ako Cinema | eiga — [`/theater/28/281001/5095/`](https://eiga.com/theater/28/281001/5095/) |
| AEON Cinema Kakogawa | eiga — [`/theater/28/281101/5096/`](https://eiga.com/theater/28/281101/5096/) |
| Sumoto Orion | eiga — [`/theater/28/281201/5098/`](https://eiga.com/theater/28/281201/5098/) |

## Deliberate exclusions / weak matches

| Cinema record | Decision | Reason |
|---|---|---|
| Theater Emu, Osaka (`/theater/27/270103/5228/`) | Exclude | No enabled subtitled-film filter in the snapshot and no clear first-party evidence of the regular foreign-film programming sought by the product |
| Kyoto Museum of Culture Film Theater (`/theater/26/260104/5112/`) | Exclude | Museum/archive programme rather than a regular commercial Cinema; explicitly outside the requested scope |
| Kobe Film Archive (`/theater/28/280105/5221/`) | Exclude | Archive by mission, even though its occasional screenings can be subtitled |
| Kobe Art Village Center (`/theater/28/280106/5116/`) | Exclude | Stale eiga record with no dated schedule in the snapshot; not a reliable regular Schedule Source target |
| Kanato Hall (`/theater/28/280302/5073/`) | Defer | Active dates but no enabled subtitled-film filter in the snapshot; little unique coverage next to AEON Cinema Akashi |

MOVIX Sakai is not a candidate: it is absent from both the current official SMT
theater list and the current Osaka eiga directory (the official site only
retains closure-era notices).

## Schedule Source gaps and ownership recommendation

There is **no blocking gap**:

1. Add the ten TOHO configs, three SMT configs, and two T-Joy configs to their
   existing private maps.
2. Add every other selected Cinema to the existing eiga private map using the
   exact path in the tables.
3. Do not create AEON, 109, OS Cinemas, kino cinema, Tokyo Theatres, or
   independent-Cinema adapters for this expansion. Their current eiga pages
   already expose the dates, subtitle/dub markers, movie records, times, and
   ticket states parsed by `eiga-adapter.ts`.
4. Treat Osaka Station City Cinema and Namba Parks Cinema as `eiga` initially.
   Although SMT identifies them as partner Cinemas, their different origins mean
   they are not additions to the current SMT configuration map alone; direct
   ownership would require transport changes or a new host-aware adapter.

The main residual risk is operational, not discovery: before merging each eiga
Cinema, capture one representative fixture and verify that the page still
contains a multi-day selector and at least one parsed Movie Card. The 2026-08-10
snapshot found 4–7 published days for every recommended initial eiga Cinema.
