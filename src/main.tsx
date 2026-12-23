import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import { App } from "./App";
import privacyPolicy from "./meetmica-privacy.html?raw";
import splitViewPrivacy from "./split-view-tools-privacy.html?raw";
import manyTimersPrivacy from "./many-timers-privacy.html?raw";
import manyTimersTerms from "./many-timers-terms.html?raw";
import backToLive from "./back-to-live.html?raw";
import backToLivePrivacy from "./back-to-live-privacy.html?raw";
import studioDarkPrivacy from "./studio-dark-privacy.html?raw";
import lifeNexus from "./lifenexus.html?raw";
import lifeNexusPrivacy from "./lifenexus-privacy.html?raw";

// Standalone policy pages (Amplify rewrites .html files to the SPA, so they are served from here):
// /meetmica-privacy: the MeetMica App Store privacy policy.
// /split-view-tools-privacy: the Split View Tools Chrome Web Store privacy policy.
// /many-timers-privacy: the Many Timers (Wear OS) Google Play privacy policy.
// /many-timers-terms: the Many Timers terms of use.
// /back-to-live: the Back to Live Chrome extension's homepage and support page (#support); /back-to-live-privacy: its privacy policy.
// /studio-dark-privacy: the Studio Dark Chrome extension's privacy policy (dark mode for TikTok Studio).
// /lifenexus: the home page of LifeNexus, the owner's private dashboard; /lifenexus-privacy: its privacy policy. Google asks for both
// before a sign-in screen may leave Testing. Neither is listed by search engines.
const standalone: Record<string, string> = { "/meetmica-privacy": privacyPolicy, "/split-view-tools-privacy": splitViewPrivacy, "/many-timers-privacy": manyTimersPrivacy, "/many-timers-terms": manyTimersTerms, "/back-to-live": backToLive, "/back-to-live-privacy": backToLivePrivacy, "/studio-dark-privacy": studioDarkPrivacy, "/lifenexus": lifeNexus, "/lifenexus-privacy": lifeNexusPrivacy };
const page = standalone[location.pathname.replace(/\/$/, "")];
if (page) {
  document.open();
  document.write(page);
  document.close();
} else {
  // The canonical address is set here, not in index.html: the standalone pages above are served from the same
  // index.html first, and a canonical there would point each of them at the home page.
  if (location.pathname === "/" && !document.querySelector('link[rel="canonical"]')) {
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = "https://www.micah-bigeagle.com/";
    document.head.appendChild(canonical);
  }
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
