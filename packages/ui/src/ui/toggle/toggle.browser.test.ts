import { afterEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import Toggle from "./toggle.svelte";

describe("the Astro toggle", () => {
    let rendered: Rendered | undefined;

    afterEach(() => rendered?.cleanup());

    test("a click on the slider switches it on", async () => {
        rendered = await renderAstro("packages/ui/src/ui/toggle/toggle.astro", {
            props: { label: "Notifications" },
        });
        const slider = rendered.container.querySelector(".toggle__slider");
        expect(slider).not.toBeNull();
        const toggle = page.getByRole("switch", { name: "Notifications" });
        await expect.element(toggle).not.toBeChecked();

        await page.elementLocator(slider as Element).click();

        await expect.element(toggle).toBeChecked();
    });
});

describe("the Svelte toggle", () => {
    test("a click on the slider switches it on", async () => {
        const { container } = await render(Toggle, {
            label: "Notifications",
        });
        const slider = container.querySelector(".toggle__slider");
        expect(slider).not.toBeNull();
        const toggle = page.getByRole("switch", { name: "Notifications" });
        await expect.element(toggle).not.toBeChecked();

        await page.elementLocator(slider as Element).click();

        await expect.element(toggle).toBeChecked();
    });
});
