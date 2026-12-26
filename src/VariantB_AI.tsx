import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  APPARATUS,
  EDUCATION,
  EXPERIENCE,
  LINKS,
  SPECIMEN_CATEGORIES,
  SPECIMENS,
  type Specimen,
  type SpecimenCategory,
} from "./data";
import { SpecimenSchematic } from "./schematics";
import { ctaSlug, initAbTelemetry, startPageTracking, trackSpecimenOpen } from "./abTelemetry";
import { VariantSwitcher } from "./VariantSwitcher";
import "./variant-b.css";

const AI_RESUME_PDF = "/Mica-BigEagle-Resume-AI.pdf";

// Exact lead order for Variant B: AI Platform & Full-Stack Tooling first.
const AI_LEAD_ORDER = [
  "skills-platform",
  "bed-bug",
  "nexus",
  "darkpass",
  "one-smoke",
  "depthdrop",
  "eagle-card-games",
  "split-view-tools",
  "back-to-live",
  "messages-turbo",
  "studio-dark",
  "plain-keys",
  "many-timers",
  "meetmica",
  "paydirt",
  "minedefense",
  "heyyouitsme",
  "novel-films",
];

const SPOTLIGHT_KEYS = ["skills-platform", "bed-bug", "nexus", "darkpass"];

function orderSpecimens(items: Specimen[]): Specimen[] {
  const rank = new Map(AI_LEAD_ORDER.map((key, idx) => [key, idx]));
  return [...items].sort((a, b) => (rank.get(a.key) ?? 99) - (rank.get(b.key) ?? 99));
}

export function VariantB_AI() {
  const [category, setCategory] = useState<SpecimenCategory>("All");
  const [active, setActive] = useState<Specimen | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    document.body.classList.remove("variant-c");
    document.body.classList.add("variant-b");
    initAbTelemetry("ai");
    // Clicks on [data-cta] elements, section views and scroll depth (README, "Visitor tracking").
    const stopPageTracking = startPageTracking("ai");
    return () => {
      stopPageTracking();
      document.body.classList.remove("variant-b");
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const openItem = useCallback((item: Specimen, el?: HTMLElement | null) => {
    triggerRef.current = el ?? (document.activeElement as HTMLElement | null);
    setGalleryIdx(0);
    setActive(item);
    trackSpecimenOpen("ai", item.id);
    window.requestAnimationFrame(() => closeBtnRef.current?.focus());
  }, []);

  const closeItem = useCallback(() => {
    setActive(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeItem();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, closeItem]);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      showToast("Email copied to clipboard.");
    } catch {
      window.location.href = `mailto:${LINKS.email}`;
    }
  }, [showToast]);

  const ordered = useMemo(() => orderSpecimens(SPECIMENS), []);
  const spotlights = useMemo(
    () =>
      SPOTLIGHT_KEYS.map((key) => ordered.find((s) => s.key === key)).filter(
        (s): s is Specimen => Boolean(s),
      ),
    [ordered],
  );
  const filtered = useMemo(
    () => (category === "All" ? ordered : ordered.filter((s) => s.category === category)),
    [category, ordered],
  );

  // Reorder stack trays so AI & Reliability and Languages lead.
  const orderedApparatus = useMemo(() => {
    const order = ["ASSAY", "LANG", "UI / RT", "STORE", "CI / OPS"];
    const rank = new Map(order.map((code, i) => [code, i]));
    return [...APPARATUS].sort((a, b) => (rank.get(a.code) ?? 99) - (rank.get(b.code) ?? 99));
  }, []);

  const activeGallery = active?.gallery?.length ? active.gallery : null;
  const activeImage = activeGallery ? activeGallery[galleryIdx] : null;

  return (
    <div className="vb-root">
      <header className="vb-header">
        <div className="vb-header-inner">
          <a href="/ai" className="vb-brand" data-cta="nav_brand">
            <span className="vb-brand-dot" aria-hidden="true" />
            <span>Mica BigEagle</span>
          </a>
          <nav className="vb-nav" aria-label="Primary navigation">
            <a className="vb-nav-link" href="#systems" data-cta="nav_systems">
              Systems
            </a>
            <a className="vb-nav-link" href="#stack" data-cta="nav_stack">
              Stack
            </a>
            <a className="vb-nav-link" href="#experience" data-cta="nav_experience">
              Experience
            </a>
            <a
              className="vb-nav-resume"
              href={AI_RESUME_PDF}
              target="_blank"
              rel="noreferrer"
              data-cta="resume_header"
            >
              Resume PDF ↗
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section id="hero" className="vb-hero">
          <div className="vb-container">
            <div className="vb-hero-grid">
              <div>
                <div className="vb-kicker">
                  <span>MON-B</span>
                  <span aria-hidden="true">·</span>
                  <span>AI Developer Tooling & Full Stack</span>
                </div>
                <h1 className="vb-title">
                  Internal AI platforms & full-stack tooling built for engineering leverage.
                </h1>
                <p className="vb-saying">
                  Software engineer building internal AI platforms and full-stack tools that save
                  engineering teams hours every day.
                </p>
                <div className="vb-cta-row">
                  <button
                    type="button"
                    className="vb-btn vb-btn-primary"
                    onClick={copyEmail}
                    data-cta="email_hero"
                  >
                    Copy Email
                  </button>
                  <a
                    className="vb-btn vb-btn-secondary"
                    href={AI_RESUME_PDF}
                    target="_blank"
                    rel="noreferrer"
                    data-cta="resume_hero"
                  >
                    AI Tooling Resume PDF ↗
                  </a>
                  <a
                    className="vb-btn vb-btn-secondary"
                    href={LINKS.github}
                    target="_blank"
                    rel="noreferrer"
                    data-cta="github_hero"
                  >
                    GitHub ↗
                  </a>
                  <a
                    className="vb-btn vb-btn-secondary"
                    href={LINKS.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    data-cta="linkedin_hero"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>

              <aside className="vb-spec-panel" aria-label="Engineer specification">
                <div className="vb-spec-head">
                  <span>SPECIFICATION</span>
                  <span className="vb-spec-status">ACTIVE / REMOTE</span>
                </div>
                <dl className="vb-spec-rows">
                  <div className="vb-spec-row">
                    <dt>Role</dt>
                    <dd>Software Engineer, Optum (5 yrs exp)</dd>
                  </div>
                  <div className="vb-spec-row">
                    <dt>Focus</dt>
                    <dd>Internal AI platforms, test automation, TypeScript & Kotlin tooling</dd>
                  </div>
                  <div className="vb-spec-row">
                    <dt>Studio</dt>
                    <dd>BigEagle LLC (Minnesota, USA)</dd>
                  </div>
                  <div className="vb-spec-row">
                    <dt>Reliability</dt>
                    <dd>100% AI-assisted test coverage, 99.98% crash-free</dd>
                  </div>
                  <div className="vb-spec-row">
                    <dt>Shipping</dt>
                    <dd>Web, React Native, AWS Lambda, MV3 extensions</dd>
                  </div>
                </dl>
              </aside>
            </div>

            <div className="vb-metrics" aria-label="Key engineering metrics">
              <div className="vb-metric-cell">
                <div className="vb-metric-val">10+</div>
                <div className="vb-metric-label">Teams adopted</div>
                <div className="vb-metric-sub">Internal AI skills platform</div>
              </div>
              <div className="vb-metric-cell">
                <div className="vb-metric-val">100+</div>
                <div className="vb-metric-label">Reusable skills</div>
                <div className="vb-metric-sub">Shared internal catalog, 2026</div>
              </div>
              <div className="vb-metric-cell">
                <div className="vb-metric-val">~1 hr</div>
                <div className="vb-metric-label">Saved per dev per day</div>
                <div className="vb-metric-sub">Repeated work turned into assets</div>
              </div>
              <div className="vb-metric-cell">
                <div className="vb-metric-val">100%</div>
                <div className="vb-metric-label">AI-assisted coverage</div>
                <div className="vb-metric-sub">99.98% crash-free, 0 outages</div>
              </div>
            </div>
          </div>
        </section>

        <section id="systems" className="vb-section">
          <div className="vb-container">
            <div className="vb-section-head">
              <div>
                <div className="vb-section-num">01 / LEAD SYSTEMS</div>
                <h2 className="vb-section-title">AI Platforms, Automation & Privacy-First Tools</h2>
                <p className="vb-section-sub">
                  Leading with internal AI tooling and guardrailed automation, followed by shipped
                  web, 3D, mobile, and Manifest V3 browser tools.
                </p>
              </div>
            </div>

            <div className="vb-spotlight-grid">
              {spotlights.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="vb-spotlight-card"
                  onClick={(e) => openItem(item, e.currentTarget)}
                >
                  <div className="vb-card-media">
                    {item.image ? (
                      <img src={item.image} alt={item.imageAlt ?? item.name} loading="eager" />
                    ) : item.schematic ? (
                      <div className="vb-schematic-frame">
                        <SpecimenSchematic id={item.schematic} />
                      </div>
                    ) : null}
                  </div>
                  <div className="vb-card-body">
                    <div className="vb-card-meta">
                      <span className="vb-card-id">
                        {item.id} · {item.year}
                      </span>
                      <span className="vb-badge">{item.status}</span>
                    </div>
                    <h3 className="vb-card-title">{item.name}</h3>
                    <p className="vb-card-desc">{item.caption}</p>
                    <div className="vb-card-foot">
                      <span className="vb-card-metric">{item.metricBadge}</span>
                      <span className="vb-card-action">Inspect notes →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="vb-callout" aria-label="AI engineering principles">
              <div className="vb-callout-item">
                <h3>Cost & Safety Caps</h3>
                <p>
                  Is This a Bed Bug? enforces hard DynamoDB spending ceilings ($45 total, 60 photos
                  per day at ~2.1 cents per photo) with zero image storage and no medical claims.
                </p>
              </div>
              <div className="vb-callout-item">
                <h3>Verified Reliability</h3>
                <p>
                  AI-assisted test generation pushed production mobile coverage to 100%, backing a
                  99.98% crash-free session rate with Bitrise CI builds under 20 minutes.
                </p>
              </div>
              <div className="vb-callout-item">
                <h3>Local-First Tooling</h3>
                <p>
                  DarkPass runs purely in Web Crypto, Nexus keeps versioned Markdown workflows on
                  disk, and MV3 extensions run without remote servers or telemetry.
                </p>
              </div>
            </div>

            <div className="vb-section-head" style={{ marginTop: "42px", marginBottom: "16px" }}>
              <div>
                <div className="vb-section-num">02 / COMPLETE INDEX ({filtered.length})</div>
                <h2 className="vb-section-title">All Shipped & Internal Systems</h2>
              </div>
            </div>

            <div className="vb-filters" role="tablist" aria-label="Filter projects by category">
              {SPECIMEN_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  className={`vb-filter-btn${category === cat ? " active" : ""}`}
                  onClick={() => setCategory(cat)}
                  data-cta={`filter_${ctaSlug(cat)}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div id="index" className="vb-table">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="vb-row-btn"
                  onClick={(e) => openItem(item, e.currentTarget)}
                >
                  <span className="vb-row-id">{item.id}</span>
                  <span>
                    <span className="vb-row-name">{item.name}</span>
                    <span className="vb-row-cat">
                      {item.category} · {item.status}
                    </span>
                  </span>
                  <span className="vb-row-desc">{item.caption}</span>
                  <span className="vb-row-metric">{item.metricBadge}</span>
                  <span className="vb-row-open">Notes →</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="stack" className="vb-section">
          <div className="vb-container">
            <div className="vb-section-head">
              <div>
                <div className="vb-section-num">03 / TECHNICAL STACK</div>
                <h2 className="vb-section-title">Languages, AI Tooling & Runtime Infrastructure</h2>
              </div>
            </div>
            <div className="vb-stack-grid">
              {orderedApparatus.map((tray) => (
                <div key={tray.code} className="vb-stack-card">
                  <div className="vb-stack-code">{tray.code}</div>
                  <h3 className="vb-stack-title">{tray.title}</h3>
                  <div className="vb-tags">
                    {tray.items.map((tech) => (
                      <span key={tech} className="vb-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="vb-section">
          <div className="vb-container">
            <div className="vb-section-head">
              <div>
                <div className="vb-section-num">04 / CAREER RECORD</div>
                <h2 className="vb-section-title">Experience & Education</h2>
              </div>
            </div>
            <div className="vb-exp-list">
              {EXPERIENCE.map((entry) => (
                <article key={entry.logId} className="vb-exp-card">
                  <div className="vb-exp-top">
                    <h3 className="vb-exp-role">
                      {entry.role} · <span className="vb-exp-org">{entry.org}</span>
                    </h3>
                    <span className="vb-exp-when">
                      {entry.location} · {entry.when}
                    </span>
                  </div>
                  <ul className="vb-exp-points">
                    {entry.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <div className="vb-tags">
                    {entry.tags.map((tag) => (
                      <span key={tag} className="vb-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div id="education" className="vb-edu-grid">
              {EDUCATION.map((edu) => (
                <div key={edu.program} className="vb-edu-card">
                  <div className="vb-edu-when">{edu.when}</div>
                  <h3 className="vb-edu-prog">{edu.program}</h3>
                  <p className="vb-edu-school">{edu.school}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer id="footer" className="vb-footer">
        <div className="vb-container vb-footer-inner">
          <span>Mica BigEagle · BigEagle LLC · Minnesota, USA</span>
          <div className="vb-footer-links">
            <a
              href={AI_RESUME_PDF}
              target="_blank"
              rel="noreferrer"
              data-cta="resume_footer"
            >
              Resume PDF
            </a>
            <a href={LINKS.guides} data-cta="footer_guides">Guides</a>
            <a href={LINKS.compare} data-cta="footer_compare">Compare</a>
            <a href={LINKS.llmsTxt} data-cta="footer_llms">llms.txt</a>
            <a href={LINKS.aiJson} data-cta="footer_ai_json">ai.json</a>
            <a
              href={LINKS.github}
              target="_blank"
              rel="noreferrer"
              data-cta="github_footer"
            >
              GitHub
            </a>
            <a
              href={LINKS.linkedin}
              target="_blank"
              rel="noreferrer"
              data-cta="linkedin_footer"
            >
              LinkedIn
            </a>
          </div>
        </div>
        <p className="vb-container vb-footer-note">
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
      </footer>

      {active && (
        <div
          className="vb-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vb-drawer-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeItem();
          }}
        >
          <div className="vb-drawer">
            <div className="vb-drawer-top">
              <span className="vb-card-id">
                {active.id} · {active.year} · {active.status}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="vb-drawer-close"
                onClick={closeItem}
              >
                Close [Esc]
              </button>
            </div>
            <div className="vb-drawer-body">
              {activeGallery && activeGallery.length > 1 && (
                <div className="vb-gallery-tabs">
                  {activeGallery.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      className={`vb-filter-btn${idx === galleryIdx ? " active" : ""}`}
                      onClick={() => setGalleryIdx(idx)}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              )}

              {(activeImage || active.image || active.schematic) && (
                <div className="vb-drawer-media">
                  {activeImage ? (
                    <img src={activeImage.src} alt={activeImage.alt} />
                  ) : active.image ? (
                    <img src={active.image} alt={active.imageAlt ?? active.name} />
                  ) : active.schematic ? (
                    <div className="vb-schematic-frame">
                      <SpecimenSchematic id={active.schematic} />
                    </div>
                  ) : null}
                </div>
              )}

              <h2 id="vb-drawer-heading" className="vb-drawer-title">
                {active.name}
              </h2>
              <p className="vb-card-desc" style={{ marginBottom: "16px" }}>
                {active.caption}
              </p>

              {active.availabilityNote && (
                <p className="vb-drawer-note">{active.availabilityNote}</p>
              )}

              {active.links.length > 0 && (
                <div className="vb-drawer-links">
                  {active.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className={`vb-btn ${link.kind === "live" || link.kind === "demo" ? "vb-btn-primary" : "vb-btn-secondary"}`}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer" : undefined}
                      data-cta={`project_${active.key}_${link.kind}`}
                    >
                      {link.label} {link.external ? "↗" : "→"}
                    </a>
                  ))}
                </div>
              )}

              <div className="vb-notes-block">
                <div className="vb-note-item">
                  <h4>Problem</h4>
                  <p>{active.fieldNotes.problem}</p>
                </div>
                <div className="vb-note-item">
                  <h4>Architecture</h4>
                  <p>{active.fieldNotes.architecture}</p>
                </div>
                <div className="vb-note-item">
                  <h4>Tradeoff</h4>
                  <p>{active.fieldNotes.tradeoff}</p>
                </div>
                {active.fieldNotes.outcome && (
                  <div className="vb-note-item">
                    <h4>Outcome</h4>
                    <p>{active.fieldNotes.outcome}</p>
                  </div>
                )}
                {active.fieldNotes.pricing && (
                  <div className="vb-note-item">
                    <h4>Pricing</h4>
                    <p>{active.fieldNotes.pricing}</p>
                  </div>
                )}
              </div>

              <div className="vb-tags" style={{ marginTop: "20px" }}>
                {active.tags.map((tag) => (
                  <span key={tag} className="vb-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="vb-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <VariantSwitcher current="ai" />
    </div>
  );
}
