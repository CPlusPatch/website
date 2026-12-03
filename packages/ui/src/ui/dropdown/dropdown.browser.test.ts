import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import { initDropdowns } from "./dropdown.behaviour.ts";
import Dropdown from "./dropdown.svelte";

describeBoth(
    "dropdown",
    {
        astro: "packages/ui/src/ui/dropdown/dropdown.astro",
        svelte: Dropdown,
        init: initDropdowns,
    },
    (mount) => {
        test("dropdown opens, and closes on Escape", async () => {
            const { container } = await mount({
                props: { id: "story-dropdown-default", label: "Options" },
                slots: {
                    default:
                        "<p>Any content goes here: settings, links or a short form.</p>",
                },
            });
            const panel = container.querySelector(".dropdown__panel");
            expect(panel).not.toBeNull();
            const panelLocator = page.elementLocator(panel as Element);

            await page.getByRole("button", { name: "Options" }).click();
            await expect.element(panelLocator).toBeVisible();

            await userEvent.keyboard("{Escape}");
            await expect.element(panelLocator).not.toBeVisible();
        });

        test("dropdown closes after an in-page link in it is followed", async () => {
            const { container } = await mount({
                props: { id: "story-dropdown-link", label: "Options" },
                slots: { default: '<a href="#top">Back to top</a>' },
            });
            const panel = container.querySelector(".dropdown__panel");
            expect(panel).not.toBeNull();
            const panelLocator = page.elementLocator(panel as Element);
            await page.getByRole("button", { name: "Options" }).click();

            await page.getByRole("link", { name: "Back to top" }).click();

            await expect.element(panelLocator).not.toBeVisible();
        });
    },
);
