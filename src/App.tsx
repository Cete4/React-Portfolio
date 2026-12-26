import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  APPARATUS,
  BENCH_PLATES,
  EDUCATION,
  EXPERIENCE,
  HERO_FOCUS_ITEMS,
  LINKS,
  SPECIMEN_CATEGORIES,
  SPECIMENS,
  STATS,
  type Specimen,
  type SpecimenCategory,
} from "./data";
import { SpecimenSchematic } from "./schematics";
import { ctaSlug, startPageTracking, trackSpecimenOpen } from "./abTelemetry";

const isReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Reveal sections reliably as they enter or pass the viewport (never stuck invisible). */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const revealAllVisible = () => {
      const vh = window.innerHeight || 900;
      els.forEach((el) => {
        if (el.classList.contains("in")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 180) {
          el.classList.add("in");
        }
      });
    };

    if (isReducedMotion()) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }

    revealAllVisible();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "180px 0px 180px 0px" },
    );
    els.forEach((el) => {
      if (!el.classList.contains("in")) io.observe(el);
    });

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        revealAllVisible();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const safetyTimer = window.setTimeout(() => {
      els.forEach((el) => el.classList.add("in"));
    }, 1100);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(safetyTimer);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
}

export function App() {
  useReveal();
  // Clicks on [data-cta] elements, section views and scroll depth (README, "Visitor tracking").
  useEffect(() => startPageTracking("control"), []);
  const [activeSpecimen, setActiveSpecimen] = useState<Specimen | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const openSpecimen = useCallback((specimen: Specimen, trigger?: HTMLElement | null) => {
    lastTriggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setActiveSpecimen(specimen);
    trackSpecimenOpen("control", specimen.id);
  }, []);

  // The drawer's previous and next buttons open another specimen in place.
  const stepSpecimen = useCallback((specimen: Specimen) => {
    setActiveSpecimen(specimen);
    trackSpecimenOpen("control", specimen.id);
  }, []);

  const closeSpecimen = useCallback(() => {
    setActiveSpecimen(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      showToast("Email address copied to clipboard.");
      return true;
    } catch {
      window.location.href = `mailto:${LINKS.email}`;
      return false;
    }
  }, [showToast]);

  return (
    <div className="desk-stage" id="top">
      <div className="notebook-shell">
        <CornerBrackets />
        <div className="notebook-sheet">
          <RulerBar />
          <img
            src="/assets/botanical/specimen-pothos-corner.webp"
            alt=""
            className="botanical-pothos"
            aria-hidden="true"
            decoding="async"
          />

          <Nav />

          <main className="sheet-main">
            <Hero />
            <TelemetryStrip />
            <BotanicalDivider label="SECTION 01 · CAREER RECORD" />
            <FieldLog />
            <BotanicalDivider label="SECTION 02 · HERBARIUM ARCHIVE" />
            <SpecimenCabinet onOpenSpecimen={openSpecimen} />
            <BotanicalDivider label="SECTION 03 · BENCH INSTRUMENTS" />
            <Apparatus />
            <BotanicalDivider label="SECTION 04 · CORRESPONDENCE" />
            <ContactBench onCopyEmail={copyEmail} />
          </main>

          <Footer />
        </div>
      </div>

      {activeSpecimen && (
        <SpecimenDrawer
          specimen={activeSpecimen}
          onClose={closeSpecimen}
          onSelect={stepSpecimen}
        />
      )}

      {toast && (
        <div className="bench-toast" role="status" aria-live="polite">
          <span className="toast-dot" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  );
}

function CornerBrackets() {
  return (
    <>
      <span className="brass-corner tl" aria-hidden="true" />
      <span className="brass-corner tr" aria-hidden="true" />
      <span className="brass-corner bl" aria-hidden="true" />
      <span className="brass-corner br" aria-hidden="true" />
    </>
  );
}

function RulerBar() {
  const marks = Array.from({ length: 19 }, (_, i) => i);
  return (
    <div className="ruler-bar" aria-hidden="true">
      <span className="ruler-label mono">CM / LAB SCALE</span>
      <div className="ruler-ticks">
        {marks.map((n) => (
          <div key={n} className="ruler-cm">
            <span>{n}</span>
          </div>
        ))}
      </div>
      <span className="ruler-label mono right">NO. 2026-MB</span>
    </div>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`top-nav ${scrolled ? "scrolled" : ""}`}>
      <a href="#top" className="brand" aria-label="Mica BigEagle home" data-cta="nav_brand">
        <span className="brand-monogram">MB</span>
        <span className="brand-sub mono">FIELD NOTEBOOK</span>
      </a>
      <nav className="nav-links" aria-label="Primary navigation">
        <a href="#work" data-cta="nav_work">Field Log</a>
        <a href="#projects" data-cta="nav_projects">Specimens</a>
        <a href="#skills" data-cta="nav_skills">Apparatus</a>
        <a href="#contact" data-cta="nav_contact">Bench</a>
      </nav>
      <div className="nav-actions">
        <a
          className="btn btn-sm btn-forest"
          href={LINKS.resume}
          target="_blank"
          rel="noreferrer"
          data-cta="resume_header"
        >
          Resume PDF
        </a>
      </div>
    </header>
  );
}

function FocusRotator() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (isReducedMotion()) return;
    const timer = window.setInterval(
      () => setIndex((prev) => (prev + 1) % HERO_FOCUS_ITEMS.length),
      3000,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="focus-rotator" aria-live="polite">
      {HERO_FOCUS_ITEMS[index]}
    </span>
  );
}

function Hero() {
  const [plateIdx, setPlateIdx] = useState(0);
  const plate = BENCH_PLATES[plateIdx];

  const handleTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setPlateIdx((i) => (i + 1) % BENCH_PLATES.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPlateIdx((i) => (i - 1 + BENCH_PLATES.length) % BENCH_PLATES.length);
    }
  };

  return (
    <section className="hero" id="hero">
      <div className="hero-copy">
        <p className="eyebrow mono">
          <span className="live-dot" aria-hidden="true" />
          <span className="eyebrow-full">SPECIMEN FOLIO · MINNESOTA · OPEN TO REMOTE ROLES</span>
          <span className="eyebrow-compact">SPECIMEN FOLIO · MN · REMOTE</span>
        </p>
        <h1 className="hero-title">
          Mica <em>BigEagle</em>
        </h1>
        <p className="hero-declarative">
          Software engineer turning repeated work into reliable software.
        </p>
        <p className="hero-focus">
          Currently building for <FocusRotator />
        </p>
        <p className="hero-lead">
          Five years shipping production React Native, TypeScript, and internal AI
          tooling. Before code, I led night-shift fabrication and wired commercial
          HVAC in Owatonna, MN. Today I build software that stays up, tests cleanly,
          and respects the person holding the screen.
        </p>
        <div className="hero-ctas">
          <a className="btn btn-forest" href="#projects" data-cta="hero_projects">
            Browse specimen cabinet <span aria-hidden="true">→</span>
          </a>
          <a className="btn btn-paper" href={`mailto:${LINKS.email}`} data-cta="email_hero">
            Email Mica
          </a>
          <div className="hero-socials">
            <a
              className="icon-link"
              href={LINKS.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              data-cta="github_hero"
            >
              <GitHubIcon />
            </a>
            <a
              className="icon-link"
              href={LINKS.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              data-cta="linkedin_hero"
            >
              <LinkedInIcon />
            </a>
          </div>
        </div>
      </div>

      <div className="hero-stage">
        <div className="specimen-card" role="region" aria-label="Bench specimen metrics">
          <span className="brass-clip" aria-hidden="true" />
          <span className="tape-strip left" aria-hidden="true" />
          <span className="tape-strip right" aria-hidden="true" />

          <div className="bench-top">
            <span className="mono bench-id">{plate.id}</span>
            <span className="stamp">{plate.stamp}</span>
          </div>

          <div className="bench-tabs" role="tablist" aria-label="Highlight plates" onKeyDown={handleTabKey}>
            {BENCH_PLATES.map((p, i) => (
              <button
                key={p.id}
                id={`tab-${p.id}`}
                type="button"
                role="tab"
                aria-selected={i === plateIdx}
                aria-controls={`panel-${p.id}`}
                tabIndex={i === plateIdx ? 0 : -1}
                className={`bench-tab ${i === plateIdx ? "active" : ""}`}
                onClick={() => setPlateIdx(i)}
                data-cta={`plate_${ctaSlug(p.tab)}`}
              >
                {p.tab}
              </button>
            ))}
          </div>

          <div
            id={`panel-${plate.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${plate.id}`}
            className="bench-body"
            key={plate.id}
          >
            <div className="bench-metric">{plate.metric}</div>
            <h2 className="bench-title">{plate.title}</h2>
            <p className="bench-caption">{plate.caption}</p>
          </div>

          <div className="bench-foot">
            <span className="mono bench-source">{plate.footnote}</span>
            <div className="bench-arrows">
              <button
                type="button"
                aria-label="Previous plate"
                onClick={() =>
                  setPlateIdx((i) => (i - 1 + BENCH_PLATES.length) % BENCH_PLATES.length)
                }
                data-cta="plate_prev"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next plate"
                onClick={() => setPlateIdx((i) => (i + 1) % BENCH_PLATES.length)}
                data-cta="plate_next"
              >
                →
              </button>
            </div>
          </div>
          <a className="bench-jump mono" href="#projects" data-cta="hero_projects_plate">
            Open full specimen cabinet →
          </a>
        </div>

        <img
          src="/assets/botanical/hero-desk-botanical.webp"
          alt="1885 botanical lithograph of Maidenhair Fern (Adiantum capillus-veneris) by Otto Wilhelm Thomé"
          className="hero-botanical"
          decoding="async"
        />
      </div>
    </section>
  );
}

function Counter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(isReducedMotion() ? value : 0);

  useEffect(() => {
    if (isReducedMotion()) {
      setN(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1200;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          setN(value * (1 - Math.pow(1 - p, 4)));
          if (p < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      },
      { threshold: 0.2 },
    );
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

function TelemetryStrip() {
  return (
    <section className="telemetry" id="numbers" aria-label="Production telemetry">
      {STATS.map((stat, idx) => (
        <div
          key={stat.label}
          className="telemetry-cell"
          data-reveal
          style={{ transitionDelay: `${idx * 55}ms` }}
        >
          <div className="telemetry-value">
            <Counter
              value={stat.value}
              decimals={stat.decimals}
              prefix={stat.prefix}
              suffix={stat.suffix}
            />
          </div>
          <div className="telemetry-label">{stat.label}</div>
          <div className="telemetry-sub mono">{stat.sub}</div>
        </div>
      ))}
    </section>
  );
}

function BotanicalDivider({ label }: { label: string }) {
  return (
    <div className="botanical-divider" aria-hidden="true">
      <span className="div-line" />
      <svg viewBox="0 0 28 18" width="24" height="16" className="div-leaf">
        <path
          d="M2,15 C7,6 15,3 26,3 C22,10 15,15 6,15 Z"
          fill="#E6ECE0"
          stroke="#53703B"
          strokeWidth="1.2"
        />
        <path d="M2,15 C9,11 16,7 24,4" fill="none" stroke="#334C22" strokeWidth="1" />
      </svg>
      <span className="mono div-label">{label}</span>
      <svg viewBox="0 0 28 18" width="24" height="16" className="div-leaf flip">
        <path
          d="M2,15 C7,6 15,3 26,3 C22,10 15,15 6,15 Z"
          fill="#E6ECE0"
          stroke="#53703B"
          strokeWidth="1.2"
        />
        <path d="M2,15 C9,11 16,7 24,4" fill="none" stroke="#334C22" strokeWidth="1" />
      </svg>
      <span className="div-line" />
    </div>
  );
}

function FieldLog() {
  return (
    <section className="section field-log" id="work">
      <div className="field-log-head">
        <header className="sec-head" data-reveal>
          <span className="mono sec-num">SECTION 01</span>
          <h2>Field Log</h2>
          <p>
            A chronological record from sheet metal and commercial HVAC wiring in
            Owatonna to production mobile engineering and internal AI systems.
          </p>
        </header>
        <img
          src="/assets/botanical/specimen-fern-plate.webp"
          alt="1885 botanical lithograph of Common Polypody Fern (Polypodium vulgare) by Otto Wilhelm Thomé"
          className="fern-plate-accent"
          aria-hidden="true"
          decoding="async"
        />
      </div>

      <ol className="log-timeline">
        {EXPERIENCE.map((entry, idx) => (
          <li
            key={entry.logId}
            className="log-item"
            data-reveal
            style={{ transitionDelay: `${idx * 65}ms` }}
          >
            <span className="log-node" aria-hidden="true" />
            <article className="log-card">
              <div className="log-meta-row">
                <span className="mono log-id">{entry.logId}</span>
                <span className="mono log-when">{entry.when}</span>
              </div>
              <div className="log-head">
                <div>
                  <h3>{entry.role}</h3>
                  <p className="log-org">
                    {entry.org} <span className="log-loc">· {entry.location}</span>
                  </p>
                </div>
              </div>
              {entry.ladder && (
                <div className="ladder" aria-label="Career progression">
                  {entry.ladder.map((step, i) => (
                    <span
                      key={step}
                      className={i === entry.ladder!.length - 1 ? "current mono" : "mono"}
                    >
                      {step}
                    </span>
                  ))}
                </div>
              )}
              <ul className="log-points">
                {entry.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <div className="tag-row">
                {entry.tags.map((t) => (
                  <span key={t} className="tag mono">
                    {t}
                  </span>
                ))}
              </div>
            </article>
          </li>
        ))}
      </ol>

      <div className="education-band" id="education" data-reveal>
        <span className="mono edu-eyebrow">FIELD TRAINING & COURSEWORK</span>
        <div className="edu-grid">
          {EDUCATION.map((item) => (
            <div key={item.program} className="edu-item">
              <div className="edu-program">{item.program}</div>
              <div className="edu-school">
                {item.school} <span className="mono edu-when">· {item.when}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SpecimenCabinet({
  onOpenSpecimen,
}: {
  onOpenSpecimen: (s: Specimen, trigger?: HTMLElement | null) => void;
}) {
  const [category, setCategory] = useState<SpecimenCategory>("All");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<SpecimenCategory, number> = {
      All: SPECIMENS.length,
      "Flagship Systems": 0,
      "Mobile & Web": 0,
      "Games Studio": 0,
      "Browser Tools": 0,
    };
    SPECIMENS.forEach((s) => {
      map[s.category] += 1;
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPECIMENS.filter((s) => {
      const catMatch = category === "All" || s.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      const hay = [
        s.id,
        s.name,
        s.category,
        s.status,
        s.metricBadge,
        s.caption,
        ...s.tags,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [category, query]);

  return (
    <section className="section cabinet" id="projects">
      <header className="sec-head" data-reveal>
        <span className="mono sec-num">SECTION 02</span>
        <h2>Herbarium Specimen Cabinet</h2>
        <p>
          Eighteen cataloged builds spanning enterprise AI tooling, 3D bathymetry,
          native Kotlin services, browser card games, and zero-telemetry Chrome
          extensions. Select any plate to open its full field notes.
        </p>
      </header>

      <div className="cabinet-controls" data-reveal>
        <div className="filter-pills" role="group" aria-label="Filter specimens by category">
          {SPECIMEN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? "active" : ""}`}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              data-cta={`filter_${ctaSlug(cat)}`}
            >
              <span>{cat}</span>
              <span className="pill-count mono">{counts[cat]}</span>
            </button>
          ))}
        </div>

        <div className="search-row">
          <label className="search-box">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="9" cy="9" r="6" />
              <path d="M13.5 13.5L17 17" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search specimens, stacks, or IDs (e.g. Kotlin, WebGL, SPEC-02)..."
              aria-label="Search specimens"
            />
            {query && (
              <button
                type="button"
                className="search-clear mono"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </label>
          <span className="mono count-badge" aria-live="polite">
            Showing {filtered.length} of {SPECIMENS.length} specimens
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-cabinet">
          <p>
            No specimens match <strong>“{query}”</strong>. Clear the
            search or switch cabinet tabs to inspect all {SPECIMENS.length} plates.
          </p>
          <button
            type="button"
            className="btn btn-paper"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            data-cta="filter_reset"
          >
            Reset cabinet filters
          </button>
        </div>
      ) : (
        <div
          className="specimen-grid"
          data-category={query ? "search" : category}
          data-count={filtered.length}
        >
          {filtered.map((specimen) => {
            const primaryLink = specimen.links.find(
              (l) => l.kind === "live" || l.kind === "store" || l.kind === "page",
            );
            return (
              <article key={specimen.id} className="plate-card">
                <span className="tape-strip left" aria-hidden="true" />
                <span className="tape-strip right" aria-hidden="true" />

                <div className="plate-head mono">
                  <span className="plate-id">{specimen.id}</span>
                  <span className="plate-status">{specimen.status}</span>
                </div>

                <button
                  type="button"
                  className="plate-media"
                  onClick={(e) => onOpenSpecimen(specimen, e.currentTarget)}
                  aria-label={`Open field notes for ${specimen.name}`}
                >
                  {specimen.image ? (
                    <img
                      src={specimen.image}
                      alt={specimen.imageAlt ?? `${specimen.name} live preview`}
                      loading="eager"
                      decoding="async"
                    />
                  ) : (
                    specimen.schematic && <SpecimenSchematic id={specimen.schematic} />
                  )}
                </button>

                <div className="plate-body">
                  <div className="plate-metric mono">{specimen.metricBadge}</div>
                  <h3 className="plate-title">{specimen.name}</h3>
                  <p className="plate-caption">{specimen.caption}</p>

                  <div className="tag-row">
                    {specimen.tags.slice(0, 4).map((t) => (
                      <span key={t} className="tag mono">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="plate-actions">
                    <button
                      type="button"
                      className="btn-notes mono"
                      onClick={(e) => onOpenSpecimen(specimen, e.currentTarget)}
                    >
                      Field Notes
                    </button>
                    {primaryLink && (
                      <a
                        className="btn-launch mono"
                        href={primaryLink.href}
                        data-cta={`project_${specimen.key}_${primaryLink.kind}_card`}
                        {...(primaryLink.external
                          ? { target: "_blank", rel: "noreferrer" }
                          : {})}
                      >
                        {primaryLink.label} ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="cabinet-footer" data-reveal>
        <div>
          <span className="mono footer-eyebrow">OPEN INDEX</span>
          <p className="cabinet-footer-title">More repositories on GitHub</p>
          <p className="cabinet-footer-copy">
            Browse public prototypes, open experiments, and utility scripts under Cete4.
          </p>
        </div>
        <a
          className="btn btn-paper"
          href={LINKS.github}
          target="_blank"
          rel="noreferrer"
          data-cta="github_projects"
        >
          <GitHubIcon /> github.com/Cete4 ↗
        </a>
      </div>
    </section>
  );
}

function SpecimenDrawer({
  specimen,
  onClose,
  onSelect,
}: {
  specimen: Specimen;
  onClose: () => void;
  onSelect: (s: Specimen) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const currentIdx = SPECIMENS.findIndex((s) => s.id === specimen.id);
  const prevSpec = SPECIMENS[(currentIdx - 1 + SPECIMENS.length) % SPECIMENS.length];
  const nextSpec = SPECIMENS[(currentIdx + 1) % SPECIMENS.length];

  useEffect(() => {
    setGalleryIdx(0);
  }, [specimen.id]);

  const activeMedia = specimen.gallery?.[galleryIdx];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="specimen-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="drawer-ruler" aria-hidden="true" />
        <div className="drawer-top">
          <div>
            <span className="mono drawer-id">
              {specimen.id} · {specimen.category.toUpperCase()} · {specimen.year}
            </span>
            <h2 id="drawer-title" className="drawer-title">
              {specimen.name}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close mono"
            onClick={onClose}
            aria-label="Close field notes drawer"
          >
            Close ×
          </button>
        </div>

        <div className="drawer-scroll">
          <div className="drawer-visual-wrap">
            {specimen.gallery && specimen.gallery.length > 1 && (
              <div className="drawer-gallery-tabs" role="tablist" aria-label="Specimen views">
                {specimen.gallery.map((item, i) => (
                  <button
                    key={item.src}
                    type="button"
                    role="tab"
                    aria-selected={i === galleryIdx}
                    className={`gallery-tab mono ${i === galleryIdx ? "active" : ""}`}
                    onClick={() => setGalleryIdx(i)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
            <div className={`drawer-visual ${specimen.image ? "has-photo" : ""}`}>
              {activeMedia ? (
                <img src={activeMedia.src} alt={activeMedia.alt} />
              ) : specimen.image ? (
                <img
                  src={specimen.image}
                  alt={specimen.imageAlt ?? `${specimen.name} live preview`}
                />
              ) : (
                specimen.schematic && <SpecimenSchematic id={specimen.schematic} />
              )}
            </div>
          </div>

          <div className="drawer-badges">
            <span className="stamp">{specimen.status}</span>
            <span className="mono metric-chip">{specimen.metricBadge}</span>
          </div>

          <p className="drawer-summary">{specimen.caption}</p>

          <dl className="field-notes-list">
            <div>
              <dt className="mono">PROBLEM</dt>
              <dd>{specimen.fieldNotes.problem}</dd>
            </div>
            <div>
              <dt className="mono">ARCHITECTURE</dt>
              <dd>{specimen.fieldNotes.architecture}</dd>
            </div>
            <div>
              <dt className="mono">TRADEOFF</dt>
              <dd>{specimen.fieldNotes.tradeoff}</dd>
            </div>
            {specimen.fieldNotes.outcome && (
              <div>
                <dt className="mono">MEASURED OUTCOME</dt>
                <dd>{specimen.fieldNotes.outcome}</dd>
              </div>
            )}
            {specimen.fieldNotes.pricing && (
              <div>
                <dt className="mono">PRICING MODEL</dt>
                <dd>{specimen.fieldNotes.pricing}</dd>
              </div>
            )}
          </dl>

          <div className="drawer-tags">
            <span className="mono section-mini">TAGS</span>
            <div className="tag-row">
              {specimen.tags.map((t) => (
                <span key={t} className="tag mono">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="drawer-links">
            <span className="mono section-mini">VERIFIED LINKS</span>
            {specimen.links.length > 0 ? (
              <div className="drawer-link-row">
                {specimen.links.map((link) => (
                  <a
                    key={link.href}
                    className={`btn ${
                      link.kind === "live" || link.kind === "store" ? "btn-forest" : "btn-paper"
                    }`}
                    href={link.href}
                    {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                    data-cta={`project_${specimen.key}_${link.kind}`}
                  >
                    {link.label} {link.external ? "↗" : "→"}
                  </a>
                ))}
              </div>
            ) : (
              <p className="availability-note">{specimen.availabilityNote}</p>
            )}
          </div>
        </div>

        <div className="drawer-nav">
          <button type="button" className="drawer-step mono" onClick={() => onSelect(prevSpec)}>
            ← {prevSpec.id}: {prevSpec.name}
          </button>
          <button type="button" className="drawer-step mono" onClick={() => onSelect(nextSpec)}>
            {nextSpec.id}: {nextSpec.name} →
          </button>
        </div>
      </aside>
    </div>
  );
}

function Apparatus() {
  return (
    <section className="section" id="skills">
      <header className="sec-head" data-reveal>
        <span className="mono sec-num">SECTION 03</span>
        <h2>Engineering Apparatus</h2>
        <p>
          The languages, runtimes, and bench instruments behind five years of
          production mobile work and BigEagle LLC tools.
        </p>
      </header>

      <div className="apparatus-grid">
        {APPARATUS.map((tray, i) => (
          <div
            key={tray.code}
            className="tray-card"
            data-reveal
            style={{ transitionDelay: `${i * 55}ms` }}
          >
            <div className="tray-head">
              <span className="mono tray-code">{tray.code}</span>
              <h3>{tray.title}</h3>
            </div>
            <div className="tray-items">
              {tray.items.map((item) => (
                <span key={item} className="tray-chip">
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactBench({ onCopyEmail }: { onCopyEmail: () => Promise<boolean> }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await onCopyEmail();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="contact-bench" data-reveal>
        <span className="brass-corner-sm tl" aria-hidden="true" />
        <span className="brass-corner-sm tr" aria-hidden="true" />
        <span className="brass-corner-sm bl" aria-hidden="true" />
        <span className="brass-corner-sm br" aria-hidden="true" />

        <img
          src="/assets/botanical/specimen-oak-acorn.webp"
          alt="Archival botanical plate of White Oak leaves and acorns (Quercus alba) by Pierre-Joseph Redouté"
          className="contact-oak-accent"
          decoding="async"
        />

        <span className="mono sec-num">DIRECT LINE · BIGEAGLE LLC</span>
        <h2>Pull up a chair at the bench.</h2>
        <p className="contact-lead">
          Open to remote software, mobile, and full-stack engineering roles (full
          time or contract), plus focused product builds with BigEagle LLC.
        </p>

        <div className="contact-ctas">
          <a className="btn btn-forest" href={`mailto:${LINKS.email}`} data-cta="email_contact">
            Email Mica <span aria-hidden="true">→</span>
          </a>
          <button type="button" className="btn btn-paper" onClick={handleCopy} data-cta="email_copy">
            {copied ? `Copied: ${LINKS.email}` : "Copy email"}
          </button>
          <a
            className="btn btn-paper"
            href={LINKS.resume}
            target="_blank"
            rel="noreferrer"
            data-cta="resume_contact"
          >
            Resume PDF
          </a>
        </div>

        <div className="contact-socials">
          <a
            className="icon-link"
            href={LINKS.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            data-cta="github_contact"
          >
            <GitHubIcon />
          </a>
          <a
            className="icon-link"
            href={LINKS.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            data-cta="linkedin_contact"
          >
            <LinkedInIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="sheet-footer" id="footer">
      <div className="footer-main">
        <span>© 2026 Mica BigEagle · BigEagle LLC · Minnesota</span>
        <nav className="footer-links mono" aria-label="Documentation links">
          <a href={LINKS.guides} data-cta="footer_guides">Guides</a>
          <a href={LINKS.compare} data-cta="footer_compare">Compare</a>
          <a href={LINKS.llmsTxt} data-cta="footer_llms">llms.txt</a>
          <a href={LINKS.aiJson} data-cta="footer_ai_json">ai.json</a>
          <a href={LINKS.resume} target="_blank" rel="noreferrer" data-cta="resume_footer">
            Resume
          </a>
        </nav>
        <span className="mono footer-stack">
          React + TypeScript · Hosted on AWS Amplify
        </span>
      </div>
      <p className="footer-colophon mono">
        Zero trackers on local tools. Privacy policies live at{" "}
        <a href="/meetmica-privacy" data-cta="footer_privacy_meetmica">
          /meetmica-privacy
        </a>
        ,{" "}
        <a href="/split-view-tools-privacy" data-cta="footer_privacy_split_view_tools">
          /split-view-tools-privacy
        </a>
        ,{" "}
        <a href="/many-timers-privacy" data-cta="footer_privacy_many_timers">
          /many-timers-privacy
        </a>
        ,{" "}
        <a href="/back-to-live-privacy" data-cta="footer_privacy_back_to_live">
          /back-to-live-privacy
        </a>
        , and{" "}
        <a href="/studio-dark-privacy" data-cta="footer_privacy_studio_dark">
          /studio-dark-privacy
        </a>
        .
      </p>
      <p className="footer-colophon mono">
        This site counts visits and clicks with Google Analytics.{" "}
        <a
          href={LINKS.analyticsNotice}
          target="_blank"
          rel="noreferrer"
          data-cta="footer_ga_notice"
        >
          How Google uses this data
        </a>
        .
      </p>
      <p className="footer-colophon mono">
        Archival plates: public-domain 19th-century botanical illustrations
        (O. W. Thomé, Flora von Deutschland, 1885; P.-J. Redouté for F. A.
        Michaux, North American Sylva). Wood grain: CC0 Walnut Veneer (Poly Haven).
      </p>
    </footer>
  );
}

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.1 20.5H3.5V9h3.6v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z" />
  </svg>
);
