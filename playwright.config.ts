import { defineConfig, devices } from "@playwright/test";

const PORT = 4322;

/** Checks that don't need Chromium's newer CSS or timing. CI only (slow). */
const OTHER_ENGINES = [
    {
        name: "firefox",
        testDir: "tests/gallery",
        use: devices["Desktop Firefox"],
        testMatch: /(no-js|a11y|console|overlays)\.spec\.ts/,
    },
    {
        name: "webkit",
        testDir: "tests/gallery",
        use: devices["Desktop Safari"],
        testMatch: /(no-js|a11y|console|overlays)\.spec\.ts/,
    },
];

export default defineConfig({
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    // Most of a run is waiting on pages, so locally a worker per core.
    workers: process.env.CI ? undefined : "100%",
    // CI shards the run; its gallery-report job merges the blobs into HTML.
    reporter: process.env.CI ? [["blob"], ["github"]] : "list",
    use: {
        baseURL: `http://localhost:${PORT}`,
        // Still frames by default; motion.spec.ts turns motion back on
        reducedMotion: "reduce",
    },
    webServer: {
        // --ignore-lock keeps the server in the foreground for Playwright.
        command: `deno run preview --port ${PORT} --ignore-lock`,
        url: `http://localhost:${PORT}/gallery/manifest.json`,
        reuseExistingServer: !process.env.CI,
    },
    // Orrery first: its few slow tests are the longest chain, so they start at once.
    projects: [
        {
            name: "orrery",
            testDir: "tests/orrery",
            // Baselines are made locally on a clean tree, not committed.
            snapshotPathTemplate: ".baselines/orrery/{arg}{ext}",
            use: devices["Desktop Chrome"],
            // Its canvas starves and times out with a worker on every core, or
            // with two on CI's runners, which draw it without a GPU.
            workers: process.env.CI ? 1 : 2,
        },
        {
            name: "chromium",
            testDir: "tests/gallery",
            use: devices["Desktop Chrome"],
        },
        ...(process.env.CI ? OTHER_ENGINES : []),
    ],
});
