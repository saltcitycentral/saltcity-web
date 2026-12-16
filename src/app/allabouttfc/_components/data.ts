/**
 * Everything editable about the site lives here: dates, links, the sections
 * and the designs each one shows.
 *
 * Previews and full-size downloads live in /public/images/allabouttfc.
 */

export const EVENT = {
  name: "The Faith Convention",
  short: "TFC",
  year: 2026,
  theme: "MULTIPLY",
  dates: "8–13 December",
  place: "Warri",
  venue: "Centre of Discipleship",
  address: "20 Okumagba Avenue, Warri",
  /** First session, Tuesday evening. */
  start: "2026-12-08T16:30:00+01:00",
};

export const LINKS = {
  map: "https://www.google.com/maps/search/?api=1&query=20+Okumagba+Avenue+Warri+Delta+State",
  youtube: "https://youtube.com/@saltcitycentral",
  whatsapp: "https://chat.whatsapp.com/BzDAhudAQ3oHblsdtPgwIV?mode=gi_t",
  telegram: "https://t.me/mysaltcity",
  church: "https://www.saltcitycentral.org",
  calendar:
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=The+Faith+Convention+2026+%E2%80%94+MULTIPLY" +
    "&dates=20261208T153000Z/20261213T130000Z" +
    "&location=Centre+of+Discipleship%2C+20+Okumagba+Avenue%2C+Warri%2C+Delta+State",
};

/** Choices on the registration form. */
export const HEARD_VIA = [
  "Banner",
  "Flyer",
  "Rally",
  "Church announcement",
  "WhatsApp",
  "Instagram",
  "Facebook",
  "YouTube",
  "TikTok",
  "Friend or family",
  "Other",
];
/** Choices on the feedback form. */
export const FEEDBACK_TYPES = [
  { title: "Observation", hint: "Something you noticed" },
  { title: "Suggestion", hint: "An idea to make it better" },
  { title: "Appreciation", hint: "Something you're thankful for" },
];
export const FEEDBACK_ABOUT = [
  "Worship",
  "The Word",
  "Prayer",
  "Children's church",
  "Welcome and ushering",
  "Venue and seating",
  "Sound and screens",
  "Livestream",
  "Food",
  "Other",
];
export const AGE_RANGES = ["Under 18", "18–24", "25–34", "35–44", "45–54", "55+"];

export const PARTNER_ACCOUNT = { bank: "Zenith Bank", name: "SaltCity Church", number: "1015095018" };

export type Design = {
  id: string;
  title: string;
  /** The full preview, for the lightbox. */
  src?: string;
  /** A smaller copy for the cards. */
  thumb?: string;
  downloadSrc?: string;
  /** width / height, e.g. 4/5 for 1080×1350. */
  ratio?: number;
  /** Two colours for the placeholder. */
  tone?: [string, string];
};

/** Each section of the page, in order, with its colour and its designs. */
export type Section = {
  id: string;
  no: string;
  title: string;
  kicker: string;
  bg: string;
  fg: string;
  accent: string;
  /** A second colour that drifts through the topic's box. */
  glow: string;
  designs: Design[];
};

const d = (id: string, title: string, tone: [string, string], ratio = 4 / 5): Design => ({ id, title, tone, ratio });
const IMG = "/images/allabouttfc";
const art = (id: string, title: string, file: string): Design => ({
  id, title, src: `${IMG}/${file}.webp`, thumb: `${IMG}/thumbs/${file}.webp`, downloadSrc: `${IMG}/downloads/tfc-2026-${id}.jpg`, ratio: 4 / 5,
});

export const SECTIONS: Section[] = [
  {
    id: "feedback",
    no: "01",
    title: "Share your feedback",
    kicker: "Observations · ideas · thanks",
    bg: "#d9ccff",
    fg: "#16072e",
    accent: "#16072e",
    glow: "#ff9bd2",
    designs: [],
  },
  {
    id: "register",
    no: "02",
    title: "Register for TFC",
    kicker: "Free · takes a minute",
    bg: "#c8f03c",
    fg: "#12060a",
    accent: "#12060a",
    glow: "#fff06a",
    designs: [],
  },
  {
    id: "about",
    no: "03",
    title: "About TFC",
    kicker: "What it is",
    bg: "#c81d0d",
    fg: "#fff4e2",
    accent: "#f7b92f",
    glow: "#ff7a1a",
    designs: [
      art("about-cover", "What is TFC", "about-cover"),
      art("about-1", "A Word of Faith conference", "about-1"),
      art("about-2", "The Word of Faith", "about-2"),
      art("about-3", "A believers’ camp meeting", "about-3"),
      art("about-flyer", "TFC 2026 flyer", "about-flyer"),
    ],
  },
  {
    id: "prepare",
    no: "04",
    title: "How to prepare",
    kicker: "Before you come",
    bg: "#f7b92f",
    fg: "#1a0a05",
    accent: "#c81d0d",
    glow: "#ff8a3d",
    designs: [
      art("prepare-cover", "How to prepare", "prepare-cover"),
      art("prepare-1", "Preparation", "prepare-1"),
      art("prepare-2", "Come for the Word", "prepare-2"),
      art("prepare-3", "Pray", "prepare-3"),
      art("prepare-4", "Plan", "prepare-4"),
      art("prepare-5", "Publicize", "prepare-5"),
    ],
  },
  {
    id: "connect",
    no: "05",
    title: "How to connect",
    kicker: "In the room or online",
    bg: "#1f3cff",
    fg: "#ffffff",
    accent: "#f7b92f",
    glow: "#8b5cff",
    designs: [art("connect-online", "Attend TFC online", "connect-online")],
  },
  {
    id: "confessions",
    no: "06",
    title: "TFC confessions",
    kicker: "Say it out loud",
    bg: "#e8540f",
    fg: "#fff4e2",
    accent: "#1a0a05",
    glow: "#ffcf3f",
    designs: [
      art("conf-cover", "TFC confession", "confessions-cover"),
      art("conf-1", "Confession · prayer", "confessions-1"),
      art("conf-2", "Confession · people", "confessions-2"),
      art("conf-3", "Confession · the Spirit", "confessions-3"),
    ],
  },
  {
    id: "children",
    no: "07",
    title: "Children care",
    kicker: "Children Faith Convention",
    bg: "#ff8fc8",
    fg: "#2a0a1e",
    accent: "#1f3cff",
    glow: "#b98bff",
    designs: [
      art("kids-1", "Children Faith Convention", "children"),
    ],
  },
  {
    id: "schedule",
    no: "08",
    title: "TFC schedule",
    kicker: "Six days",
    bg: "#0b6e5f",
    fg: "#f2fff9",
    accent: "#f7b92f",
    glow: "#34d399",
    designs: [d("schedule-1", "TFC schedule", ["#073f37", "#38c3a0"])],
  },
  {
    id: "kpi",
    no: "09",
    title: "TFC KPI",
    kicker: "What we're believing for",
    bg: "#5b2bd6",
    fg: "#f6f1ff",
    accent: "#f7b92f",
    glow: "#ff5fa2",
    designs: [d("kpi-1", "TFC KPI", ["#2a0f7a", "#ff5fa2"])],
  },
  {
    id: "playlist",
    no: "10",
    title: "TFC playlist",
    kicker: "Songs for the week",
    bg: "#00b3c7",
    fg: "#06222a",
    accent: "#fff4e2",
    glow: "#2f6bff",
    designs: [
      art("playlist-cover", "TFC playlist", "playlist-cover"),
      art("playlist-day2", "Day 2 playlist", "playlist-day2"),
      art("playlist-day3", "Day 3 playlist", "playlist-day3"),
      art("playlist-day4", "Day 4 playlist", "playlist-day4"),
      art("playlist-day5", "Day 5 playlist", "playlist-day5"),
      art("playlist-day6", "Day 6 playlist", "playlist-day6"),
    ],
  },
  {
    id: "partner",
    no: "11",
    title: "Partner",
    kicker: "Sow into the convention",
    bg: "#fff4e2",
    fg: "#1a0a05",
    accent: "#c81d0d",
    glow: "#ffc56b",
    designs: [art("partner-1", "Partner with TFC", "prepare-6")],
  },
];

export const SCHEDULE = [
  { day: "Tue", date: "8 Dec", items: [{ time: "4:30 PM", what: "The Blessing of Sons" }] },
  { day: "Wed", date: "9 Dec", items: [{ time: "9:00 AM", what: "Morning session" }, { time: "4:30 PM", what: "Evening session" }] },
  { day: "Thu", date: "10 Dec", items: [{ time: "9:00 AM", what: "Morning session" }, { time: "4:30 PM", what: "Evening session" }] },
  { day: "Fri", date: "11 Dec", items: [{ time: "9:00 AM", what: "Morning session" }, { time: "4:30 PM", what: "Evening session" }] },
  { day: "Sat", date: "12 Dec", items: [{ time: "9:00 AM", what: "School of Ministry" }, { time: "Evening", what: "Joy Night" }] },
  { day: "Sun", date: "13 Dec", items: [{ time: "9:00 AM", what: "TFC Thanksgiving" }] },
];
