export type SpecimenCategory =
  | "All"
  | "Flagship Systems"
  | "Mobile & Web"
  | "Games Studio"
  | "Browser Tools";

export type SchematicId =
  | "skills-matrix"
  | "nexus-sankey"
  | "plain-keys"
  | "many-timers"
  | "meetmica"
  | "heyyou"
  | "novelfilms"
  | "split-view"
  | "back-to-live"
  | "messages-turbo"
  | "studio-dark";

export interface SpecimenLink {
  label: string;
  href: string;
  kind: "live" | "demo" | "repo" | "store" | "page" | "legal";
  external?: boolean;
}

export interface SpecimenGalleryItem {
  label: string;
  src: string;
  alt: string;
}

export interface Specimen {
  id: string;
  key: string;
  name: string;
  category: Exclude<SpecimenCategory, "All">;
  year: string;
  status: string;
  image?: string;
  imageAlt?: string;
  gallery?: SpecimenGalleryItem[];
  schematic?: SchematicId;
  metricBadge: string;
  caption: string;
  tags: string[];
  links: SpecimenLink[];
  availabilityNote?: string;
  fieldNotes: {
    problem: string;
    architecture: string;
    tradeoff: string;
    outcome?: string;
    pricing?: string;
  };
}

export interface BenchPlate {
  id: string;
  tab: string;
  stamp: string;
  metric: string;
  title: string;
  caption: string;
  footnote: string;
}

export interface ExperienceEntry {
  logId: string;
  role: string;
  org: string;
  location: string;
  when: string;
  ladder?: string[];
  points: string[];
  tags: string[];
}

export interface EducationItem {
  program: string;
  school: string;
  when: string;
}

export interface ApparatusTray {
  code: string;
  title: string;
  items: string[];
}

export const LINKS = {
  github: "https://github.com/Cete4",
  linkedin: "https://www.linkedin.com/in/micah-bigeagle-ba5b3b1ba/",
  email: "mbigeagle123@gmail.com",
  resume: "/Mica-BigEagle-Resume.pdf",
  guides: "/guides/",
  compare: "/compare/",
  llmsTxt: "/llms.txt",
  aiJson: "/ai.json",
  // Google's own page on what it does with data from sites that use its services (footer notice).
  analyticsNotice: "https://policies.google.com/technologies/partner-sites",
};

export const HERO_FOCUS_ITEMS = [
  "300,000+ monthly active patients",
  "10+ engineering teams",
  "iOS, Android, and the open web",
  "36 live browser games",
];

export const BENCH_PLATES: BenchPlate[] = [
  {
    id: "PLATE-A",
    tab: "Mobile",
    stamp: "PRODUCTION",
    metric: "300,000+",
    title: "Monthly Active Patients",
    caption:
      "iOS and Android React Native app running at 99.98% crash-free with zero major outages.",
    footnote: "OPTUM · DEC 2021 TO PRESENT",
  },
  {
    id: "PLATE-B",
    tab: "Reliability",
    stamp: "VERIFIED CI",
    metric: "99.98%",
    title: "Crash-Free Sessions",
    caption:
      "100% test coverage assisted by AI generation, backed by Bitrise builds under 20 minutes.",
    footnote: "IOS + ANDROID · BITRISE",
  },
  {
    id: "PLATE-C",
    tab: "AI Platform",
    stamp: "10+ TEAMS",
    metric: "~1 hr",
    title: "Saved Per Dev Per Day",
    caption:
      "Internal skills-sharing platform with 100+ reusable skills so teams stop rebuilding solved work.",
    footnote: "INTERNAL TOOLING · 2026",
  },
  {
    id: "PLATE-D",
    tab: "Studio",
    stamp: "INDEPENDENT",
    metric: "36",
    title: "Live Browser Games",
    caption:
      "Independent work: Eagle Card Games, DepthDrop 3D lake charts, One Smoke, DarkPass, and MV3 tools.",
    footnote: "MICA BIGEAGLE · MINNESOTA",
  },
];

export const STATS = [
  {
    value: 300,
    suffix: "k+",
    label: "Monthly active patients",
    sub: "Production iOS & Android",
  },
  {
    value: 99.98,
    decimals: 2,
    suffix: "%",
    label: "Crash-free sessions",
    sub: "Zero major outages",
  },
  {
    value: 100,
    suffix: "%",
    label: "Test coverage",
    sub: "AI-assisted generation",
  },
  {
    value: 10,
    suffix: "+",
    label: "Teams on AI skills platform",
    sub: "100+ reusable skills",
  },
  {
    prefix: "~",
    value: 1,
    suffix: " hr",
    label: "Saved per dev per day",
    sub: "Internal platform, 2026",
  },
  {
    prefix: "<",
    value: 20,
    suffix: " min",
    label: "Mobile CI build time",
    sub: "iOS & Android on Bitrise",
  },
];

export const EXPERIENCE: ExperienceEntry[] = [
  {
    logId: "LOG-04",
    role: "Software Engineer",
    org: "Optum",
    location: "Remote",
    when: "Dec 2021 to present",
    ladder: ["Associate Software Engineer", "Software Engineer"],
    points: [
      "Build and ship a React Native app for iOS and Android used by 300,000+ monthly active patients.",
      "Built an internal skills-sharing platform (2026) adopted by 10+ teams with 100+ uploaded skills, saving roughly 1 hour per developer per day by turning repeated work into shared assets.",
      "Reached 100% test coverage with AI-assisted test generation, sustaining a 99.98% crash-free session rate with zero major outages.",
      "Keep iOS and Android CI builds under 20 minutes on Bitrise and led a shared framework of reusable npm packages, components, and modules across multiple mobile projects.",
      "Plan and deliver features alongside 3 product managers across 8 teams of 6 to 8 engineers while building new internal AI tools for engineering.",
    ],
    tags: ["React Native", "TypeScript", "iOS", "Android", "Bitrise", "AI Tooling"],
  },
  {
    logId: "LOG-03",
    role: "Full Stack Web Developer, Contractor",
    org: "York Solutions",
    location: "Remote",
    when: "Aug 2021 to Oct 2022",
    points: [
      "Completed the Barriers to Entry technical track (Nov 2021) and earned placement at Optum as a contract engineer prior to full-time conversion.",
      "Delivered client-facing web features inside Scrum teams using Agile delivery practices.",
    ],
    tags: ["React", "Angular", "Spring Boot", "Node", "Scrum"],
  },
  {
    logId: "LOG-02",
    role: "Final Electrical Wirer / Final Assembler",
    org: "Daikin Applied",
    location: "Owatonna, MN",
    when: "Jan 2020 to Aug 2021",
    points: [
      "Wired and assembled commercial HVAC units to strict factory quality standards while keeping production teammates supplied with subassemblies.",
      "Led practical workplace-safety improvements on the floor while completing full-stack software training after hours.",
    ],
    tags: ["Electrical Wiring", "Quality Standards", "Safety", "Commercial HVAC"],
  },
  {
    logId: "LOG-01",
    role: "Night Shift Team Lead / Sheet Metal Fabricator",
    org: "Climate by Design International",
    location: "Owatonna, MN",
    when: "Aug 2016 to Aug 2018",
    points: [
      "Led night-shift production, resolving staffing bottlenecks and fabrication issues on the spot to cut lost time and scrap material.",
      "Built the habit of owning physical outcomes end to end before transitioning into software engineering.",
    ],
    tags: ["Team Leadership", "Operations", "Sheet Metal", "Process Ownership"],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    program: "Barriers to Entry Technical Track Program",
    school: "York Solutions",
    when: "Nov 2021",
  },
  {
    program: "Full Stack Web Development Bootcamp",
    school: "University of Minnesota Twin Cities",
    when: "Nov 2020",
  },
  {
    program: "Computer Science",
    school: "Bethel University",
    when: "Coursework",
  },
];

export const SPECIMEN_CATEGORIES: SpecimenCategory[] = [
  "All",
  "Flagship Systems",
  "Mobile & Web",
  "Games Studio",
  "Browser Tools",
];

export const SPECIMENS: Specimen[] = [
  {
    id: "SPEC-01",
    key: "skills-platform",
    name: "Optum AI Skills Platform",
    category: "Flagship Systems",
    year: "2026",
    status: "INTERNAL LIVE",
    schematic: "skills-matrix",
    metricBadge: "10+ teams · 100+ skills",
    caption:
      "Internal platform where engineering teams publish, discover, and reuse AI skills instead of rebuilding solved workflows. Adopted by 10+ teams with 100+ uploaded skills, saving roughly 1 hour per developer per day.",
    tags: ["AI Tooling", "Internal Platform", "Developer Experience", "Governance"],
    links: [],
    availabilityNote:
      "Proprietary internal platform built at Optum. Public URL unavailable.",
    fieldNotes: {
      problem:
        "Engineering teams kept rewriting the same prompts, checklists, and automation routines in isolated chats and local folders.",
      architecture:
        "Centralized internal publishing catalog designed for fast discovery, repeatable formatting, and cross-team reuse across a large React Native and web engineering org.",
      tradeoff:
        "Chose low-friction upload and clear documentation conventions over heavy approval gates so early contributors actually shared skills, then built adoption through team demos.",
      outcome:
        "10+ teams adopted, 100+ reusable skills cataloged, roughly 1 hour saved per developer per day.",
    },
  },
  {
    id: "SPEC-02",
    key: "depthdrop",
    name: "DepthDrop",
    category: "Flagship Systems",
    year: "2026",
    status: "LIVE WEB + 3D",
    image: "/assets/previews/preview-depthdrop.webp",
    imageAlt: "DepthDrop live 3D cutaway lakebed visualization of Lake Minnetonka with sonar cross-section",
    gallery: [
      {
        label: "3D Cutaway",
        src: "/assets/previews/preview-depthdrop.webp",
        alt: "DepthDrop live 3D cutaway lakebed visualization of Lake Minnetonka with sonar cross-section",
      },
      {
        label: "Landing Page",
        src: "/assets/previews/preview-depthdrop-landing.webp",
        alt: "DepthDrop public overview landing page showcasing offline Minnesota, Wisconsin, and Michigan lake charts",
      },
    ],
    metricBadge: "7 offline lakes · 3D WebGL",
    caption:
      "Offline 3D lake depth charts built from DNR bathymetry for Minnesota, Wisconsin, and Michigan lakes. Includes Three.js cutaway lakebeds, sonar cross-sections, Kalman-smoothed GPS, and a Wear OS tile.",
    tags: ["Three.js", "WebGL", "Offline DEM", "Wear OS", "TypeScript"],
    links: [
      {
        label: "Visit DepthDrop",
        href: "https://depthdrop-app.web.app/",
        kind: "live",
        external: true,
      },
      {
        label: "Launch 3D Demo",
        href: "https://depthdrop-app.web.app/app/?demo=1",
        kind: "demo",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Cell reception disappears out on northern lakes, yet anglers and boaters still need reliable contour maps and depth orientation without paying recurring subscriptions or streaming ads.",
      architecture:
        "Bundles 7 DNR bathymetric datasets locally (5 Minnesota lakes: Minnetonka 90 ft, Medicine Lake 40 ft, Bde Maka Ska 90 ft, Lake Harriet 80 ft, White Bear Lake 80 ft; 1 Michigan: Higgins Lake 130 ft; 1 Wisconsin: Lake Mendota 83 ft). Renders 3D lakebed cutaways in Three.js WebGL alongside 2D contour and satellite views, sonar cross-sections, and on-device Kalman-filtered GPS.",
      tradeoff:
        "Quantized offline lake bundles raise initial download size slightly and limit the catalog to verified DNR datasets, in exchange for zero cell-tower dependency, no ads in the app, and predictable battery usage.",
      pricing:
        "First 3 lakes free offline, one-time $0.99 unlock for unlimited bundled lakes, with GPS kept on the device.",
    },
  },
  {
    id: "SPEC-03",
    key: "nexus",
    name: "Nexus",
    category: "Flagship Systems",
    year: "2026",
    status: "ARCHITECTURE STUDY",
    schematic: "nexus-sankey",
    metricBadge: "Next.js 16 · d3 · Obsidian",
    caption:
      "Personal operating system unifying tasks, calendar, goals, and financial ledgers around a version-controlled Markdown vault. Features interactive d3 Sankey and donut charts plus Claude Code note workflows.",
    tags: ["Next.js 16", "TypeScript", "Auth.js v5", "d3", "Claude Code"],
    links: [],
    availabilityNote:
      "Private personal system. Architecture showcase only with no public instance URL.",
    fieldNotes: {
      problem:
        "Personal planning fragments across calendars, task managers, bank PDFs, and AI threads that never share a single inspectable memory.",
      architecture:
        "Next.js 16 App Router dashboard authenticated via Auth.js v5, pulling Todoist, Google Calendar, goals, and locally parsed financial ledgers into d3 Sankey and donut visualizations synced alongside a Git-tracked Obsidian Markdown vault.",
      tradeoff:
        "Running local-first Markdown automation and strict private auth prevents public hosting, while guaranteeing total ownership of personal data and reproducible AI agent edits.",
    },
  },
  {
    id: "SPEC-04",
    key: "one-smoke",
    name: "One Smoke",
    category: "Mobile & Web",
    year: "2026",
    status: "LIVE PWA",
    image: "/assets/previews/preview-onesmoke.webp",
    imageAlt: "One Smoke Counter-Strike 2 seven-map lineup hub",
    gallery: [
      {
        label: "7-Map Hub",
        src: "/assets/previews/preview-onesmoke.webp",
        alt: "One Smoke Counter-Strike 2 seven-map lineup hub",
      },
      {
        label: "Ancient Radar",
        src: "/assets/previews/preview-onesmoke-ancient.webp",
        alt: "One Smoke Ancient map view with interactive radar callouts and smoke lineup list",
      },
    ],
    metricBadge: "52 smokes · 7 maps",
    caption:
      "Zero-GPU Counter-Strike 2 smoke lineup reference keeping one dependable throw per spot across 7 active maps. Built with 3D stand and walk-up stills, 4x aim loupes, and offline caching.",
    tags: ["HTML / CSS / JS", "Firebase Hosting", "Offline SW", "Zero GPU"],
    links: [
      {
        label: "Open One Smoke",
        href: "https://onesmoke.io/",
        kind: "live",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Bloated video lineup sites drop game frames on a second monitor and bury one useful throw beneath ads and duplicate clips.",
      architecture:
        "Static HTML, CSS, and vanilla JavaScript served over Firebase Hosting (~28 to 31 KB gzipped) with an offline service worker, 0 CSS animations, 0 filters, and 0 box shadows. Covers 52 filmed essential smokes across 7 maps (Ancient 11, Anubis 10, Dust2 9, Mirage 7, Inferno 6, Overpass 5, Cache 4; 39 T, 13 CT) with 3D stand and walk-up stills plus 4x crosshair loupes.",
      tradeoff:
        "Deliberately pruned older redundant lineups down to 52 high-value throws and omitted auto-playing video so frame pacing stays flat beside a live match.",
    },
  },
  {
    id: "SPEC-05",
    key: "bed-bug",
    name: "Is This a Bed Bug?",
    category: "Mobile & Web",
    year: "2026",
    status: "LIVE AI TOOL",
    image: "/assets/previews/preview-bedbug.webp",
    imageAlt: "Is This a Bed Bug clean photo upload check interface",
    metricBadge: "~2.1c/photo · Spend cap",
    caption:
      "Calm, photo-based insect check powered by Claude vision through AWS Lambda. Resizes photos in the browser, states confidence plainly, never judges skin, keeps no images, and enforces a hard spending stop.",
    tags: ["Claude API", "AWS Lambda", "DynamoDB", "Firebase Hosting"],
    links: [
      {
        label: "Open Bed Bug Check",
        href: "https://is-this-a-bed-bug.web.app/",
        kind: "live",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Finding an unfamiliar bug at 2 a.m. sends people into panic-inducing forum threads and shady pest-control funnels.",
      architecture:
        "Client-side canvas downscaling compresses uploads before calling an AWS Lambda proxy backed by Claude vision and DynamoDB counters. Hard safety ceilings enforce a $45 total and 60 photos per day cap at roughly 2.1 cents per photo, with zero image retention.",
      tradeoff:
        "Strictly refuses skin-bite diagnosis and caps daily throughput to protect both user safety and indie cloud costs.",
    },
  },
  {
    id: "SPEC-06",
    key: "darkpass",
    name: "DarkPass",
    category: "Mobile & Web",
    year: "2026",
    status: "LIVE + OSS",
    image: "/assets/previews/preview-darkpass.webp",
    imageAlt: "DarkPass client-side Web Crypto password generator interface",
    metricBadge: "Web Crypto · 0 deps",
    caption:
      "Fast, zero-dependency password, passphrase, and PIN generator running strictly inside the browser via the Web Crypto API and EFF large wordlist. Zero network calls, zero storage, and zero build step.",
    tags: ["Web Crypto", "JavaScript", "Privacy by Design", "EFF Wordlist"],
    links: [
      {
        label: "Open DarkPass",
        href: "https://darkpassword.com/",
        kind: "live",
        external: true,
      },
      {
        label: "View Source",
        href: "https://github.com/Cete4/darkpass",
        kind: "repo",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Password generator pages frequently load third-party ad tags or obscure code behind minified bundles.",
      architecture:
        "Single-purpose static HTML, CSS, and vanilla JavaScript using unbiased rejection sampling over crypto.getRandomValues() and the EFF large wordlist. Every line is readable directly in the browser and open on GitHub.",
      tradeoff:
        "Drops fancy account sync and cloud vaults intentionally so zero secret material ever leaves the local device.",
    },
  },
  {
    id: "SPEC-07",
    key: "plain-keys",
    name: "Plain Keys",
    category: "Mobile & Web",
    year: "2026",
    status: "ANDROID KOTLIN",
    schematic: "plain-keys",
    metricBadge: "1.9 MB APK · 0 perms",
    caption:
      "Zero-permission Android Kotlin keyboard (IME) with no AndroidX bloat. Pairs a 47k-word / 288k-pair Gaussian touch and trie decoder achieving 6.7% error at sigma 0.25 versus 22.3% classic spellcheck.",
    tags: ["Kotlin", "Android IME", "Trie Decoder", "Zero Permissions"],
    links: [],
    availabilityNote: "Private build under polish ahead of store release.",
    fieldNotes: {
      problem:
        "Modern mobile keyboards ask for network access, ship bloated dependencies, and phone home keystroke metrics while missing sloppy thumb taps.",
      architecture:
        "Native Android InputMethodService written in pure Kotlin without AndroidX, compiling to a 1.9 MB APK with zero permissions. Runs a 47,000-word / 288,000-pair Gaussian touch probability and trie decoder plus 1,923 emoji and a swipe prototype.",
      tradeoff:
        "Skips cloud sync and heavy LLM autocorrect to keep 10.25 ms p95 decode latency on emulator and cut error rate from 22.3% classic spellcheck down to 6.7% across 38,278 held-out test words (sigma 0.25).",
    },
  },
  {
    id: "SPEC-08",
    key: "many-timers",
    name: "Many Timers",
    category: "Mobile & Web",
    year: "2026",
    status: "WEAR OS KOTLIN",
    schematic: "many-timers",
    metricBadge: "40 timers · 21 tests",
    caption:
      "Standalone Wear OS Kotlin and Compose M3 app running up to 40 concurrent named timers with exact alarms and a watch face complication. Zero ads, zero phone tether, and zero accounts.",
    tags: ["Kotlin", "Wear OS", "Compose M3", "Exact Alarms"],
    links: [
      {
        label: "Privacy Policy",
        href: "/many-timers-privacy",
        kind: "legal",
      },
      {
        label: "Terms of Use",
        href: "/many-timers-terms",
        kind: "legal",
      },
    ],
    fieldNotes: {
      problem:
        "Built-in watch timer apps get cramped past two or three active countdowns, forcing cooks, coaches, and shift leads back to their phones.",
      architecture:
        "Standalone Wear OS application built with Jetpack Compose Material 3, Android exact alarms, and a watch face complication supporting up to 40 simultaneous named timers, verified by 21 core unit tests.",
      tradeoff:
        "Avoids cloud accounts and cross-device sync to guarantee zero latency and instant operation even when the phone is left in another room.",
    },
  },
  {
    id: "SPEC-09",
    key: "meetmica",
    name: "MeetMica",
    category: "Mobile & Web",
    year: "2026",
    status: "EXPO ROUTER",
    schematic: "meetmica",
    metricBadge: "iOS · Android · Web",
    caption:
      "Installable mobile portfolio built once with Expo Router, TypeScript, and NativeWind. Routes direct inbox messages through AWS Lambda and Amazon SES while logging screen metrics via Firebase Analytics.",
    tags: ["Expo Router", "NativeWind", "Reanimated", "AWS Lambda", "SES"],
    links: [
      {
        label: "Privacy Policy",
        href: "/meetmica-privacy",
        kind: "legal",
      },
    ],
    fieldNotes: {
      problem:
        "Exploring whether a personal resume and project archive can feel native on a phone while reusing one TypeScript codebase across three targets.",
      architecture:
        "Expo Router navigation paired with NativeWind styling, Reanimated transitions, serverless AWS Lambda + Amazon SES mail delivery, and a lightweight Firebase Analytics wrapper measuring taps, screen views, and dwell time.",
      tradeoff:
        "Keeps the repo private for now while validating store packaging and keeping the web portfolio as the primary public index.",
    },
  },
  {
    id: "SPEC-10",
    key: "heyyouitsme",
    name: "HeyYouItsMe",
    category: "Mobile & Web",
    year: "2024",
    status: "OPEN SOURCE",
    schematic: "heyyou",
    metricBadge: "RN + Kotlin + PG",
    caption:
      "Friendly scheduled push notification app built in React Native, backed by a Kotlin Spring Boot API and PostgreSQL self-hosted on a Raspberry Pi.",
    tags: ["React Native", "Kotlin", "Spring Boot", "PostgreSQL"],
    links: [
      {
        label: "View Source",
        href: "https://github.com/Cete4/HeyYouItsMe",
        kind: "repo",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Wanted an end-to-end mobile plus backend sandbox for sending scheduled preset or custom check-in messages without renting heavyweight cloud databases.",
      architecture:
        "React Native client connected to a Kotlin Spring Boot service and PostgreSQL instance deployed on local Raspberry Pi hardware.",
      tradeoff:
        "Self-hosting on a Pi traded multi-region uptime for hands-on Linux networking, JVM packaging, and low operating cost.",
    },
  },
  {
    id: "SPEC-11",
    key: "novel-films",
    name: "Novel Films",
    category: "Mobile & Web",
    year: "2020",
    status: "LIVE + OSS",
    schematic: "novelfilms",
    metricBadge: "Multi-API · Bootcamp",
    caption:
      "Collaborative book-and-film discovery tool combining multiple public APIs to match titles across media. Built with a team at the University of Minnesota Full Stack Bootcamp.",
    tags: ["JavaScript", "Public APIs", "Team Build"],
    links: [
      {
        label: "Open Live Demo",
        href: "https://cete4.github.io/NovelFilms/",
        kind: "live",
        external: true,
      },
      {
        label: "View Source",
        href: "https://github.com/Cete4/NovelFilms",
        kind: "repo",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Readers frequently search for film adaptations or companion books sharing similar titles across disconnected databases.",
      architecture:
        "Static client-side web app querying public book and movie APIs in parallel and normalizing results side by side.",
      tradeoff:
        "Preserved as an honest early-career artifact showing team API integration before TypeScript and framework tooling entered the workflow.",
    },
  },
  {
    id: "SPEC-12",
    key: "eagle-card-games",
    name: "Eagle Card Games",
    category: "Games Studio",
    year: "2026",
    status: "LIVE STUDIO",
    image: "/assets/previews/preview-eaglecardgames.webp",
    imageAlt: "Eagle Card Games emerald felt browser hub",
    metricBadge: "36 live games",
    caption:
      "Thirty-six card and puzzle games shipped from one Expo and React Native codebase for browser and Android. Features solver-verified daily deals, real-move hints, color-blind and large-print modes, and offline play.",
    tags: ["Expo", "React Native Web", "TypeScript", "AWS Amplify", "Accessibility"],
    links: [
      {
        label: "Play Eagle Card Games",
        href: "https://eaglecardgames.com/",
        kind: "live",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Free browser card portals bury simple classic games under pop-ups, auto-play video ads, and unsolvable random deals.",
      architecture:
        "One shared TypeScript engine drives 36 live browser games (13 featured, roguelike, and puzzle titles plus 23 classic patience variants) on AWS Amplify and Android, including built-in deal solvers, daily challenges, accessibility toggles, and clean static SEO pages.",
      tradeoff:
        "Maintaining deterministic solvers and 36 rule sets inside one monorepo requires disciplined state modeling, yet eliminates duplicate UI bugs and lets every game inherit offline and accessibility switches for free.",
    },
  },
  {
    id: "SPEC-13",
    key: "paydirt",
    name: "Paydirt",
    category: "Games Studio",
    year: "2026",
    status: "WEB BETA",
    image: "/assets/previews/preview-paydirt.webp",
    imageAlt: "Paydirt Solitaire roguelike menu screen",
    metricBadge: "5 roguelike skins",
    caption:
      "Klondike Solitaire reimagined as a score-chasing roguelike where every chain multiplies and camps escalate targets. Built on a game-agnostic run engine driving four additional variants tuned via Firebase Remote Config.",
    tags: ["Expo", "React Native Web", "TypeScript", "Firebase Remote Config"],
    links: [
      {
        label: "Play Paydirt",
        href: "https://eaglecardgames.com/paydirt/",
        kind: "live",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Classic patience rewards finishing once; roguelike progression asks players to rewire rules, tools, and scoring multipliers each run.",
      architecture:
        "Game-agnostic run engine written in TypeScript powering Paydirt (Klondike), Webspinner (Spider), Scarab (Pyramid), Honeycomb (FreeCell), and Summit (TriPeaks), with live parameter experiments managed through Firebase Remote Config.",
      tradeoff:
        "Abstracting scoring hooks across five distinct card games took more upfront interface design than a single-game build, but let new variants ship in days instead of months.",
    },
  },
  {
    id: "SPEC-14",
    key: "minedefense",
    name: "MineDefense",
    category: "Games Studio",
    year: "2026",
    status: "LIVE WEB",
    image: "/assets/previews/preview-minedefense.webp",
    imageAlt: "MineDefense Minesweeper tower defense menu screen",
    metricBadge: "20 waves · Hybrid",
    caption:
      "Minesweeper crossed with tower defense on a single live grid. Dig to uncover mines, plant towers on safe numbers so adjacent mines power them, pick perks every two waves, and detonate flagged mines beneath incoming creeps.",
    tags: ["Expo", "React Native Web", "TypeScript", "Game Design"],
    links: [
      {
        label: "Play MineDefense",
        href: "https://eaglecardgames.com/minedefense/",
        kind: "live",
        external: true,
      },
    ],
    fieldNotes: {
      problem: "Two classic genres share a grid yet rarely interact mechanically.",
      architecture:
        "Combines Minesweeper deduction with 20-wave tower defense pacing inside the Eagle Card Games runtime: revealed numbers become buildable pads whose firing power scales with neighboring hidden mines, while flagged cells act as one-shot mines under waves.",
      tradeoff:
        "Balanced readability over flashy particle effects so numeric clues stay legible during hectic late waves on both laptop and mobile screens.",
    },
  },
  {
    id: "SPEC-15",
    key: "split-view-tools",
    name: "Split View Tools",
    category: "Browser Tools",
    year: "2026",
    status: "CHROME WEB STORE",
    schematic: "split-view",
    metricBadge: "MV3 · 2 to 4 panes",
    caption:
      "Published Manifest V3 Chrome extension that opens clicked links beside the active page in right, left, or 2 to 4 pane stacked layouts with follow mode. Zero servers, zero network calls, and zero analytics.",
    tags: ["Chrome Extension", "Manifest V3", "JavaScript", "Privacy by Design"],
    links: [
      {
        label: "Chrome Web Store",
        href: "https://chromewebstore.google.com/detail/split-view-tools-open-lin/igdpmphfjpnmhgndeeeocbbnegdmbged",
        kind: "store",
        external: true,
      },
      {
        label: "Privacy Policy",
        href: "/split-view-tools-privacy",
        kind: "legal",
      },
    ],
    fieldNotes: {
      problem:
        "Side-by-side browsing in Chrome lacks effortless link-to-split workflows and top-to-bottom stacked panes for vertical comparison.",
      architecture:
        "Pure Manifest V3 extension managing native left/right split and custom 2 to 4 pane stacked frames with optional follow mode, strictly confined to local browser APIs.",
      tradeoff:
        "Zero backend means no cloud layout sync across machines, keeping user browsing history 100% private and maintenance near zero.",
    },
  },
  {
    id: "SPEC-16",
    key: "back-to-live",
    name: "Back to Live",
    category: "Browser Tools",
    year: "2026",
    status: "CHROME WEB STORE",
    schematic: "back-to-live",
    metricBadge: "MV3 · 0 permissions",
    caption:
      "Published Manifest V3 extension that snaps paused YouTube live streams straight back to the live edge when you press play, while respecting deliberate rewinds. Zero permissions, zero storage, and zero tracking.",
    tags: ["Chrome Extension", "Manifest V3", "JavaScript", "Zero Permissions"],
    links: [
      {
        label: "Extension Page",
        href: "/back-to-live",
        kind: "page",
      },
      {
        label: "Chrome Web Store",
        href: "https://chromewebstore.google.com/detail/back-to-live-jump-to-live/nhiknjnnjffaifcnmmkjdfjnaaacjhem",
        kind: "store",
        external: true,
      },
      {
        label: "Privacy Policy",
        href: "/back-to-live-privacy",
        kind: "legal",
      },
    ],
    fieldNotes: {
      problem:
        "Pausing a live sports or news broadcast for two minutes and pressing play leaves you silently watching delayed footage until you manually hunt the LIVE button.",
      architecture:
        "Minimal content script watching player pause/resume state and clicking YouTube's native LIVE indicator only when resuming from a pause, leaving intentional manual seeks untouched. Requests zero extension permissions and stores zero state.",
      tradeoff:
        "Relies on YouTube's native LIVE control selector rather than internal player API hacks, trading fragility insurance for a tiny, auditable, zero-permission footprint.",
    },
  },
  {
    id: "SPEC-17",
    key: "messages-turbo",
    name: "Messages Turbo",
    category: "Browser Tools",
    year: "2026",
    status: "UNPACKED MV3",
    schematic: "messages-turbo",
    metricBadge: "MP4 faststart · Ctrl+K",
    caption:
      "Manifest V3 enhancement for Google Messages for Web featuring in-memory MP4 faststart (moov atom relocation), inline RCS file-card rescue, HEVC detection, and a Ctrl+K quick switcher with zero telemetry.",
    tags: ["Chrome Extension", "Manifest V3", "Binary MP4", "Zero Telemetry"],
    links: [],
    availabilityNote:
      "Unpacked MV3 build used directly in Chrome. No public store listing or repo.",
    fieldNotes: {
      problem:
        "Video clips shared over RCS in Google Messages for Web often stall playback when the MP4 moov metadata atom sits at the end of the file, or collapse into awkward download cards.",
      architecture:
        "Performs binary MP4 inspection and in-memory moov atom relocation (faststart) directly in the browser, flags HEVC streams gracefully, rescues inline RCS cards, and adds keyboard-driven Ctrl+K conversation switching.",
      tradeoff:
        "Processing binary headers in-browser consumes temporary RAM for very large clips, avoiding any server upload of private family messages.",
    },
  },
  {
    id: "SPEC-18",
    key: "studio-dark",
    name: "Studio Dark",
    category: "Browser Tools",
    year: "2026",
    status: "STORE DRAFT",
    schematic: "studio-dark",
    metricBadge: "Alt+Shift+D · MV3",
    caption:
      "Clean dark mode theme for TikTok Studio creator dashboards toggled with Alt+Shift+D. Uses storage permission only to remember preference, with zero analytics. Awaiting Chrome Web Store publisher slot.",
    tags: ["Chrome Extension", "Manifest V3", "CSS Theme", "Privacy by Design"],
    links: [
      {
        label: "Privacy Policy",
        href: "/studio-dark-privacy",
        kind: "legal",
      },
    ],
    fieldNotes: {
      problem:
        "Late-night creator workflow sessions inside TikTok Studio blast bright white panels across the workspace.",
      architecture:
        "Scoped Manifest V3 stylesheet extension toggled via Alt+Shift+D, using only the storage permission to save light/dark preference locally.",
      tradeoff:
        "Held as an unpublished Chrome Web Store draft due to the current 2/2 publisher slot limit on the developer account; privacy documentation is already live.",
    },
  },
  {
    // The product's name stands only in `name` and its address in `href` (and in the picture), so a rename is made here.
    id: "SPEC-19",
    key: "trade-filings",
    name: "WhoTraded",
    category: "Mobile & Web",
    year: "2026",
    status: "LIVE SITE",
    image: "/assets/previews/preview-trade-filings.webp",
    imageAlt: "Company insiders page with totals of SEC Form 4 filings, dollars sold and dollars bought",
    metricBadge: "House · Senate · SEC Form 4",
    caption:
      "Free site showing stock trades reported by members of Congress and company insiders, how many days passed before the public could see them, and how the stock moved. Each trade links to its government record.",
    tags: ["Python", "Node.js", "Static HTML", "Firebase Hosting"],
    links: [
      {
        label: "Open Live Site",
        href: "https://whotraded.web.app/",
        kind: "live",
        external: true,
      },
    ],
    fieldNotes: {
      problem:
        "Members of Congress and company insiders must report their stock trades, but the reports sit on separate government sites, one form at a time, with no view of how long the public waited.",
      architecture:
        "Python readers for House and Senate reports and a Node.js reader for SEC Form 4 filings write JSON data files. A plain Node.js build with no framework turns them into static HTML on Firebase Hosting, and a check script goes over the links, headlines and values.",
      tradeoff:
        "Reports filed on paper are linked, not guessed at. Senate coverage is partial, and insider filings start in October 2026. Stock moves are shown in percent, not dollars. The site reports what was filed and gives no investment advice.",
    },
  },
];

export const APPARATUS: ApparatusTray[] = [
  {
    code: "LANG",
    title: "Specimen Languages",
    items: ["TypeScript", "JavaScript", "Kotlin", "Java", "Python", "SQL", "HTML", "CSS"],
  },
  {
    code: "UI / RT",
    title: "Mobile & Web Bench",
    items: [
      "React Native",
      "Expo",
      "Expo Router",
      "React",
      "Next.js",
      "Redux",
      "Angular",
      "Node",
      "Express",
      "Spring Boot",
      "Three.js",
    ],
  },
  {
    code: "STORE",
    title: "Data & Cloud Stores",
    items: [
      "PostgreSQL",
      "MongoDB",
      "DynamoDB",
      "Firebase",
      "AWS Lambda",
      "Amazon SES",
      "AWS Amplify",
    ],
  },
  {
    code: "ASSAY",
    title: "AI & Reliability",
    items: [
      "AI-Assisted Development",
      "Internal AI Tooling",
      "AI-Generated Test Coverage",
      "Claude API",
      "Claude Code",
      "Web Crypto",
      "Structured JSON-LD",
    ],
  },
  {
    code: "CI / OPS",
    title: "DevOps & Field Craft",
    items: [
      "Bitrise",
      "Jenkins",
      "Kubernetes",
      "OpenShift",
      "Splunk",
      "Git",
      "npm",
      "Manifest V3",
    ],
  },
];
