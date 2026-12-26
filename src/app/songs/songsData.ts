// src/app/songs/songsData.ts
// Links checked against Spotify, Apple Music and YouTube Music on 26 December 2026.

export type Links = {
  spotify?: string;
  appleMusic?: string;
  youtubeMusic?: string;
  /** A music video on YouTube, where there is one. */
  youtube?: string;
};

export type Track = {
  title: string;
  length: string;
  /** Who leads the song, when it differs from the album. */
  note?: string;
  links: Links;
};

export type Release = {
  id: string;
  kind: "Album" | "Single";
  title: string;
  /** How the stores show it, e.g. "LIVE ACOUSTIC". */
  version?: string;
  artist: string;
  released: string; // YYYY-MM-DD
  cover: string;
  description: string;
  links: Links;
  tracks: Track[];
};

export const RELEASES: Release[] = [
  {
    id: "songs-in-the-night",
    kind: "Album",
    title: "Songs in the Night",
    version: "Live Acoustic",
    artist: "Pastor Tobore David, with Kome Philip and Okonmah M.K",
    released: "2026-04-04",
    cover: "/images/songs/songs-in-the-night.webp",
    description:
      "Ten songs recorded live and acoustic, from Hiding Place to It Ends with Me Praising.",
    links: {
      spotify: "https://open.spotify.com/album/0tD1Swp80lmWIqoKanzEoj",
      appleMusic: "https://music.apple.com/album/songs-in-the-night-live-acoustic-feat-kome-philip-okonmah-m-k/1890272005",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_kVO0vvfoqszp9MwE6PJf2q-neg8U3Ro8Q",
    },
    tracks: [
      { title: "Hiding Place", length: "6:06", links: { spotify: "https://open.spotify.com/track/2yV0ODqQIBvO7nNUaMtFxt", appleMusic: "https://music.apple.com/album/hiding-place-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272012", youtubeMusic: "https://music.youtube.com/watch?v=9WkjAVopWDc" } },
      { title: "Lead Me to the Rock", length: "5:08", links: { spotify: "https://open.spotify.com/track/4c0yjW5dGer7rEcE5MfgBT", appleMusic: "https://music.apple.com/album/lead-me-to-the-rock-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272015", youtubeMusic: "https://music.youtube.com/watch?v=8KyBDHnOu6Y" } },
      { title: "I Will Trust You", length: "2:22", note: "Led by Karis Ugo", links: { spotify: "https://open.spotify.com/track/5XbFo4k2UU03xjfBjKfCQJ", appleMusic: "https://music.apple.com/album/i-will-trust-you-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272017", youtubeMusic: "https://music.youtube.com/watch?v=Ke-1Ks15Ud0" } },
      { title: "Moments (You Are Here)", length: "14:00", links: { spotify: "https://open.spotify.com/track/2nBeIl7TTfXegs6UjNRpkK", appleMusic: "https://music.apple.com/album/moments-you-are-here-feat-kome-philip-okonmah-m-k-live/1890272005?i=1890272019", youtubeMusic: "https://music.youtube.com/watch?v=FARDKedbPL0" } },
      { title: "None Like Our God", length: "4:52", links: { spotify: "https://open.spotify.com/track/6im9vMybTLjEG8rHgmLZNz", appleMusic: "https://music.apple.com/album/none-like-our-god-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272210", youtubeMusic: "https://music.youtube.com/watch?v=V1xJvHFrkd4" } },
      { title: "My Head Stays Up", length: "3:26", links: { spotify: "https://open.spotify.com/track/0yZkXSEZ7wkWQbDrL0g6pd", appleMusic: "https://music.apple.com/album/my-head-stays-up-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272211", youtubeMusic: "https://music.youtube.com/watch?v=WsDMDgtceII" } },
      { title: "Songs in the Night", length: "4:16", links: { spotify: "https://open.spotify.com/track/7o403VY1KDFP5k0QnVIVY7", appleMusic: "https://music.apple.com/album/songs-in-the-night-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272214", youtubeMusic: "https://music.youtube.com/watch?v=9QKWK43pxho" } },
      { title: "Heads or Tails", length: "5:56", links: { spotify: "https://open.spotify.com/track/14xgliexps95tem86BviQZ", appleMusic: "https://music.apple.com/album/heads-or-tails-feat-kome-philip-okonmah-m-k-live-acoustic/1890272005?i=1890272215", youtubeMusic: "https://music.youtube.com/watch?v=CXmzoOXSHGI" } },
      { title: "Joy in the Holy Ghost", length: "7:30", links: { spotify: "https://open.spotify.com/track/5K5sp8JkXT8YvrRgnkAcSq", appleMusic: "https://music.apple.com/album/joy-in-the-holy-ghost-feat-okonmah-m-k-kome-philip/1890272005?i=1890272218", youtubeMusic: "https://music.youtube.com/watch?v=-LJQP7PquWo" } },
      { title: "It Ends with Me Praising", length: "7:06", links: { spotify: "https://open.spotify.com/track/6qBavc6DbjoncGXVKHrPhA", appleMusic: "https://music.apple.com/album/it-ends-with-me-praising-feat-kome-philip-okonmah-m-k/1890272005?i=1890272221", youtubeMusic: "https://music.youtube.com/watch?v=Ihzll5LNUl4" } },
    ],
  },
  {
    id: "rest-all-over-live",
    kind: "Single",
    title: "Rest All Over",
    version: "Live",
    artist: "SaltWorship, featuring Kome Philip",
    released: "2025-11-29",
    cover: "/images/rest_all_over.jpeg",
    description: "A live single from SaltWorship, led by Kome Philip.",
    links: {
      spotify: "https://open.spotify.com/album/4yLHmymXOquKLXK9yOMKep",
      appleMusic: "https://music.apple.com/album/rest-all-over-live-feat-kome-philip-single/1858832795",
      youtubeMusic: "https://music.youtube.com/watch?v=__h-31r0W0E",
    },
    tracks: [
      { title: "Rest All Over", length: "7:38", links: { spotify: "https://open.spotify.com/track/2rQtrAKRoMi13EF7OHtmVb", appleMusic: "https://music.apple.com/album/rest-all-over-feat-kome-philip-live/1858832795?i=1858832803", youtubeMusic: "https://music.youtube.com/watch?v=__h-31r0W0E" } },
    ],
  },
  {
    id: "make-me-wise",
    kind: "Single",
    title: "Make Me Wise",
    artist: "Pastor Tobore David, featuring Greatman Takit",
    released: "2025-04-13",
    cover: "/images/make-me-wise.jpeg",
    description: "An 18-minute song, with an official video on SaltWorshipTV.",
    links: {
      spotify: "https://open.spotify.com/album/0VcYQici6zyIGhPbmYglhY",
      appleMusic: "https://music.apple.com/album/make-me-wise-feat-greatman-takit-ep/1808082579",
      youtubeMusic: "https://music.youtube.com/watch?v=vFa9VQ5-rQQ",
      youtube: "https://www.youtube.com/watch?v=10NafTV_7Kc",
    },
    tracks: [
      { title: "Make Me Wise", length: "18:41", links: { spotify: "https://open.spotify.com/track/1yoVyH52xvXzXIYXnB5b41", appleMusic: "https://music.apple.com/album/make-me-wise-feat-greatman-takit/1808082579?i=1808082583", youtubeMusic: "https://music.youtube.com/watch?v=vFa9VQ5-rQQ", youtube: "https://www.youtube.com/watch?v=10NafTV_7Kc" } },
    ],
  },
  {
    id: "surrender-live",
    kind: "Album",
    title: "Surrender",
    version: "Live",
    artist: "SaltWorship",
    released: "2020-06-08",
    cover: "/images/surrender.jpeg",
    description:
      "The collective album: eighteen songs recorded live in our gatherings, a heart of surrender and encounter with God's presence.",
    links: {
      spotify: "https://open.spotify.com/album/4mtA1xXc6jPakv8NFuG8r2",
      appleMusic: "https://music.apple.com/album/surrender-live/1522115641",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_lOMobPXNX6d2aqJ0U0JNQnHp8EfyxXWfg",
    },
    tracks: [
      { title: "Surrender", length: "3:40", links: { spotify: "https://open.spotify.com/track/7INWMgqAj1vfsiu1WIpLwW", appleMusic: "https://music.apple.com/album/surrender-live/1522115641?i=1522115642", youtubeMusic: "https://music.youtube.com/watch?v=fbGlCTEnZWw" } },
      { title: "Let Your Presence Fall", length: "6:50", links: { spotify: "https://open.spotify.com/track/46VhCBmf13ojhsHRHVAgKX", appleMusic: "https://music.apple.com/album/let-your-presence-fall-live/1522115641?i=1522115644", youtubeMusic: "https://music.youtube.com/watch?v=zZsvIzeGyXM" } },
      { title: "Invade Us", length: "8:36", links: { spotify: "https://open.spotify.com/track/3xLZxPzgyQBVU2g8LuzA6D", appleMusic: "https://music.apple.com/album/invade-us-live/1522115641?i=1522115976", youtubeMusic: "https://music.youtube.com/watch?v=dKbCXzph7cQ" } },
      { title: "Thirsty Lord", length: "6:42", links: { spotify: "https://open.spotify.com/track/4no6CH1bgKxLCGYZPWYTMC", appleMusic: "https://music.apple.com/album/thirsty-lord-live/1522115641?i=1522115978", youtubeMusic: "https://music.youtube.com/watch?v=LozesrbcYuM" } },
      { title: "One Encounter", length: "9:46", links: { spotify: "https://open.spotify.com/track/3ysltjGjQXET5rZBgacYWW", appleMusic: "https://music.apple.com/album/one-encounter-live/1522115641?i=1522115980", youtubeMusic: "https://music.youtube.com/watch?v=DKArckDjADw" } },
      { title: "Living Water", length: "8:02", links: { spotify: "https://open.spotify.com/track/2CwiShBoLE3NwHqt22IfWf", appleMusic: "https://music.apple.com/album/living-water-live/1522115641?i=1522115981", youtubeMusic: "https://music.youtube.com/watch?v=rXX8jCq97zk" } },
      { title: "Running After You", length: "12:19", links: { spotify: "https://open.spotify.com/track/7xTEDhWY5kTyvNYvaOZviE", appleMusic: "https://music.apple.com/album/running-after-you-live/1522115641?i=1522115983", youtubeMusic: "https://music.youtube.com/watch?v=9N0Zu6j5ENg" } },
      { title: "Jesus Loves You", length: "4:29", links: { spotify: "https://open.spotify.com/track/1n9UOqs3GbcFXz6o6RQvU3", appleMusic: "https://music.apple.com/album/jesus-loves-you-live/1522115641?i=1522115985", youtubeMusic: "https://music.youtube.com/watch?v=p1iChNEDqwo" } },
      { title: "Apple of His Eyes", length: "5:08", links: { spotify: "https://open.spotify.com/track/3jSVZi8CjUiqXYi2Wd41CZ", appleMusic: "https://music.apple.com/album/apple-of-his-eyes-live/1522115641?i=1522115987", youtubeMusic: "https://music.youtube.com/watch?v=9WSEQd7wLlQ" } },
      { title: "All Yours", length: "8:34", links: { spotify: "https://open.spotify.com/track/3jibRpKlbJeuDJ0XGRKPUK", appleMusic: "https://music.apple.com/album/all-yours-live/1522115641?i=1522115988", youtubeMusic: "https://music.youtube.com/watch?v=lVwbTrJ2OQg" } },
      { title: "Closer", length: "9:33", links: { spotify: "https://open.spotify.com/track/5S8fwdstEGvVnj8Jhia4fs", appleMusic: "https://music.apple.com/album/closer-live/1522115641?i=1522115989", youtubeMusic: "https://music.youtube.com/watch?v=IKGNqkQnHRw" } },
      { title: "Altar", length: "6:52", links: { spotify: "https://open.spotify.com/track/0NAKJGQ1dTH218zgyxlvmw", appleMusic: "https://music.apple.com/album/altar-live/1522115641?i=1522115990", youtubeMusic: "https://music.youtube.com/watch?v=79zLriOEOU8" } },
      { title: "Holy Ghost and Fire", length: "10:51", links: { spotify: "https://open.spotify.com/track/44ikd81QlrRgWhkSGi63ym", appleMusic: "https://music.apple.com/album/holy-ghost-and-fire-live/1522115641?i=1522115991", youtubeMusic: "https://music.youtube.com/watch?v=VGQqq4IdEY4" } },
      { title: "Miracles", length: "7:02", links: { spotify: "https://open.spotify.com/track/7kfAT5mZRfn7PENBLueux6", appleMusic: "https://music.apple.com/album/miracles-live/1522115641?i=1522115992", youtubeMusic: "https://music.youtube.com/watch?v=Jt4zuqtDoA4" } },
      { title: "All the Way", length: "7:44", links: { spotify: "https://open.spotify.com/track/3EkKLGeLzA6wF5aYYAIAv6", appleMusic: "https://music.apple.com/album/all-the-way-live/1522115641?i=1522115994", youtubeMusic: "https://music.youtube.com/watch?v=Q6VC3St0o00" } },
      { title: "Jesus", length: "4:28", links: { spotify: "https://open.spotify.com/track/4RH3ETKRboQxYpRGj3uIxL", appleMusic: "https://music.apple.com/album/jesus-live/1522115641?i=1522115995", youtubeMusic: "https://music.youtube.com/watch?v=BJsYwB_Ldwo" } },
      { title: "Matchless One", length: "7:22", links: { spotify: "https://open.spotify.com/track/4juVPVP4ugwEdI6gmjZkzg", appleMusic: "https://music.apple.com/album/matchless-one-live/1522115641?i=1522115996", youtubeMusic: "https://music.youtube.com/watch?v=PjAXGEY62ZE" } },
      { title: "One Mic", length: "4:33", links: { spotify: "https://open.spotify.com/track/0xK7gwqN1dHI3i71fr8jkN", appleMusic: "https://music.apple.com/album/one-mic-live/1522115641?i=1522115997", youtubeMusic: "https://music.youtube.com/watch?v=_ngX2kDsaKE" } },
    ],
  },
];

/** Where SaltWorship lives on each platform. */
export const PROFILES = [
  { label: "Spotify", href: "https://open.spotify.com/artist/2Nn7HHVAhWhsjw0hQvxMV1" },
  { label: "Apple Music", href: "https://music.apple.com/artist/saltworship/1522114196" },
  { label: "YouTube Music", href: "https://music.youtube.com/channel/UCC61g9IL7K6ukPpOc8qRZ5g" },
  { label: "SaltWorshipTV", href: "https://www.youtube.com/@saltworshiptv" },
];

export const PLATFORMS: { key: keyof Links; label: string }[] = [
  { key: "spotify", label: "Spotify" },
  { key: "appleMusic", label: "Apple Music" },
  { key: "youtubeMusic", label: "YouTube Music" },
  { key: "youtube", label: "Music video" },
];

export const ALBUMS = RELEASES.filter((r) => r.kind === "Album");
export const SINGLES = RELEASES.filter((r) => r.kind === "Single");

export function getRelease(id: string) {
  return RELEASES.find((r) => r.id === id) ?? null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function releaseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Total running time, e.g. "1 hr 6 min". */
export function runningTime(tracks: Track[]) {
  const secs = tracks.reduce((s, t) => {
    const [m, sec] = t.length.split(":").map(Number);
    return s + m * 60 + sec;
  }, 0);
  const mins = Math.round(secs / 60);
  return mins >= 60 ? `${Math.floor(mins / 60)} hr ${mins % 60} min` : `${mins} min`;
}
