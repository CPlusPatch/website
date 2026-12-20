import { afterEach, expect, test } from "vitest";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initScrollCues } from "./scroll-cue.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    window.scrollTo(0, 0);
});

const render = async () => {
    rendered = await renderAstro(
        "packages/ui/src/ui/scroll-cue/scroll-cue.astro",
        { props: { href: "#next" } },
    );
    const spacer = document.createElement("div");
    spacer.style.height = "5000px";
    rendered.container.prepend(spacer);
    unbind = initScrollCues(rendered.container);

    return rendered.container.querySelector(".scroll-cue") as HTMLElement;
};

test("a cue is marked off screen out of view, and not in view", async () => {
    const cue = await render();
    await expect.poll(() => cue.hasAttribute("data-offscreen")).toBe(true);

    cue.scrollIntoView();

    await expect.poll(() => cue.hasAttribute("data-offscreen")).toBe(false);
});

test("unbinding clears the off screen mark", async () => {
    const cue = await render();
    await expect.poll(() => cue.hasAttribute("data-offscreen")).toBe(true);

    unbind?.();
    unbind = undefined;

    expect(cue.hasAttribute("data-offscreen")).toBe(false);
});
