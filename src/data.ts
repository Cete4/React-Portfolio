export const LINKS = {
  github: "https://github.com/Cete4",
  linkedin: "https://www.linkedin.com/in/micah-bigeagle-ba5b3b1ba/",
  email: "mbigeagle123@gmail.com",
  resume: "/Micah-BigEagle-Resume.pdf",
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
    role: "Senior Software Engineer",
    org: "Optum",
    when: "Dec 2021 — now",
    ladder: ["Associate Software Engineer", "Software Engineer", "Senior Software Engineer"],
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
