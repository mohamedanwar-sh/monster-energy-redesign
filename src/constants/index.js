const flavorlists = [
  {
    name: "Original",
    navLabel: "Original Monster",
    bg: "original-citrus.webp",
    drink: "original-classic.webp",
    accent: "var(--color-monster-green)",
    notes: ["Citrus bite", "Classic rush", "Full throttle"],
    bestFor: "Late-night focus, heavy edits, and the original Monster hit.",
    rotation: "rotate-[-2deg]",
  },
  {

    name: "Zero Ultra",
    navLabel: "Monster Ultra",
    bg: "ultra-ice.webp",
    drink: "zero-ultra-silver.webp",
    accent: "var(--color-ultra-white)",
    notes: ["Zero sugar", "Clean finish", "Light citrus"],
    bestFor: "Gym sessions, crisp mornings, and a sharper zero-sugar feel.",
    rotation: "rotate-[1deg]",
  },
  {
    name: "Mango Loco",
    navLabel: "Monster Juice",
    bg: "mango-fruit.webp",
    drink: "mango-loco.webp",
    accent: "var(--color-juice-mango)",
    notes: ["Mango punch", "Juiced body", "Tropical snap"],
    bestFor: "Hot afternoons, pre-game energy, and a louder flavor mood.",
    rotation: "rotate-[-1deg]",
  },
  {
    name: "Pipeline Punch",
    bg: "pipeline-fruit.webp",
    drink: "pipeline-punch.webp",
    accent: "var(--color-juice-pipeline)",
    notes: ["Passion fruit", "Orange", "Guava"],
    bestFor: "When you’re in the mood for a tropical fruit mix.",
    rotation: "rotate-[2deg]",
  },
  {
    name: "Ultra Paradise",
    bg: "paradise-fruit.webp",
    drink: "ultra-paradise.webp",
    accent: "var(--color-ultra-paradise)",
    notes: ["Kiwi", "Lime", "Hint of cucumber", "Zero sugar"],
    bestFor: "A zero-sugar pick when you’re craving kiwi and lime.",
    rotation: "rotate-[-2deg]",
  },
];

const cards = [
  {
    mp4: "/videos/f1.mp4",
    webm: "/videos/f1.webm",
    poster: "/videos/posters/f1-poster.webp",
    link: "https://youtube.com/shorts/VDodSsZwyRQ",
    rotation: "rotate-z-[-10deg]",
    name: "3ameed",
    img: "/images/profile-1.webp",
    translation: "translate-y-[-5%]",
  },
  {
    mp4: "/videos/f2.mp4",
    webm: "/videos/f2.webm",
    poster: "/videos/posters/f2-poster.webp",
    link: "https://youtube.com/shorts/njZie0bm2CY",
    rotation: "rotate-z-[4deg]",
    name: "EzLifts",
    img: "/images/profile-2.webp",
  },
  {
    mp4: "/videos/f3.mp4",
    webm: "/videos/f3.webm",
    poster: "/videos/posters/f3-poster.webp",
    link: "https://www.youtube.com/watch?v=30nxF0nsQzo",
    rotation: "rotate-z-[-4deg]",
    name: "GoldenGully",
    img: "/images/profile-3.webp",
    translation: "translate-y-[-5%]",
  },
  {
    mp4: "/videos/f4.mp4",
    webm: "/videos/f4.webm",
    poster: "/videos/posters/f4-poster.webp",
    link: "https://youtube.com/shorts/lAaRlpsElXs",
    rotation: "rotate-z-[4deg]",
    name: "MR.HUNGRY",
    img: "/images/profile-4.webp",
    translation: "translate-y-[5%]",
  },
  {
    mp4: "/videos/f5.mp4",
    webm: "/videos/f5.webm",
    poster: "/videos/posters/f5-poster.webp",
    link: "https://youtube.com/shorts/mObTVyFZkjI",
    rotation: "rotate-z-[-10deg]",
    name: "tyler tran",
    img: "/images/profile-5.webp",
  },
  {
    mp4: "/videos/f6.mp4",
    webm: "/videos/f6.webm",
    poster: "/videos/posters/f6-poster.webp",
    link: "https://youtube.com/shorts/2JsBa_yFkTE",
    rotation: "rotate-z-[4deg]",
    name: "Sunny",
    img: "/images/profile-6.webp",
    translation: "translate-y-[5%]",
  },
  {
    mp4: "/videos/f7.mp4",
    webm: "/videos/f7.webm",
    poster: "/videos/posters/f7-poster.webp",
    rotation: "rotate-z-[-3deg]",
    name: "Kevin Le",
    img: "/images/profile-7.webp",
    translation: "translate-y-[10%]",
  },
];

export { flavorlists, cards };

export const worlds = [
  { name: "Drift", films: [
    { title: "BattleDrift 2 · Daigo vs. Baggsy", id: "kJ6K0Ec6l0g", focus: "52%" },
    { title: "BattleDrift · Vaughn vs. Daigo", id: "hepFlpCdTgU", focus: "44%" },
  ] },
  { name: "Motocross", films: [
    { title: "Dirt Shark · Biggest Whip", id: "JBGijv3hMYM", focus: "55%" },
    { title: "Redman’s 2 · Axell Hodges", id: "1W5Gy8TWx4I", focus: "48%" },
  ] },
  { name: "Music", films: [
    { title: "The Pit · Breathe Carolina", id: "HVydUevrELg", focus: "30%" },
    { title: "The Pit · Furnace Fest", id: "12YtzJWS8no", focus: "61%" },
  ] },
];

const requestedMix = new URLSearchParams(window.location.search).get("mix");
const hasCoverMix = /^[AB]{3}$/.test(requestedMix);
export const introMix = hasCoverMix ? requestedMix : "AAA";
export const cover = film => "/images/world/" + film.id + ".webp";
export const introFilms = worlds.map(({ films }, i) => films[introMix[i] === "B" ? 1 : 0]);
// Only explicit cover selections use stills. The homepage opens with the silent drift reel.
export const gridIntro = document.documentElement.dataset.intro === "grid";
export const useIntroReel = !gridIntro && !hasCoverMix;
export const introShots = gridIntro ? ["/images/" + flavorlists[0].drink] : useIntroReel ? [] : introFilms.map(cover);
