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
import "./variant-c.css";

const SCALE_RESUME_PDF = "/Mica-BigEagle-Resume-Scale.pdf";

// Visual gallery FIRST using all real preview screenshots from public/assets/previews/*.webp
const VISUAL_BENTO_LAYOUT: Array<{ key: string; spanClass: string }> = [
  { key: "depthdrop", spanClass: "featured" },
  { key: "eagle-card-games", spanClass: "tall" },
  { key: "one-smoke", spanClass: "" },
  { key: "bed-bug", spanClass: "" },
  { key: "darkpass", spanClass: "" },
  { key: "paydirt", spanClass: "half" },
  { key: "minedefense", spanClass: "half" },
];

export function VariantC_Scale() {
  const [category, setCategory] = useState<SpecimenCategory>("All");
  const [active, setActive] = useState<Specimen | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    document.body.classList.remove("variant-b");
    document.body.classList.add("variant-c");
    initAbTelemetry("work");
    // Clicks on [data-cta] elements, section views and scroll depth (README, "Visitor tracking").
    const stopPageTracking = startPageTracking("work");
    return () => {
      stopPageTracking();
      document.body.classList.remove("variant-c");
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
    trackSpecimenOpen("work", item.id);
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

  const visualItems = useMemo(
    () =>
      VISUAL_BENTO_LAYOUT.map(({ key, spanClass }) => ({
        specimen: SPECIMENS.find((s) => s.key === key),
        spanClass,
      })).filter(
        (entry): entry is { specimen: Specimen; spanClass: string } =>
          Boolean(entry.specimen && entry.specimen.image),
      ),
    [],
  );

  const filteredCatalog = useMemo(() => {
    if (category === "All") return SPECIMENS;
    return SPECIMENS.filter((s) => s.category === category);
  }, [category]);

  const activeGallery = active?.gallery?.length ? active.gallery : null;
  const activeImage = activeGallery ? activeGallery[galleryIdx] : null;

  return (
    <div className="vc-root">
      <header className="vc-masthead">
        <div className="vc-masthead-inner">
          <a href="/work" className="vc-brand" data-cta="nav_brand">
            <span className="vc-brand-name">Mica BigEagle</span>
            <span className="vc-brand-issue">NO. 03 / CONSUMER SCALE & SHIPPED WORK</span>
          </a>
          <nav className="vc-nav" aria-label="Primary navigation">
            <a className="vc-nav-link" href="#gallery" data-cta="nav_gallery">
              Gallery
            </a>
            <a className="vc-nav-link" href="#catalog" data-cta="nav_catalog">
              Index
            </a>
            <a className="vc-nav-link" href="#career" data-cta="nav_career">
              Career
            </a>
            <a
              className="vc-nav-resume"
              href={SCALE_RESUME_PDF}
              target="_blank"
              rel="noreferrer"
              data-cta="resume_header"
            >
              Resume PDF ↗
            </a>
          </nav>
        </div>
      </header>

      <div className="vc-wrap">
        <main>
          <section id="hero" className="vc-hero-bento">
            <div className="vc-hero-left">
              <div>
                <div className="vc-eyebrow">
                  <span className="vc-eyebrow-rule" aria-hidden="true" />
                  <span>Mobile & Full-Stack Builder · Remote / Minnesota</span>
                </div>
                <h1 className="vc-title">
                  Shipped mobile apps, 3D charts, and live web products at scale.
                </h1>
                <p className="vc-saying">
                  Mobile and full-stack builder shipping consumer apps for 300,000+ monthly users at
                  99.98% crash-free.
                </p>
              </div>
              <div className="vc-cta-row">
                <button
                  type="button"
                  className="vc-btn vc-btn-primary"
                  onClick={copyEmail}
                  data-cta="email_hero"
                >
                  Copy Email
                </button>
                <a
                  className="vc-btn vc-btn-dark"
                  href={SCALE_RESUME_PDF}
                  target="_blank"
                  rel="noreferrer"
                  data-cta="resume_hero"
                >
                  Scale Resume PDF ↗
                </a>
                <a
                  className="vc-btn vc-btn-outline"
                  href={LINKS.github}
                  target="_blank"
                  rel="noreferrer"
                  data-cta="github_hero"
                >
                  GitHub ↗
                </a>
                <a
                  className="vc-btn vc-btn-outline"
                  href={LINKS.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  data-cta="linkedin_hero"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <div className="vc-hero-stats" aria-label="Production scale statistics">
              <div className="vc-stat-box">
                <span className="vc-stat-tag">01 / Reach</span>
                <div className="vc-stat-num">300k+</div>
                <div>
                  <div className="vc-stat-label">Monthly active users</div>
                  <div className="vc-stat-sub">iOS & Android React Native</div>
                </div>
              </div>
              <div className="vc-stat-box">
                <span className="vc-stat-tag">02 / Stability</span>
                <div className="vc-stat-num">99.98%</div>
                <div>
                  <div className="vc-stat-label">Crash-free sessions</div>
                  <div className="vc-stat-sub">Zero major outages</div>
                </div>
              </div>
              <div className="vc-stat-box">
                <span className="vc-stat-tag">03 / Delivery</span>
                <div className="vc-stat-num">{"<20m"}</div>
                <div>
                  <div className="vc-stat-label">Bitrise CI builds</div>
                  <div className="vc-stat-sub">iOS & Android pipelines</div>
                </div>
              </div>
              <div className="vc-stat-box">
                <span className="vc-stat-tag">04 / Studio</span>
                <div className="vc-stat-num">36</div>
                <div>
                  <div className="vc-stat-label">Live browser games</div>
                  <div className="vc-stat-sub">Eagle Card Games monorepo</div>
                </div>
              </div>
            </div>
          </section>

          {/* Visual Bento Gallery FIRST */}
          <section id="gallery">
            <div className="vc-section-bar">
              <h2>01 / Live Product Gallery</h2>
              <span className="vc-section-code">7 Real Screenshots · Click Any Tile For Notes</span>
            </div>
            <div className="vc-gallery-grid">
              {visualItems.map(({ specimen, spanClass }) => (
                <button
                  key={specimen.id}
                  type="button"
                  className={`vc-gallery-tile${spanClass ? ` ${spanClass}` : ""}`}
                  onClick={(e) => openItem(specimen, e.currentTarget)}
                >
                  <div className="vc-tile-media">
                    <img
                      src={specimen.image}
                      alt={specimen.imageAlt ?? specimen.name}
                      loading="eager"
                    />
                  </div>
                  <div className="vc-tile-body">
                    <div className="vc-tile-top">
                      <span className="vc-tile-id">
                        {specimen.id} · {specimen.year}
                      </span>
                      <span className="vc-tile-status">{specimen.status}</span>
                    </div>
                    <h3 className="vc-tile-title">{specimen.name}</h3>
                    <p className="vc-tile-desc">{specimen.caption}</p>
                    <div className="vc-tile-foot">
                      <span>{specimen.metricBadge}</span>
                      <span className="vc-tile-cta">Inspect →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Full 18-item Index */}
          <section id="catalog">
            <div className="vc-section-bar">
              <h2>02 / Complete Shipped Index ({filteredCatalog.length})</h2>
              <span className="vc-section-code">Mobile, Web, AI Platforms, Browser Extensions</span>
            </div>
            <div className="vc-filter-strip" role="tablist" aria-label="Filter catalog">
              {SPECIMEN_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  className={`vc-filter-btn${category === cat ? " active" : ""}`}
                  onClick={() => setCategory(cat)}
                  data-cta={`filter_${ctaSlug(cat)}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="vc-catalog">
              {filteredCatalog.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="vc-cat-row"
                  onClick={(e) => openItem(item, e.currentTarget)}
                >
                  <span className="vc-cat-id">{item.id}</span>
                  <span>
                    <span className="vc-cat-name">{item.name}</span>
                    <span className="vc-cat-sub">
                      {item.category} · {item.status}
                    </span>
                  </span>
                  <span className="vc-cat-desc">{item.caption}</span>
                  <span className="vc-cat-metric">{item.metricBadge}</span>
                  <span className="vc-cat-open">Open →</span>
                </button>
              ))}
            </div>
          </section>

          {/* Career Record */}
          <section id="career">
            <div className="vc-section-bar">
              <h2>03 / Career Record</h2>
              <span className="vc-section-code">5 Years Software Engineering · Promoted at Optum</span>
            </div>
            <div>
              {EXPERIENCE.map((entry) => (
                <article key={entry.logId} className="vc-exp-row">
                  <div className="vc-exp-meta">
                    <h3 className="vc-exp-org">{entry.org}</h3>
                    <div className="vc-exp-when">{entry.when}</div>
                    <div className="vc-exp-loc">{entry.location}</div>
                  </div>
                  <div className="vc-exp-body">
                    <h4 className="vc-exp-role">{entry.role}</h4>
                    <ul className="vc-exp-points">
                      {entry.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <div className="vc-tags">
                      {entry.tags.map((tag) => (
                        <span key={tag} className="vc-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Education */}
          <section id="education">
            <div className="vc-section-bar">
              <h2>04 / Education</h2>
              <span className="vc-section-code">Computer Science & Full-Stack Training</span>
            </div>
            <div className="vc-edu-grid">
              {EDUCATION.map((edu) => (
                <div key={edu.program} className="vc-edu-cell">
                  <div className="vc-edu-when">{edu.when}</div>
                  <h3 className="vc-edu-prog">{edu.program}</h3>
                  <p className="vc-edu-school">{edu.school}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Capabilities */}
          <section id="capabilities">
            <div className="vc-section-bar">
              <h2>05 / Technical Capabilities</h2>
              <span className="vc-section-code">Production Stack & Tooling</span>
            </div>
            <div className="vc-stack-grid">
              {APPARATUS.map((tray) => (
                <div key={tray.code} className="vc-stack-cell">
                  <div className="vc-stack-code">{tray.code}</div>
                  <h3 className="vc-stack-title">{tray.title}</h3>
                  <ul className="vc-stack-list">
                    {tray.items.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </main>

        <footer id="footer" className="vc-footer">
          <span>Mica BigEagle · BigEagle LLC · {LINKS.email}</span>
          <div className="vc-footer-links">
            <a
              href={SCALE_RESUME_PDF}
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
          <p className="vc-footer-note">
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
      </div>

      {active && (
        <div
          className="vc-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vc-drawer-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeItem();
          }}
        >
          <div className="vc-drawer">
            <div className="vc-drawer-top">
              <span>
                {active.id} · {active.year} · {active.status}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="vc-drawer-close"
                onClick={closeItem}
              >
                CLOSE [ESC]
              </button>
            </div>
            <div className="vc-drawer-body">
              {activeGallery && activeGallery.length > 1 && (
                <div className="vc-drawer-links" style={{ marginBottom: "10px" }}>
                  {activeGallery.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      className={`vc-filter-btn${idx === galleryIdx ? " active" : ""}`}
                      onClick={() => setGalleryIdx(idx)}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              )}

              {(activeImage || active.image || active.schematic) && (
                <div className="vc-drawer-media">
                  {activeImage ? (
                    <img src={activeImage.src} alt={activeImage.alt} />
                  ) : active.image ? (
                    <img src={active.image} alt={active.imageAlt ?? active.name} />
                  ) : active.schematic ? (
                    <div className="vc-drawer-schematic">
                      <SpecimenSchematic id={active.schematic} />
                    </div>
                  ) : null}
                </div>
              )}

              <h2 id="vc-drawer-heading" className="vc-drawer-title">
                {active.name}
              </h2>
              <p className="vc-drawer-desc">{active.caption}</p>

              {active.availabilityNote && (
                <p className="vc-drawer-note">{active.availabilityNote}</p>
              )}

              {active.links.length > 0 && (
                <div className="vc-drawer-links">
                  {active.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className={`vc-btn ${link.kind === "live" || link.kind === "demo" ? "vc-btn-primary" : "vc-btn-outline"}`}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer" : undefined}
                      data-cta={`project_${active.key}_${link.kind}`}
                    >
                      {link.label} {link.external ? "↗" : "→"}
                    </a>
                  ))}
                </div>
              )}

              <div className="vc-notes">
                <div className="vc-note">
                  <h4>Problem</h4>
                  <p>{active.fieldNotes.problem}</p>
                </div>
                <div className="vc-note">
                  <h4>Architecture</h4>
                  <p>{active.fieldNotes.architecture}</p>
                </div>
                <div className="vc-note">
                  <h4>Tradeoff</h4>
                  <p>{active.fieldNotes.tradeoff}</p>
                </div>
                {active.fieldNotes.outcome && (
                  <div className="vc-note">
                    <h4>Outcome</h4>
                    <p>{active.fieldNotes.outcome}</p>
                  </div>
                )}
                {active.fieldNotes.pricing && (
                  <div className="vc-note">
                    <h4>Pricing</h4>
                    <p>{active.fieldNotes.pricing}</p>
                  </div>
                )}
              </div>

              <div className="vc-tags" style={{ marginTop: "20px" }}>
                {active.tags.map((tag) => (
                  <span key={tag} className="vc-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="vc-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <VariantSwitcher current="work" />
    </div>
  );
}
