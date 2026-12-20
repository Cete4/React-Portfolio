export const LINKS = {
  github: "https://github.com/Cete4",
  linkedin: "https://www.linkedin.com/in/micah-bigeagle-ba5b3b1ba/",
  email: "mbigeagle123@gmail.com",
  resume: "/Mica-BigEagle-Resume.pdf",
};

export const STATS = [
  { value: 300, suffix: "k+", label: "monthly active users on the app I build" },
  { value: 99.98, suffix: "%", decimals: 2, label: "crash-free sessions" },
  { value: 100, suffix: "%", label: "test coverage, powered by AI" },
  { value: 10, suffix: "+", label: "teams using the platform I built" },
  { value: 1, prefix: "~", suffix: " hr", label: "saved per developer, per day" },
  { value: 20, prefix: "<", suffix: " min", label: "iOS + Android CI builds" },
];

export const EXPERIENCE = [
  {
    role: "Software Engineer",
    org: "Optum",
    when: "Dec 2021 — now",
    ladder: ["Associate Software Engineer", "Software Engineer"],
    points: [
      "Build and ship a React Native app for iOS and Android used by 300,000+ patients every month.",
      "Created an internal skills-sharing platform adopted by 10+ teams with 100+ skills, so teams reuse instead of rebuild and save about an hour per developer per day.",
      "Reached 100% test coverage with AI-assisted test generation; 99.98% crash-free with no major outages.",
      "Keep iOS and Android CI under 20 minutes on Bitrise; led a shared npm framework used across mobile projects.",
      "Plan and ship features with 3 PMs across 8 teams of 6–8 engineers, and build internal AI tooling.",
    ],
    tags: ["React Native", "TypeScript", "iOS", "Android", "Bitrise", "AI tooling"],
  },
  {
    role: "Full Stack Web Developer",
    org: "York Solutions",
    when: "Aug 2021 — Oct 2022",
    points: [
      "Completed the Barriers to Entry technical track, then joined Optum as a contract engineer before being hired full time.",
      "Shipped client features in Scrum teams.",
    ],
    tags: ["React", "Angular", "Spring Boot", "Node"],
  },
  {
    role: "Team Lead → Assembler",
    org: "Manufacturing, Owatonna MN",
    when: "2016 — 2021",
    points: [
      "Led a night shift and wired commercial HVAC systems before teaching myself to code. Still the best training for owning outcomes and fixing problems on the spot.",
    ],
    tags: ["Leadership", "Quality", "Safety"],
  },
];

export const PROJECTS = [
  {
    key: "nexus",
    name: "Nexus",
    kicker: "Personal OS · 2026",
    blurb: "A private life dashboard that pulls in tasks, calendar, goals and money, with AI agents that work from a version-controlled notes vault. Interactive Sankey and donut charts, PDF parsing, and a console that lets Claude Code ship changes to the app itself.",
    tags: ["Next.js 16", "TypeScript", "Auth.js", "d3", "Claude Code", "Obsidian"],
    big: true,
  },
  {
    key: "skills",
    name: "Skills-sharing platform",
    kicker: "Internal · Optum · 2026",
    blurb: "One place for teams to publish and reuse AI skills. Adopted by 10+ teams with 100+ skills uploaded in its first year.",
    tags: ["AI tooling", "Platform", "Developer experience"],
  },
  {
    key: "paydirt",
    name: "Paydirt",
    kicker: "Game · Web beta · 2026",
    blurb: "A Solitaire roguelike: every card you play scores, chains multiply, and each camp has a target to beat before the board runs dry. Tools, tricks and unlockable decks change the rules. The run engine is game-agnostic: it also drives Webspinner (Spider), Scarab (Pyramid), Honeycomb (FreeCell) and Summit (TriPeaks), and is tuned live with Firebase Remote Config and A/B tests.",
    tags: ["Expo", "React Native Web", "TypeScript", "Firebase Remote Config", "Game design"],
    href: "https://eaglecardgames.com/paydirt/",
    big: true,
  },
  {
    key: "cards",
    name: "Eagle Card Games",
    kicker: "Games · Web + Android · 2026",
    blurb: "Twelve card and puzzle games from one React Native codebase: Solitaire, FreeCell, Spider, Pyramid, TriPeaks and Minesweeper, plus roguelike runs built on them. Daily deals, solvers that check a deal can be won, hints that show a real move, colour-blind and large-print modes, and an offline mode. Runs in the browser and as an Android app.",
    tags: ["Expo", "React Native", "TypeScript", "AWS Amplify", "SEO", "Accessibility"],
    href: "https://eaglecardgames.com/",
  },
  {
    key: "minedefense",
    name: "MineDefense",
    kicker: "Game · Web · 2026",
    blurb: "Minesweeper meets tower defense, on one field: dig to find the mines, build towers on the numbers, and the mines beside a tower power it. Twenty waves, a perk after every second one, and flagged mines you can set off under the creeps.",
    tags: ["Expo", "React Native Web", "TypeScript", "Game design"],
    href: "https://eaglecardgames.com/minedefense/",
  },
  {
    key: "splitview",
    name: "Split View Tools",
    kicker: "Chrome extension · Chrome Web Store · 2026",
    blurb: "Click a link and it opens beside the page you are on, in Chrome's split view: right, left, or stacked top and bottom, which Chrome does not offer on its own. Published on the Chrome Web Store. It collects nothing and has no server.",
    tags: ["Chrome extension", "Manifest V3", "JavaScript", "Privacy by design"],
    href: "https://chromewebstore.google.com/detail/split-view-tools-open-lin/igdpmphfjpnmhgndeeeocbbnegdmbged",
  },
  {
    key: "backtolive",
    name: "Back to Live",
    kicker: "Chrome extension · Chrome Web Store · 2026",
    blurb: "Pause a YouTube live stream, press play, and you are back at the live moment instead of watching the past. It works through the player's own LIVE button, leaves deliberate rewinds alone, and collects nothing.",
    tags: ["Chrome extension", "Manifest V3", "JavaScript", "Privacy by design"],
    href: "/back-to-live",
  },
  {
    key: "meetmica",
    name: "MeetMica",
    kicker: "Mobile app · iOS, Android, web",
    blurb: "A portfolio you install: my work, career timeline and a chat that reaches my inbox, built once for three platforms. Messages go through an AWS Lambda and SES; every screen is measured with Firebase Analytics.",
    tags: ["Expo Router", "NativeWind", "Reanimated", "AWS Lambda", "Firebase"],
  },
  {
    key: "darkpass",
    name: "DarkPass",
    kicker: "Web tool · 2026",
    blurb: "A fast, private password generator. Passwords, passphrases and PINs are made in the browser with the Web Crypto API and unbiased sampling. Nothing is sent or stored, and there is no build step.",
    tags: ["JavaScript", "Web Crypto", "No dependencies"],
    href: "https://github.com/Cete4/darkpass",
  },
  {
    key: "bedbug",
    name: "Is this a bed bug?",
    kicker: "Web tool · AI vision · 2026",
    blurb: "Photograph the bug you found and get a plain answer in seconds: bed bug, look-alike, or can't tell, with what to do next. The photo is made smaller in the browser and judged by Claude through an AWS Lambda function with a hard spending stop. The page keeps no photo, says how sure it is, and never judges skin.",
    tags: ["Claude API", "AWS Lambda", "DynamoDB", "Firebase Hosting", "JavaScript"],
    href: "https://is-this-a-bed-bug.web.app/",
  },
  {
    key: "onesmoke",
    name: "One Smoke",
    kicker: "Web tool · CS2 · 2026",
    blurb: "Zero-GPU Counter-Strike 2 smoke lineups — one reliable throw per spot across 7 active maps, with 4× aim loupes, offline caching, and zero tracking so it stays open beside the game without stealing frames.",
    tags: ["HTML / CSS / JS", "Firebase Hosting", "Zero GPU", "Offline PWA", "No tracking"],
    href: "https://one-smoke-cs2.web.app/",
  },
  {
    key: "hey",
    name: "HeyYouItsMe",
    kicker: "Mobile app + server",
    blurb: "A React Native app for sending friendly push notifications, backed by a Kotlin Spring Boot server with PostgreSQL, self-hosted on a Raspberry Pi.",
    tags: ["React Native", "Kotlin", "Spring Boot", "PostgreSQL"],
    href: "https://github.com/Cete4/HeyYouItsMe",
  },
  {
    key: "films",
    name: "Novel Films",
    kicker: "Web",
    blurb: "Find books and movies with similar titles, combining several public APIs. Built with a team at the University of Minnesota bootcamp.",
    tags: ["JavaScript", "APIs"],
    href: "https://github.com/Cete4/NovelFilms",
  },
];

export const SKILLS = [
  ["React Native", "React", "TypeScript", "JavaScript", "Redux", "Next.js", "Node", "Express", "Kotlin", "Java", "Python"],
  ["iOS", "Android", "Bitrise", "Jenkins", "Kubernetes", "OpenShift", "Splunk", "PostgreSQL", "MongoDB", "Spring Boot", "AI-assisted dev", "Claude Code"],
];
