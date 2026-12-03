import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initDropdowns } from "./dropdown.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

test("dropdown opens, and closes on Escape", async () => {
    rendered = await renderAstro("packages/ui/src/ui/dropdown/dropdown.astro", {
        props: { id: "story-dropdown-default", label: "Options" },
        slots: {
            default:
                "<p>Any content goes here: settings, links or a short form.</p>",
        },
    });
    unbind = initDropdowns(rendered.container);
    const panel = rendered.container.querySelector(".dropdown__panel");
    expect(panel).not.toBeNull();
    const panelLocator = page.elementLocator(panel as Element);

    await page.getByRole("button", { name: "Options" }).click();
    await expect.element(panelLocator).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await expect.element(panelLocator).not.toBeVisible();
});

test("dropdown closes after an in-page link in it is followed", async () => {
    rendered = await renderAstro("packages/ui/src/ui/dropdown/dropdown.astro", {
        props: { id: "story-dropdown-link", label: "Options" },
        slots: { default: '<a href="#top">Back to top</a>' },
    });
    unbind = initDropdowns(rendered.container);
    const panel = rendered.container.querySelector(".dropdown__panel");
    expect(panel).not.toBeNull();
    const panelLocator = page.elementLocator(panel as Element);
    await page.getByRole("button", { name: "Options" }).click();

    await page.getByRole("link", { name: "Back to top" }).click();

    await expect.element(panelLocator).not.toBeVisible();
});
