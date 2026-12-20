/// <reference types="vitest/config" />
import { playwright } from "@vitest/browser-playwright";
import { getViteConfig } from "astro/config";
import { dragCommand } from "./tests/browser/drag.command.ts";
import { layoutCasesCommand } from "./tests/browser/layout-cases.command.ts";
import { portCasesCommand } from "./tests/browser/port-cases.command.ts";
import { renderAstroCommand } from "./tests/browser/render-astro.command.ts";

/** Chromium locally; CI adds the other engines, as `playwright.config.ts` does. */
const BROWSERS = (
    process.env.CI
        ? (["chromium", "firefox", "webkit"] as const)
        : (["chromium"] as const)
).map((browser) => ({ browser }));

// Astro's Vite config, so .astro and .svelte files compile as they do in the site.
export default getViteConfig(
    {
        test: {
            projects: [
                {
                    extends: true,
                    test: {
                        name: "browser",
                        include: [
                            "packages/**/*.browser.test.ts",
                            "src/**/*.browser.test.ts",
                            "tests/parity/*.browser.test.ts",
                        ],
                        setupFiles: ["./tests/browser/setup.ts"],
                        browser: {
                            enabled: true,
                            headless: true,
                            provider: playwright(),
                            instances: BROWSERS,
                            commands: {
                                drag: dragCommand,
                                layoutCases: layoutCasesCommand,
                                portCases: portCasesCommand,
                                renderAstro: renderAstroCommand,
                            },
                        },
                    },
                },
                {
                    extends: true,
                    test: {
                        name: "parity",
                        include: ["tests/parity/*.test.ts"],
                        exclude: ["tests/parity/*.browser.test.ts"],
                        environment: "node",
                    },
                },
            ],
        },
    },
    // Its source attributes would differ from the ports' markup in parity.
    { devToolbar: { enabled: false } },
);
