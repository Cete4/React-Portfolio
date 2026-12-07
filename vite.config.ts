import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Amplify serves the "build" folder (see amplify.yml).
export default defineConfig({ plugins: [react()], base: "/", build: { outDir: "build" } });
