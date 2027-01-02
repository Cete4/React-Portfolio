import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import { App } from "./App";
import { VariantB_AI } from "./VariantB_AI";
import { VariantC_Scale } from "./VariantC_Scale";
import { VariantSwitcher } from "./VariantSwitcher";
import { initAbTelemetry, resolveAbVariant } from "./abTelemetry";
import privacyPolicy from "./meetmica-privacy.html?raw";
import splitViewPrivacy from "./split-view-tools-privacy.html?raw";
import manyTimersPrivacy from "./many-timers-privacy.html?raw";
import manyTimersTerms from "./many-timers-terms.html?raw";
import backToLive from "./back-to-live.html?raw";
import backToLivePrivacy from "./back-to-live-privacy.html?raw";
import studioDarkPrivacy from "./studio-dark-privacy.html?raw";
import lifeNexus from "./lifenexus.html?raw";
import lifeNexusPrivacy from "./lifenexus-privacy.html?raw";

// Standalone policy pages. scripts/static-pages.mjs also writes each one as a real HTML file; this copy is shown
// while an address still falls back to index.html (amplify-rules.json):
// /meetmica-privacy: the MeetMica App Store privacy policy.
// /split-view-tools-privacy: the Split View Tools Chrome Web Store privacy policy.
// /many-timers-privacy: the Many Timers (Wear OS) Google Play privacy policy.
// /many-timers-terms: the Many Timers terms of use.
// /back-to-live: the Back to Live Chrome extension's homepage and support page (#support); /back-to-live-privacy: its privacy policy.
// /studio-dark-privacy: the Studio Dark Chrome extension's privacy policy (dark mode for TikTok Studio).
// /lifenexus: the home page of LifeNexus, the owner's private dashboard; /lifenexus-privacy: its privacy policy.
// None of these pages is counted by Google Analytics. A page added here is added to "notCounted" in index.html too.
const standalone: Record<string, string> = {
  "/meetmica-privacy": privacyPolicy,
  "/split-view-tools-privacy": splitViewPrivacy,
  "/many-timers-privacy": manyTimersPrivacy,
  "/many-timers-terms": manyTimersTerms,
  "/back-to-live": backToLive,
  "/back-to-live-privacy": backToLivePrivacy,
  "/studio-dark-privacy": studioDarkPrivacy,
  "/lifenexus": lifeNexus,
  "/lifenexus-privacy": lifeNexusPrivacy,
};
const page = standalone[location.pathname.replace(/\/$/, "")];
if (page) {
  document.open();
  document.write(page);
  document.close();
} else {
  const variant = resolveAbVariant(location.pathname, location.search);

  const ensureMeta = (name: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.name = name;
      document.head.appendChild(el);
    }
    el.content = content;
  };

  if (variant !== "control") {
    // These two ask not to be indexed, so they name no other page as their canonical address.
    document.querySelector('link[rel="canonical"]')?.remove();
  } else if (!document.querySelector('link[rel="canonical"]')) {
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = "https://www.micah-bigeagle.com/";
    document.head.appendChild(canonical);
  }

  if (variant === "ai") {
    document.title = "Mica BigEagle | AI Developer Tooling & Full-Stack Engineer";
    ensureMeta(
      "description",
      "Software engineer building internal AI platforms and full-stack tools that save engineering teams hours every day. Optum AI skills platform (10+ teams, 100+ skills), and 100% AI-assisted test coverage.",
    );
    ensureMeta("theme-color", "#0d1317");
    ensureMeta("robots", "noindex, follow");
  } else if (variant === "work") {
    document.title = "Mica BigEagle | Mobile & Full-Stack Consumer Scale";
    ensureMeta(
      "description",
      "Mobile and full-stack builder shipping consumer apps for 300,000+ monthly users at 99.98% crash-free. React Native, Bitrise CI under 20 minutes, DepthDrop, and 36 live browser games.",
    );
    ensureMeta("theme-color", "#ffffff");
    ensureMeta("robots", "noindex, follow");
  } else {
    initAbTelemetry("control");
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      {variant === "ai" ? (
        <VariantB_AI />
      ) : variant === "work" ? (
        <VariantC_Scale />
      ) : (
        <>
          <App />
          <VariantSwitcher current="control" />
        </>
      )}
    </StrictMode>,
  );
}
