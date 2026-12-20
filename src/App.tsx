import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { EXPERIENCE, LINKS, PROJECTS, SKILLS, STATS } from "./data";
import { Starfield } from "./Starfield";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Adds .in to elements with [data-reveal] as they scroll into view. */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Cursor spotlight on cards: sets --mx/--my. */
const spot = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export function App() {
  useReveal();
  return (
    <>
      <Starfield />
      <div className="grain" aria-hidden />
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Work />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <footer className="foot">
        <span>© {new Date().getFullYear()} Mica BigEagle</span>
        <span className="mono">Built with React + TypeScript · hosted on AWS</span>
      </footer>
    </>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
      <a href="#top" className="logo" aria-label="Home">
        <span>M</span>B
      </a>
      <div className="nav-links">
        <a href="#work">Work</a>
        <a href="#projects">Projects</a>
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
      </div>
      <a className="btn btn-sm" href={LINKS.resume} target="_blank" rel="noreferrer">
        Résumé
      </a>
    </nav>
  );
}

const WORDS = ["300,000+ people", "iOS and Android", "teams that ship weekly", "the AI era"];

function Rotator() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced()) return;
    const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="rotator" aria-live="polite">
      {WORDS.map((w, n) => (
        <span key={w} className={n === i ? "on" : n === (i - 1 + WORDS.length) % WORDS.length ? "off" : ""}>
          {w}
        </span>
      ))}
    </span>
  );
}

function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (reduced() || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.current.style.setProperty("--rx", `${-y * 14}deg`);
    stage.current.style.setProperty("--ry", `${x * 18}deg`);
  };
  const leave = () => {
    stage.current?.style.setProperty("--rx", `4deg`);
    stage.current?.style.setProperty("--ry", `-14deg`);
  };
  return (
    <section className="hero" id="top" onPointerMove={move} onPointerLeave={leave}>
      <div className="hero-copy">
        <p className="eyebrow">
          <i className="pulse" /> Software Engineer · Minnesota · open to remote roles
        </p>
        <h1>
          Mica
          <br />
          <span className="grad">BigEagle</span>
        </h1>
        <p className="lede">
          I build mobile apps for <Rotator />
        </p>
        <p className="sub">
          React Native and TypeScript engineer with 5 years shipping to production. I make apps people rely on, and
          tools that make other engineers faster.
        </p>
        <div className="ctas">
          <a className="btn primary" href="#projects">
            See my work <span aria-hidden>→</span>
          </a>
          <a className="btn" href={`mailto:${LINKS.email}`}>
            Get in touch
          </a>
          <div className="socials">
            <a href={LINKS.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <GitHub />
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <LinkedIn />
            </a>
          </div>
        </div>
      </div>
      <div className="stage" ref={stage} aria-hidden>
        <div className="orbit" />
        <Phone />
        <Chip style={{ top: "12%", left: "-12%" }} d={0}>
          <b>300k+</b> monthly users
        </Chip>
        <Chip style={{ top: "30%", right: "-8%" }} d={1}>
          <b>99.98%</b> crash-free
        </Chip>
        <Chip style={{ bottom: "22%", left: "-10%" }} d={2}>
          <b>100%</b> test coverage
        </Chip>
        <Chip style={{ bottom: "4%", right: "0%" }} d={3}>
          <i className="ok" /> Build passed · 18m
        </Chip>
      </div>
      <a href="#numbers" className="scroll-cue" aria-label="Scroll">
        <span />
      </a>
    </section>
  );
}

const Chip = ({ children, style, d }: { children: ReactNode; style: CSSProperties; d: number }) => (
  <div className="chip float" style={{ ...style, animationDelay: `${d * -1.3}s` }}>
    {children}
  </div>
);

function Phone() {
  return (
    <div className="phone">
      <div className="notch" />
      <div className="screen">
        <div className="app-top">
          <span className="mono">9:41</span>
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="app-hello">
          <small>Good morning</small>
          <b>Your health, at a glance</b>
        </div>
        <div className="app-card glow">
          <small>Weekly activity</small>
          <svg viewBox="0 0 200 70" className="spark">
            <defs>
              <linearGradient id="sg" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#8b7bff" stopOpacity=".55" />
                <stop offset="1" stopColor="#8b7bff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,55 C20,50 30,30 50,34 S80,52 100,38 S140,10 160,18 S190,30 200,12 L200,70 L0,70 Z" fill="url(#sg)" />
            <path className="draw" d="M0,55 C20,50 30,30 50,34 S80,52 100,38 S140,10 160,18 S190,30 200,12" fill="none" stroke="#a99bff" strokeWidth="2.5" />
          </svg>
        </div>
        <div className="app-row">
          <div className="app-card mini">
            <small>Visits</small>
            <b>3</b>
          </div>
          <div className="app-card mini">
            <small>Rx ready</small>
            <b className="g">2</b>
          </div>
        </div>
        <div className="app-card list">
          {["Book a visit", "Message care team", "View claims"].map((t, i) => (
            <div key={t} className="li" style={{ animationDelay: `${0.6 + i * 0.15}s` }}>
              <i />
              {t}
              <span>›</span>
            </div>
          ))}
        </div>
        <div className="toast">
          <i className="ok" /> Release 4.2 is live
        </div>
        <div className="tabbar">
          <i className="on" />
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

function Counter({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(reduced() ? value : 0);
  useEffect(() => {
    if (reduced()) return;
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1600;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        setN(value * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return (
    <span ref={ref}>
      {prefix}
      {n.toFixed(decimals)}
      {suffix}
    </span>
  );
}

function Stats() {
  return (
    <section className="stats" id="numbers">
      {STATS.map((s, i) => (
        <div key={s.label} className="stat" data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
          <div className="stat-n">
            <Counter {...s} />
          </div>
          <div className="stat-l">{s.label}</div>
        </div>
      ))}
    </section>
  );
}

function Heading({ n, title, kicker }: { n: string; title: string; kicker: string }) {
  return (
    <header className="sec-head" data-reveal>
      <span className="mono num">{n}</span>
      <h2>{title}</h2>
      <p>{kicker}</p>
    </header>
  );
}

function Work() {
  return (
    <section className="section" id="work">
      <Heading n="01" title="Experience" kicker="From the factory floor to an app 300,000 people open every month." />
      <ol className="timeline">
        {EXPERIENCE.map((x, i) => (
          <li key={x.org} className="t-item" data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
            <div className="t-dot" />
            <article className="card" onPointerMove={spot}>
              <div className="t-head">
                <div>
                  <h3>{x.role}</h3>
                  <span className="org">{x.org}</span>
                </div>
                <span className="mono when">{x.when}</span>
              </div>
              {x.ladder && (
                <div className="ladder" aria-label="Promotions">
                  {x.ladder.map((l, j) => (
                    <span key={l} className={j === x.ladder!.length - 1 ? "now" : ""}>
                      {l}
                    </span>
                  ))}
                </div>
              )}
              <ul>
                {x.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="tags">
                {x.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Projects() {
  return (
    <section className="section" id="projects">
      <Heading n="02" title="Selected projects" kicker="Things I've built at work and on my own time." />
      <div className="bento">
        {PROJECTS.map((p, i) => {
          const Tag = p.href ? "a" : "article";
          return (
            <Tag
              key={p.key}
              className={`card project ${p.big ? "big" : ""} p-${p.key}`}
              data-reveal
              style={{ transitionDelay: `${i * 90}ms` }}
              onPointerMove={spot}
              {...(p.href ? { href: p.href, target: "_blank", rel: "noreferrer" } : {})}
            >
              <div className="visual" aria-hidden>
                <Visual k={p.key} />
              </div>
              <div className="p-body">
                <span className="mono kicker">{p.kicker}</span>
                <h3>
                  {p.name} {p.href && <span className="arrow">↗</span>}
                </h3>
                <p>{p.blurb}</p>
                <div className="tags">
                  {p.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </Tag>
          );
        })}
        <a className="card project more" href={LINKS.github} target="_blank" rel="noreferrer" data-reveal onPointerMove={spot}>
          <GitHub />
          <b>40+ more on GitHub</b>
          <span>Full-stack apps, mobile experiments and tools →</span>
        </a>
      </div>
    </section>
  );
}

function Visual({ k }: { k: string }) {
  if (k === "nexus")
    return (
      <svg viewBox="0 0 520 200" className="sankey-vis">
        <defs>
          <linearGradient id="f1" x1="0" x2="1">
            <stop offset="0" stopColor="#7c6cff" />
            <stop offset="1" stopColor="#21d4fd" />
          </linearGradient>
          <linearGradient id="f2" x1="0" x2="1">
            <stop offset="0" stopColor="#7c6cff" />
            <stop offset="1" stopColor="#ff6ec7" />
          </linearGradient>
          <linearGradient id="f3" x1="0" x2="1">
            <stop offset="0" stopColor="#21d4fd" />
            <stop offset="1" stopColor="#3ee6a8" />
          </linearGradient>
        </defs>
        <g className="flows">
          <path d="M40,40 C170,40 170,30 260,30 L260,90 C170,90 170,120 40,120 Z" fill="url(#f1)" />
          <path d="M40,130 C170,130 170,150 260,150 L260,180 C170,180 170,170 40,170 Z" fill="url(#f2)" />
          <path d="M270,30 C380,30 380,20 480,20 L480,60 C380,60 380,70 270,70 Z" fill="url(#f3)" />
          <path d="M270,72 C380,72 380,95 480,95 L480,125 C380,125 380,92 270,92 Z" fill="url(#f3)" />
          <path d="M270,150 C380,150 380,145 480,145 L480,180 C380,180 380,180 270,180 Z" fill="url(#f2)" />
        </g>
        {[
          [30, 40, 80],
          [30, 130, 40],
          [260, 30, 60],
          [260, 150, 30],
          [480, 20, 40],
          [480, 95, 30],
          [480, 145, 35],
        ].map(([x, y, h], i) => (
          <rect key={i} x={x} y={y} width="10" height={h} rx="3" fill="#e9e7ff" />
        ))}
      </svg>
    );
  if (k === "skills")
    return (
      <div className="skill-grid">
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${(i % 7) * 0.35 + Math.floor(i / 7) * 0.2}s` }} />
        ))}
      </div>
    );
  if (k === "paydirt")
    return (
      <div className="score-vis">
        <span className="chips">120</span>
        <span className="times">×</span>
        <span className="mult">8</span>
        <span className="eq">= 960</span>
      </div>
    );
  if (k === "cards")
    return (
      <div className="cards-vis">
        {[["A", "♠"], ["K", "♥"], ["Q", "♣"], ["J", "♦"]].map(([r, s], i) => (
          <span key={r} className={s === "♥" || s === "♦" ? "red" : ""} style={{ animationDelay: `${i * 0.35}s`, transform: `rotate(${(i - 1.5) * 7}deg)` }}>
            {r}
            <b>{s}</b>
          </span>
        ))}
      </div>
    );
  if (k === "minedefense")
    return (
      <div className="mine-vis">
        {["c", "c", "1", "", "1", "c", "c", "2", "T", "1", "2", "c", "c", "F", "2", "", "1", "c"].map((v, i) => (
          <i key={i} className={v === "c" ? "cov" : v === "T" ? "tw" : v === "F" ? "flag" : v ? `n${v}` : ""}>
            {v === "T" ? "▲" : v === "F" ? "⚑" : v === "c" ? "" : v}
          </i>
        ))}
      </div>
    );
  if (k === "splitview")
    return (
      <div className="split-vis">
        <i />
        <b />
        <i />
      </div>
    );
  if (k === "backtolive")
    return (
      <div className="live-vis">
        <i className="paused" />
        <i className="head" />
        <span>LIVE</span>
      </div>
    );
  if (k === "meetmica")
    return (
      <div className="mini-phone">
        <i />
        <i />
        <i />
      </div>
    );
  if (k === "darkpass")
    return (
      <div className="pass-vis mono">
        {"x7#Qm-2v".split("").map((c, i) => (
          <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
            {c}
          </span>
        ))}
      </div>
    );
  if (k === "bedbug")
    return (
      <div className="bug-vis">
        <i />
        <span>Not a bed bug</span>
      </div>
    );
  if (k === "onesmoke")
    return (
      <div className="smoke-vis">
        <i className="reticle" />
        <span className="mono">123 smokes · 7 maps</span>
      </div>
    );
  if (k === "hey")
    return (
      <div className="notifs">
        {["Hey you, it's me 👋", "Thinking of you ☀️", "Dinner at 7? 🍝"].map((t, i) => (
          <div key={t} style={{ animationDelay: `${i * 1.6}s` }}>
            <i />
            {t}
          </div>
        ))}
      </div>
    );
  return (
    <div className="films">
      {["📚", "🎬", "📖", "🍿", "🎞️"].map((e, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.4}s` }}>
          {e}
        </span>
      ))}
    </div>
  );
}

function Skills() {
  return (
    <section className="section" id="skills">
      <Heading n="03" title="Toolkit" kicker="What I reach for every week." />
      <div className="marquees" data-reveal>
        {SKILLS.map((row, i) => (
          <div key={i} className={`marquee ${i % 2 ? "rev" : ""}`}>
            <div className="track">
              {[...row, ...row].map((s, j) => (
                <span key={j}>{s}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${LINKS.email}`;
    }
  };
  return (
    <section className="section contact" id="contact">
      <div className="contact-card" data-reveal onPointerMove={spot}>
        <span className="mono num">04</span>
        <h2>
          Let's build something
          <br />
          <span className="grad">people actually use.</span>
        </h2>
        <p>Open to remote software, mobile and full-stack roles, full time or contract.</p>
        <div className="ctas center">
          <a className="btn primary" href={`mailto:${LINKS.email}`}>
            Email me <span aria-hidden>→</span>
          </a>
          <button className="btn" onClick={copy} type="button">
            {copied ? "Copied ✓" : "Copy email"}
          </button>
          <a className="btn" href={LINKS.resume} target="_blank" rel="noreferrer">
            Résumé (PDF)
          </a>
        </div>
        <div className="socials center">
          <a href={LINKS.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHub />
          </a>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedIn />
          </a>
        </div>
      </div>
    </section>
  );
}

const GitHub = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
    <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
  </svg>
);
const LinkedIn = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
    <path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.1 20.5H3.5V9h3.6v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z" />
  </svg>
);
