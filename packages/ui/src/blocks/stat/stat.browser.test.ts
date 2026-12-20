import { afterEach, expect, test, vi } from "vitest";
import { reduceMotion } from "../../../../../tests/browser/motion.ts";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initStats } from "./stat.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    vi.restoreAllMocks();
});

const render = async (inline = false) => {
    rendered = await renderAstro("packages/ui/src/blocks/stat/stat.astro", {
        props: { value: 1234, label: "Visitors", inline },
    });
    const count = rendered.container.querySelector(
        ".stat__count",
    ) as HTMLElement;
    unbind = initStats(rendered.container);

    return count;
};

test("an on-screen stat shows 0, then counts up to its value", async () => {
    reduceMotion(false);

    const count = await render();
    expect(count.textContent).toBe("0");

    await expect.poll(() => count.textContent, { timeout: 4000 }).toBe("1,234");
});

test("an inline stat keeps its value", async () => {
    reduceMotion(false);

    const count = await render(true);
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(count.textContent).toBe("1,234");
});

test("a stat keeps its value with reduced motion", async () => {
    reduceMotion(true);

    const count = await render();
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(count.textContent).toBe("1,234");
});

test("unbinding mid-count restores the final value", async () => {
    reduceMotion(false);
    const count = await render();
    await expect.poll(() => count.textContent).not.toBe("0");
    expect(count.textContent).not.toBe("1,234");

    unbind?.();
    unbind = undefined;

    expect(count.textContent).toBe("1,234");
});
