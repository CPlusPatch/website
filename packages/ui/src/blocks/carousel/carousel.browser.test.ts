import { afterEach, expect, test, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initPauseButtons } from "../../ui/pause-button/pause-button.behaviour.ts";
import { initCarousels } from "./carousel.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
    vi.restoreAllMocks();
});

const render = async (autoplay?: number) => {
    const slides = await Promise.all(
        ["One", "Two", "Three", "Four"].map((name) =>
            commands.renderAstro(
                "packages/ui/src/blocks/carousel/carousel-item.astro",
                { slots: { default: `<h2>${name}</h2><p>Slide ${name}.</p>` } },
            ),
        ),
    );
    rendered = await renderAstro(
        "packages/ui/src/blocks/carousel/carousel.astro",
        {
            props: { label: "Carousel features", autoplay },
            slots: { default: slides.join("") },
        },
    );
    const unbindCarousels = initCarousels(rendered.container);
    const unbindPause = initPauseButtons(rendered.container);
    unbind = () => {
        unbindCarousels();
        unbindPause();
    };

    const root = rendered.container;
    // The test mouse can rest over the new carousel, which would hold autoplay.
    await new Promise(requestAnimationFrame);
    root.querySelector(".carousel")?.dispatchEvent(
        new PointerEvent("pointerleave"),
    );
    const index = root.querySelector("[data-carousel-index]") as HTMLElement;

    return {
        root,
        index: () => index.textContent,
        pause: page.getByRole("button", { name: "Pause slideshow" }),
    };
};

/** Makes the reduced-motion query match, or not, whatever the browser says. */
const motion = (reduce: boolean) => {
    const matchMedia = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) =>
        query.includes("prefers-reduced-motion")
            ? matchMedia(reduce ? "all" : "not all")
            : matchMedia(query),
    );
};

test("a carousel moves by button and by key", async () => {
    const { root, index } = await render();
    const prev = page.getByRole("button", { name: "Previous slide" });
    const next = page.getByRole("button", { name: "Next slide" });
    await expect.poll(index).toBe("01");
    await expect.element(prev).toHaveAttribute("aria-disabled", "true");

    await next.click();
    await expect.poll(index).toBe("02");
    await expect.element(prev).toHaveAttribute("aria-disabled", "false");

    (root.querySelector("[data-carousel-track]") as HTMLElement).focus();
    await userEvent.keyboard("{End}");
    await expect.poll(index).toBe("04");
    await expect.element(next).toHaveAttribute("aria-disabled", "true");
});

test("an autoplaying carousel starts paused with reduced motion", async () => {
    motion(true);
    const { pause } = await render(0.2);

    await expect.element(pause).toHaveAttribute("aria-pressed", "true");
});

test("an autoplaying carousel turns, and stops when paused", async () => {
    motion(false);
    const { index, pause } = await render(0.2);
    await expect.poll(index).toBe("02");

    await pause.click();
    await expect.element(pause).toHaveAttribute("aria-pressed", "true");
    const stopped = index();
    await new Promise((resolve) => setTimeout(resolve, 700));

    expect(index()).toBe(stopped);
});
