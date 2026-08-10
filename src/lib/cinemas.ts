import type { ScheduleSource, ScheduleSourceId } from "./schedule-model";

export type Cinema = {
  slug: string;
  name: string;
  area: string;
  prefecture: Prefecture;
  regionId: RegionId;
  coordinates: {
    lat: number;
    lng: number;
  };
  imax: "imax" | "imaxLaser" | null;
  source: ScheduleSource;
};

export type RegionId = "tokyo" | "kansai";

export type Prefecture = "Tokyo" | "Osaka" | "Kyoto" | "Hyogo";

export type Region = {
  id: RegionId;
  name: string;
};

export type RegionContext = {
  region: Region;
  cinemas: Cinema[];
  defaultCinema: Cinema;
  imaxCapableCinemas: Cinema[];
};

type CinemaReference = Omit<Cinema, "source" | "regionId" | "prefecture"> & {
  sourceId: ScheduleSourceId;
};

const SCHEDULE_SOURCES = {
  toho: { id: "toho", name: "TOHO Cinemas" },
  smt: { id: "smt", name: "SMT Cinemas" },
  tjoy: { id: "tjoy", name: "T-Joy" },
  eiga: { id: "eiga", name: "eiga.com" },
} satisfies Record<ScheduleSourceId, ScheduleSource>;

const REGIONS = {
  tokyo: { id: "tokyo", name: "Tokyo" },
  kansai: { id: "kansai", name: "Kansai" },
} satisfies Record<RegionId, Region>;

export const SUPPORTED_REGION_IDS = ["tokyo", "kansai"] as const;
export const DEFAULT_REGION_ID: RegionId = "tokyo";
export const DEFAULT_CINEMA_SLUG = "ikebukuro";
export const DEFAULT_KANSAI_CINEMA_SLUG = "t-joy-umeda";

const TOKYO_CINEMA_REFERENCES = [
  {
    slug: "hibiya",
    name: "Hibiya Toho",
    area: "Hibiya",
    coordinates: { lat: 35.6730666, lng: 139.7594149 },
    imax: "imaxLaser",
    sourceId: "toho",
  },
  {
    slug: "chanter",
    name: "Chanter Toho",
    area: "Hibiya",
    coordinates: { lat: 35.6734305, lng: 139.7604959 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "marunouchi-piccadilly",
    name: "Marunouchi Piccadilly",
    area: "Marunouchi",
    coordinates: { lat: 35.6736278, lng: 139.7627443 },
    imax: null,
    sourceId: "smt",
  },
  {
    slug: "shinjuku",
    name: "Shinjuku Toho",
    area: "Shinjuku",
    coordinates: { lat: 35.6951537, lng: 139.7019637 },
    imax: "imaxLaser",
    sourceId: "toho",
  },
  {
    slug: "shinjuku-wald-9",
    name: "Shinjuku Wald 9",
    area: "Shinjuku",
    coordinates: { lat: 35.6901173, lng: 139.7059134 },
    imax: null,
    sourceId: "tjoy",
  },
  {
    slug: "t-joy-seibu-oizumi",
    name: "T-Joy SEIBU Oizumi",
    area: "Oizumi",
    coordinates: { lat: 35.752383, lng: 139.594855 },
    imax: null,
    sourceId: "tjoy",
  },
  {
    slug: "shinjuku-piccadilly",
    name: "Shinjuku Piccadilly",
    area: "Shinjuku",
    coordinates: { lat: 35.6926548, lng: 139.7037539 },
    imax: null,
    sourceId: "smt",
  },
  {
    slug: "t-joy-prince-shinagawa",
    name: "T-Joy PRINCE Shinagawa",
    area: "Shinagawa",
    coordinates: { lat: 35.6276353, lng: 139.7367036 },
    imax: "imax",
    sourceId: "tjoy",
  },
  {
    slug: "ikebukuro",
    name: "Ikebukuro Toho",
    area: "Ikebukuro",
    coordinates: { lat: 35.7323633, lng: 139.7154911 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "nihonbashi",
    name: "Nihonbashi Toho",
    area: "Nihonbashi",
    coordinates: { lat: 35.6869786, lng: 139.7748976 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "ueno",
    name: "Ueno Toho",
    area: "Ueno",
    coordinates: { lat: 35.7068718, lng: 139.7731586 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "roppongi-hills",
    name: "Roppongi Hills Toho",
    area: "Roppongi",
    coordinates: { lat: 35.6595169, lng: 139.729227 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "shibuya",
    name: "Shibuya Toho",
    area: "Shibuya",
    coordinates: { lat: 35.6591861, lng: 139.6988833 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "oimachi",
    name: "Oimachi Toho",
    area: "Oimachi",
    coordinates: { lat: 35.6084367, lng: 139.7325967 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "nishiarai",
    name: "Nishiarai Toho",
    area: "Nishiarai",
    coordinates: { lat: 35.7745552, lng: 139.7856383 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "minamiosawa",
    name: "Minamiosawa Toho",
    area: "Minamiosawa",
    coordinates: { lat: 35.6148156, lng: 139.3805838 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "fuchu",
    name: "Fuchu Toho",
    area: "Fuchu",
    coordinates: { lat: 35.6713819, lng: 139.4809623 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "tachikawa-tachihi",
    name: "Tachikawa Tachihi Toho",
    area: "Tachikawa",
    coordinates: { lat: 35.7125451, lng: 139.4161569 },
    imax: "imax",
    sourceId: "toho",
  },
  {
    slug: "kinshicho",
    name: "Kinshicho Toho",
    area: "Kinshicho",
    coordinates: { lat: 35.6963172, lng: 139.8156414 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "grand-cinema-sunshine",
    name: "Grand Cinema Sunshine",
    area: "Ikebukuro",
    coordinates: { lat: 35.730497, lng: 139.716437 },
    imax: "imaxLaser",
    sourceId: "eiga",
  },
  {
    slug: "109-premium-shinjuku",
    name: "109 Cinemas Premium Shinjuku",
    area: "Shinjuku",
    coordinates: { lat: 35.695921, lng: 139.70072 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "united-cinemas-toyosu",
    name: "United Cinemas Toyosu",
    area: "Toyosu",
    coordinates: { lat: 35.655693, lng: 139.791796 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cinema-sunshine-heiwajima",
    name: "Cinema Sunshine Heiwajima",
    area: "Ota",
    coordinates: { lat: 35.583436, lng: 139.738502 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "109-futakotamagawa",
    name: "109 Cinemas Futakotamagawa",
    area: "Setagaya",
    coordinates: { lat: 35.611305, lng: 139.629419 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "bunkamura-le-cinema",
    name: "Bunkamura Le Cinema Shibuya-Miyashita",
    area: "Shibuya",
    coordinates: { lat: 35.660156, lng: 139.702394 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "human-trust-shibuya",
    name: "Human Trust Cinema Shibuya",
    area: "Shibuya",
    coordinates: { lat: 35.66152, lng: 139.703002 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "image-forum",
    name: "Theatre Image Forum",
    area: "Shibuya",
    coordinates: { lat: 35.661337, lng: 139.70872 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "eurospace",
    name: "Eurospace",
    area: "Shibuya",
    coordinates: { lat: 35.659791, lng: 139.695281 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cinema-vera",
    name: "Cinema Vera Shibuya",
    area: "Shibuya",
    coordinates: { lat: 35.659791, lng: 139.695281 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cine-quinto",
    name: "Cine Quinto",
    area: "Shibuya",
    coordinates: { lat: 35.660922, lng: 139.69949 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "white-cine-quinto",
    name: "White Cine Quinto",
    area: "Shibuya",
    coordinates: { lat: 35.662194, lng: 139.698863 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "shibuya-humax",
    name: "Shibuya HUMAX Cinema",
    area: "Shibuya",
    coordinates: { lat: 35.661331, lng: 139.699768 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "yebisu-garden-cinema",
    name: "Yebisu Garden Cinema",
    area: "Ebisu",
    coordinates: { lat: 35.642292, lng: 139.713597 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "shinjuku-musashinokan",
    name: "Shinjuku Musashinokan",
    area: "Shinjuku",
    coordinates: { lat: 35.691199, lng: 139.701959 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "theatre-shinjuku",
    name: "Theatre Shinjuku",
    area: "Shinjuku",
    coordinates: { lat: 35.691423, lng: 139.705398 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cinemart-shinjuku",
    name: "Cinemart Shinjuku",
    area: "Shinjuku",
    coordinates: { lat: 35.691596, lng: 139.705401 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "ks-cinema",
    name: "K's cinema",
    area: "Shinjuku",
    coordinates: { lat: 35.689571, lng: 139.702752 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "kino-cinema-shinjuku",
    name: "kino cinema Shinjuku",
    area: "Shinjuku",
    coordinates: { lat: 35.691596, lng: 139.705401 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "human-trust-yurakucho",
    name: "Human Trust Cinema Yurakucho",
    area: "Yurakucho",
    coordinates: { lat: 35.674173, lng: 139.763817 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "kadokawa-yurakucho",
    name: "Kadokawa Cinema Yurakucho",
    area: "Yurakucho",
    coordinates: { lat: 35.675214, lng: 139.763333 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cine-switch-ginza",
    name: "Cine Switch Ginza",
    area: "Ginza",
    coordinates: { lat: 35.672332, lng: 139.764657 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "shin-bungeiza",
    name: "Shin-Bungeiza",
    area: "Ikebukuro",
    coordinates: { lat: 35.731774, lng: 139.714584 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cinema-rosa",
    name: "Cinema Rosa",
    area: "Ikebukuro",
    coordinates: { lat: 35.732439, lng: 139.710615 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "pole-pole-higashi-nakano",
    name: "Pole Pole Higashi-Nakano",
    area: "Higashi-Nakano",
    coordinates: { lat: 35.706115, lng: 139.68474 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "stranger",
    name: "Stranger",
    area: "Kikukawa",
    coordinates: { lat: 35.688731, lng: 139.806456 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "meguro-cinema",
    name: "Meguro Cinema",
    area: "Meguro",
    coordinates: { lat: 35.634434, lng: 139.715784 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "waseda-shochiku",
    name: "Waseda Shochiku",
    area: "Takadanobaba",
    coordinates: { lat: 35.711352, lng: 139.704252 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "laputa-asagaya",
    name: "Laputa Asagaya",
    area: "Asagaya",
    coordinates: { lat: 35.705906, lng: 139.635467 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "uplink-kichijoji",
    name: "Uplink Kichijoji",
    area: "Kichijoji",
    coordinates: { lat: 35.703489, lng: 139.579595 },
    imax: null,
    sourceId: "eiga",
  },
] as const satisfies readonly CinemaReference[];

type KansaiCinemaReference = CinemaReference & {
  prefecture: Exclude<Prefecture, "Tokyo">;
};

const KANSAI_CINEMA_REFERENCES = [
  {
    slug: "umeda-toho",
    name: "Umeda Toho",
    area: "Umeda",
    prefecture: "Osaka",
    coordinates: { lat: 34.7034245, lng: 135.500214 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "namba-toho",
    name: "Namba Toho",
    area: "Namba",
    prefecture: "Osaka",
    coordinates: { lat: 34.665826, lng: 135.5021265 },
    imax: "imax",
    sourceId: "toho",
  },
  {
    slug: "senboku-toho",
    name: "Senboku Toho",
    area: "Senboku",
    prefecture: "Osaka",
    coordinates: { lat: 34.479447, lng: 135.500184 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "otori-toho",
    name: "Otori Toho",
    area: "Otori",
    prefecture: "Osaka",
    coordinates: { lat: 34.524639, lng: 135.459306 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "kuzuha-mall-toho",
    name: "Kuzuha Mall Toho",
    area: "Kuzuha",
    prefecture: "Osaka",
    coordinates: { lat: 34.860102, lng: 135.677486 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "seven-park-amami-toho",
    name: "Seven Park Amami Toho",
    area: "Amami",
    prefecture: "Osaka",
    coordinates: { lat: 34.592347, lng: 135.542296 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "lalaport-kadoma-toho",
    name: "LaLaport Kadoma Toho",
    area: "Kadoma",
    prefecture: "Osaka",
    coordinates: { lat: 34.729394, lng: 135.585584 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "movix-yao",
    name: "MOVIX Yao",
    area: "Yao",
    prefecture: "Osaka",
    coordinates: { lat: 34.632476, lng: 135.606063 },
    imax: null,
    sourceId: "smt",
  },
  {
    slug: "t-joy-umeda",
    name: "T-Joy Umeda",
    area: "Umeda",
    prefecture: "Osaka",
    coordinates: { lat: 34.700614, lng: 135.498518 },
    imax: null,
    sourceId: "tjoy",
  },
  {
    slug: "osaka-station-city-cinema",
    name: "Osaka Station City Cinema",
    area: "Umeda",
    prefecture: "Osaka",
    coordinates: { lat: 34.703253, lng: 135.496257 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "namba-parks-cinema",
    name: "Namba Parks Cinema",
    area: "Namba",
    prefecture: "Osaka",
    coordinates: { lat: 34.661791, lng: 135.501799 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "109-osaka-expocity",
    name: "109 Cinemas Osaka Expocity",
    area: "Expocity",
    prefecture: "Osaka",
    coordinates: { lat: 34.8048, lng: 135.535655 },
    imax: "imaxLaser",
    sourceId: "eiga",
  },
  {
    slug: "theatre-umeda",
    name: "Theatre Umeda",
    area: "Umeda",
    prefecture: "Osaka",
    coordinates: { lat: 34.705286, lng: 135.490566 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "kino-cinema-shinsaibashi",
    name: "kino cinema Shinsaibashi",
    area: "Shinsaibashi",
    prefecture: "Osaka",
    coordinates: { lat: 34.672424, lng: 135.498797 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cine-nouveau",
    name: "Cine Nouveau",
    area: "Kujo",
    prefecture: "Osaka",
    coordinates: { lat: 34.674305, lng: 135.47542 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cine-nouveau-x",
    name: "Cine Nouveau X",
    area: "Kujo",
    prefecture: "Osaka",
    coordinates: { lat: 34.674294, lng: 135.475418 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "seventh-art-theater",
    name: "7th Art Theater",
    area: "Juso",
    prefecture: "Osaka",
    coordinates: { lat: 34.718901, lng: 135.480564 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "theater-seven",
    name: "Theater Seven",
    area: "Juso",
    prefecture: "Osaka",
    coordinates: { lat: 34.718901, lng: 135.480564 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "nijo-toho",
    name: "Nijo Toho",
    area: "Nijo",
    prefecture: "Kyoto",
    coordinates: { lat: 35.009518, lng: 135.741102 },
    imax: "imaxLaser",
    sourceId: "toho",
  },
  {
    slug: "movix-kyoto",
    name: "MOVIX Kyoto",
    area: "Kawaramachi",
    prefecture: "Kyoto",
    coordinates: { lat: 35.008228, lng: 135.767735 },
    imax: null,
    sourceId: "smt",
  },
  {
    slug: "t-joy-kyoto",
    name: "T-Joy Kyoto",
    area: "Kyoto Station",
    prefecture: "Kyoto",
    coordinates: { lat: 34.98268, lng: 135.754597 },
    imax: null,
    sourceId: "tjoy",
  },
  {
    slug: "kyoto-cinema",
    name: "Kyoto Cinema",
    area: "Karasuma",
    prefecture: "Kyoto",
    coordinates: { lat: 35.003123, lng: 135.759147 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "uplink-kyoto",
    name: "Uplink Kyoto",
    area: "Karasuma Oike",
    prefecture: "Kyoto",
    coordinates: { lat: 35.009553, lng: 135.760194 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "demachiza",
    name: "Demachiza",
    area: "Demachiyanagi",
    prefecture: "Kyoto",
    coordinates: { lat: 35.030223, lng: 135.769009 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "aeon-cinema-kyoto-katsuragawa",
    name: "AEON Cinema Kyoto Katsuragawa",
    area: "Katsuragawa",
    prefecture: "Kyoto",
    coordinates: { lat: 34.963521, lng: 135.707944 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "nishinomiya-os-toho",
    name: "Nishinomiya OS Toho",
    area: "Nishinomiya",
    prefecture: "Hyogo",
    coordinates: { lat: 34.743715, lng: 135.359949 },
    imax: "imaxLaser",
    sourceId: "toho",
  },
  {
    slug: "itami-toho",
    name: "Itami Toho",
    area: "Itami",
    prefecture: "Hyogo",
    coordinates: { lat: 34.781448, lng: 135.423889 },
    imax: null,
    sourceId: "toho",
  },
  {
    slug: "movix-amagasaki",
    name: "MOVIX Amagasaki",
    area: "Amagasaki",
    prefecture: "Hyogo",
    coordinates: { lat: 34.733562, lng: 135.431487 },
    imax: null,
    sourceId: "smt",
  },
  {
    slug: "109-hat-kobe",
    name: "109 Cinemas HAT Kobe",
    area: "HAT Kobe",
    prefecture: "Hyogo",
    coordinates: { lat: 34.699326, lng: 135.214381 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "os-cinemas-mint-kobe",
    name: "OS Cinemas Mint Kobe",
    area: "Sannomiya",
    prefecture: "Hyogo",
    coordinates: { lat: 34.694496, lng: 135.196064 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "kino-cinema-kobe-kokusai",
    name: "kino cinema Kobe Kokusai",
    area: "Sannomiya",
    prefecture: "Hyogo",
    coordinates: { lat: 34.692137, lng: 135.195814 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "os-cinemas-kobe-harborland",
    name: "OS Cinemas Kobe Harborland",
    area: "Harborland",
    prefecture: "Hyogo",
    coordinates: { lat: 34.679382, lng: 135.182648 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "cine-libre-kobe",
    name: "Cine Libre Kobe",
    area: "Motomachi",
    prefecture: "Hyogo",
    coordinates: { lat: 34.689435, lng: 135.192381 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "motomachi-eigakan",
    name: "Motomachi Eigakan",
    area: "Motomachi",
    prefecture: "Hyogo",
    coordinates: { lat: 34.686665, lng: 135.183903 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "tsukaguchi-sun-sun-theater",
    name: "Tsukaguchi Sun Sun Theater",
    area: "Tsukaguchi",
    prefecture: "Hyogo",
    coordinates: { lat: 34.752343, lng: 135.416427 },
    imax: null,
    sourceId: "eiga",
  },
  {
    slug: "earth-cinemas-himeji",
    name: "Earth Cinemas Himeji",
    area: "Himeji",
    prefecture: "Hyogo",
    coordinates: { lat: 34.827224, lng: 134.693805 },
    imax: "imax",
    sourceId: "eiga",
  },
] as const satisfies readonly KansaiCinemaReference[];

type AnyCinemaReference =
  | (typeof TOKYO_CINEMA_REFERENCES)[number]
  | (typeof KANSAI_CINEMA_REFERENCES)[number];

export type CinemaSlugFor<SourceId extends ScheduleSourceId> = Extract<
  AnyCinemaReference,
  { sourceId: SourceId }
>["slug"];

export const TOKYO_CINEMAS: Cinema[] = TOKYO_CINEMA_REFERENCES.map(
  ({ sourceId, ...cinema }) => ({
    ...cinema,
    prefecture: "Tokyo",
    regionId: "tokyo",
    source: SCHEDULE_SOURCES[sourceId],
  }),
);

export const KANSAI_CINEMAS: Cinema[] = KANSAI_CINEMA_REFERENCES.map(
  ({ sourceId, ...cinema }) => ({
    ...cinema,
    regionId: "kansai",
    source: SCHEDULE_SOURCES[sourceId],
  }),
);

export const IMAX_CAPABLE_CINEMAS = TOKYO_CINEMAS.filter(
  (cinema) => cinema.imax,
);

export function getRegionContext(
  rawRegion: string | string[] | undefined,
): RegionContext {
  const rawValue = Array.isArray(rawRegion) ? rawRegion[0] : rawRegion;
  const regionId: RegionId = rawValue === "kansai" ? "kansai" : "tokyo";
  const cinemas = regionId === "kansai" ? KANSAI_CINEMAS : TOKYO_CINEMAS;
  const defaultSlug = regionId === "kansai"
    ? DEFAULT_KANSAI_CINEMA_SLUG
    : DEFAULT_CINEMA_SLUG;
  const defaultCinema = cinemas.find((cinema) => cinema.slug === defaultSlug) ??
    cinemas[0];

  return {
    region: REGIONS[regionId],
    cinemas,
    defaultCinema,
    imaxCapableCinemas: cinemas.filter((cinema) => cinema.imax),
  };
}

export function getCinemaBySlug(
  slug: string | undefined,
  regionId: RegionId = DEFAULT_REGION_ID,
): Cinema {
  const context = getRegionContext(regionId);
  return (
    context.cinemas.find((cinema) => cinema.slug === slug) ??
    context.defaultCinema
  );
}
