import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import { App } from "./App";
import privacyPolicy from "./meetmica-privacy.html?raw";

// /meetmica-privacy: the MeetMica App Store privacy policy, a standalone page (Amplify rewrites .html files to the SPA, so it is served from here).
if (/^\/meetmica-privacy\/?$/.test(location.pathname)) {
  document.open();
  document.write(privacyPolicy);
  document.close();
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
