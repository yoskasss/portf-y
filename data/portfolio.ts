/**
 * Single source of truth for all editable content and URLs.
 * Items with an empty / non-http(s) URL render without a link.
 */
export const SITE_URL = "https://yoskass.dev"; // canonical URL placeholder

export const portfolio = {
  name: "Enes Aksoy",
  handle: "yoskAss",
  title: "Developer",
  tagline: "18 y/o · 7 years writing code · low-level, security & AI",
  email: "contact@yoskass.dev",

  about: [
    "I'm Enes, 18. I've been writing software since I was 11 — 7 years now.",
    "I work mainly in C, Golang and Python, across cybersecurity, cryptography, game development and AI. Low-level programming is where I spend most of my time — memory, syscalls, bootloaders.",
    "I've written code at T3 AI, competed in the TÜBİTAK Science Olympiads, and built my own operating system from scratch.",
  ],

  links: {
    github: "https://github.com/yoskasss",
    githubSecurity: "https://github.com/HeJo-1",
    linkedin: "https://www.linkedin.com/in/enes-aksoy54/",
    instagram: "https://www.instagram.com/enes.aksoy69",
    youtube: "https://youtube.com/@yoskasss",
  },

  projects: [
    { name: "VioletOS", tag: "low-level", description: "Operating system built from scratch.", url: "https://violetos.site.je" },
    { name: "ZekaNet", tag: "startup", description: "A small startup venture.", url: "https://zekanet.com" },
    { name: "ShitMyWeb", tag: "security", description: "Anonymous, no-log media sharing site.", url: "https://shitmyweb.free.nf" },
    { name: "goShare", tag: "tools", description: "Allows you to share your projects via tunneling", url: "https://github.com/yoskasss/goShare" },
  ],

  skills: [
    "C", "Golang", "Python", "Cybersecurity", "Cryptography",
    "Game Development", "AI", "Low-Level Programming",
  ],
};

/**
 * Follower counts per platform.
 * `live` platforms are fetched in real time from /api/followers (needs
 * YOUTUBE_API_KEY); `count` is the fallback shown until/unless that works.
 * Instagram and X have no free public API, so update those by hand.
 */
export type FollowerSource = "youtube";
export type Follower = { platform: string; count: number; url: string; live?: FollowerSource };

export const followers: Follower[] = [
  { platform: "YouTube", count: 21, url: portfolio.links.youtube, live: "youtube" },
  { platform: "Instagram", count: 150, url: portfolio.links.instagram },
  { platform: "X (Twitter)", count: 52, url: "" },
];

/** A URL counts as real only if it is an absolute http(s) URL. */
export const isRealUrl = (url: string) => /^https?:\/\//.test(url);
