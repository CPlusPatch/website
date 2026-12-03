import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initPauseButtons } from "./pause-button.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

test("pressing the button pauses the ancestor it targets", async () => {
    rendered = await renderAstro(
        "packages/ui/src/ui/pause-button/pause-button.astro",
        { props: { target: ".marquee" } },
    );
    const marquee = document.createElement("div");
    marquee.className = "marquee";
    marquee.append(...rendered.container.childNodes);
    rendered.container.append(marquee);
    unbind = initPauseButtons(rendered.container);
    const button = page.getByRole("button", { name: "Pause scrolling" });
    await expect.element(button).toHaveAttribute("aria-pressed", "false");

    await button.click();

    await expect.element(button).toHaveAttribute("aria-pressed", "true");
    expect(marquee.hasAttribute("data-paused")).toBe(true);
});

test("pressing the button again resumes the ancestor", async () => {
    rendered = await renderAstro(
        "packages/ui/src/ui/pause-button/pause-button.astro",
        { props: { target: ".marquee" } },
    );
    const marquee = document.createElement("div");
    marquee.className = "marquee";
    marquee.append(...rendered.container.childNodes);
    rendered.container.append(marquee);
    unbind = initPauseButtons(rendered.container);
    const button = page.getByRole("button", { name: "Pause scrolling" });

    await button.click();
    await button.click();

    await expect.element(button).toHaveAttribute("aria-pressed", "false");
    expect(marquee.hasAttribute("data-paused")).toBe(false);
});
