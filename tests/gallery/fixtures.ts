import {
    test as base,
    expect,
    type Page,
    type Request,
} from "@playwright/test";

/**
 * Makes the viewport as tall as the page, so every story is on screen:
 * scripts that wait to be scrolled to start, and lazy images load.
 */
export const showAll = async (page: Page) => {
    const height = await page.evaluate(
        () => document.documentElement.scrollHeight,
    );
    const width = page.viewportSize()?.width ?? 1280;
    await page.setViewportSize({ width, height: Math.min(height, 16_000) });
};

/**
 * Pages refuse off-origin requests, so a run doesn't depend on the network.
 * `problems` gathers the page's console errors, uncaught exceptions and
 * failed requests of its own. `quiet` resolves once nothing the page asked
 * for is still loading, media aside, so scripts that load late have run.
 */
export const test = base.extend<{
    problems: string[];
    quiet: () => Promise<void>;
}>({
    page: async ({ page, baseURL }, use) => {
        const origin = new URL(baseURL ?? "").origin;
        await page.route(
            (url) => url.origin !== origin,
            (route) => route.abort("blockedbyclient"),
        );
        await use(page);
    },
    problems: async ({ page, baseURL }, use) => {
        const origin = new URL(baseURL ?? "").origin;
        const ours = (url: string) => url.startsWith(origin);
        const problems: string[] = [];
        page.on("console", (message) => {
            // A refused feed is logged too, and that's not the page's fault.
            if (message.type() === "error" && ours(message.location().url)) {
                problems.push(`console: ${message.text()}`);
            }
        });
        page.on("pageerror", (error) => problems.push(`uncaught: ${error}`));
        page.on("requestfailed", (request) => {
            // Media is fetched in ranges and dropped once it has enough.
            if (!ours(request.url()) || request.resourceType() === "media") {
                return;
            }
            problems.push(
                `request: ${request.url()} ${request.failure()?.errorText}`,
            );
        });
        await use(problems);
    },
    quiet: async ({ page }, use) => {
        const pending = new Set<Request>();
        page.on("request", (request) => {
            // Media streams in ranges that can stay open.
            if (request.resourceType() !== "media") pending.add(request);
        });
        page.on("requestfinished", (request) => pending.delete(request));
        page.on("requestfailed", (request) => pending.delete(request));

        await use(async () => {
            do {
                await expect.poll(() => pending.size).toBe(0);
                // What just loaded can ask for more within a frame or two.
                await page.evaluate(async () => {
                    await new Promise(requestAnimationFrame);
                    await new Promise(requestAnimationFrame);
                });
            } while (pending.size);
        });
    },
});

export { expect };
