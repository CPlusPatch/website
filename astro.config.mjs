// @ts-check

import svelte from "@astrojs/svelte";
import { defineConfig, fontProviders } from "astro/config";
import icon from "astro-icon";
import browserslist from "browserslist";
import { browserslistToTargets } from "lightningcss";

export default defineConfig({
    site: "https://cpluspatch.com",
    // src/icons must exist, or the dev server stops watching src/.
    integrations: [icon(), svelte()],
    build: {
        // Inlined CSS saves a round trip on big pages and costs small ones.
        inlineStylesheets: "always",
    },
    fonts: [
        {
            provider: fontProviders.fontsource(),
            name: "Inter",
            cssVariable: "--font-inter",
            styles: ["normal"],
            weights: ["100 900"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["sans-serif", "system-ui"],
        },
        {
            provider: fontProviders.fontsource(),
            name: "JetBrains Mono",
            cssVariable: "--font-jetbrains-mono",
            styles: ["normal"],
            weights: ["400", "700"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["monospace", "ui-monospace"],
        },
        // Soft style only, not preloaded: fetched once text uses them.
        {
            provider: fontProviders.fontsource(),
            name: "Nunito",
            cssVariable: "--font-nunito",
            styles: ["normal"],
            weights: ["200 900"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["sans-serif", "system-ui"],
        },
        {
            provider: fontProviders.fontsource(),
            name: "Fira Code",
            cssVariable: "--font-fira-code",
            styles: ["normal"],
            weights: ["300 700"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["monospace", "ui-monospace"],
        },
        // Print style only, not preloaded
        {
            provider: fontProviders.fontsource(),
            name: "Source Serif 4",
            cssVariable: "--font-source-serif",
            styles: ["normal", "italic"],
            weights: ["200 900"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["serif"],
        },
        {
            provider: fontProviders.fontsource(),
            name: "Big Shoulders Display",
            cssVariable: "--font-big-shoulders",
            styles: ["normal"],
            // One static file is far smaller than the variable one.
            weights: ["800"],
            display: "swap",
            subsets: ["latin"],
            fallbacks: ["sans-serif"],
        },
        {
            provider: fontProviders.fontsource(),
            name: "IBM Plex Sans Condensed",
            cssVariable: "--font-plex-sans-condensed",
            styles: ["normal"],
            weights: ["400", "500", "600", "700"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["Arial Narrow", "sans-serif"],
        },
        {
            provider: fontProviders.fontsource(),
            name: "IBM Plex Mono",
            cssVariable: "--font-plex-mono",
            styles: ["normal"],
            weights: ["400", "500"],
            display: "swap",
            subsets: ["latin", "latin-ext"],
            fallbacks: ["monospace", "ui-monospace"],
        },
    ],
    vite: {
        css: {
            transformer: "lightningcss",
            lightningcss: {
                targets: browserslistToTargets(browserslist(">= 2%")),
            },
        },
        // Client-only imports. A re-bundle on first load gives old requests a
        // 504 and drops the styles until a reload.
        optimizeDeps: {
            include: [
                "uwuifier",
                "matter-js",
                "three",
                "three/addons/controls/OrbitControls.js",
                "three/addons/lines/Line2.js",
                "three/addons/lines/LineMaterial.js",
                "three/addons/lines/LineGeometry.js",
                "three/addons/renderers/CSS2DRenderer.js",
                "@gouvfr/dsfr/dist/core/core.module.min.js",
                "@gouvfr/dsfr/dist/component/button/button.module.min.js",
                "@gouvfr/dsfr/dist/component/checkbox/checkbox.module.min.js",
                "@gouvfr/dsfr/dist/component/modal/modal.module.min.js",
                "@gouvfr/dsfr/dist/component/header/header.module.min.js",
            ],
        },
        server: {
            watch: {
                // gallery:diff builds a second copy of the site in here.
                ignored: ["**/.gallery-diff/**"],
            },
        },
    },
});
