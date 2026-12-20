import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { reduceMotion } from "../../../../../tests/browser/motion.ts";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initPauseButtons } from "../../ui/pause-button/pause-button.behaviour.ts";
import { initHeatmaps } from "./heatmap.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    vi.restoreAllMocks();
});

// A glider on an 8 by 6 grid, which keeps moving
const GLIDER = [10, 19, 25, 26, 27];
const VALUES = Array.from({ length: 48 }, (_, i) =>
    GLIDER.includes(i) ? 4 : 0,
);

const bind = (root: HTMLElement) => {
    const unbindPause = initPauseButtons(root);
    const unbindHeatmaps = initHeatmaps(root);

    return () => {
        unbindHeatmaps();
        unbindPause();
    };
};

const render = async (init = true) => {
    rendered = await renderAstro(
        "packages/ui/src/blocks/heatmap/heatmap.astro",
        {
            props: {
                columns: 8,
                rows: 6,
                values: VALUES,
                label: "Life",
                life: true,
            },
        },
    );
    const cells = [
        ...rendered.container.querySelectorAll<HTMLElement>(
            ".heatmap__grid > .heatmap__cell",
        ),
    ];
    const levels = () => cells.map((cell) => cell.dataset.level ?? "").join();
    const initial = levels();
    if (init) unbind = bind(rendered.container);

    return {
        initial,
        levels,
        pause: page.getByRole("button", { name: "Pause animation" }),
        wrapper: rendered.container.querySelector(
            "[data-heatmap-pause]",
        ) as HTMLElement,
    };
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("the pause control shows once the script runs", async () => {
    reduceMotion(false);
    const { wrapper, pause } = await render(false);
    expect(wrapper.hidden).toBe(true);

    unbind = bind(rendered?.container as HTMLElement);

    await expect.element(pause).toBeVisible();
});

test("the cells change over time while it's in view", async () => {
    reduceMotion(false);
    const { initial, levels } = await render();

    await expect.poll(levels).not.toBe(initial);
});

test("pressing pause stops the cells changing", async () => {
    reduceMotion(false);
    const { initial, levels, pause } = await render();
    await expect.poll(levels).not.toBe(initial);

    await pause.click();
    await expect.element(pause).toHaveAttribute("aria-pressed", "true");
    const stopped = levels();
    await wait(600);

    expect(levels()).toBe(stopped);
});

test("with reduced motion it starts paused and the cells stay", async () => {
    reduceMotion(true);
    const { initial, levels, pause } = await render();

    await expect.element(pause).toHaveAttribute("aria-pressed", "true");
    await wait(600);

    expect(levels()).toBe(initial);
});

test("unbinding restores the initial levels", async () => {
    reduceMotion(false);
    const { initial, levels } = await render();
    await expect.poll(levels).not.toBe(initial);

    unbind?.();
    unbind = undefined;

    expect(levels()).toBe(initial);
});
