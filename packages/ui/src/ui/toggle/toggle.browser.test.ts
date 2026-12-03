import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import Toggle from "./toggle.svelte";

describeBoth(
    "toggle",
    { astro: "packages/ui/src/ui/toggle/toggle.astro", svelte: Toggle },
    (mount) => {
        test("a click on the slider switches it on", async () => {
            const { container } = await mount({
                props: { label: "Notifications" },
            });
            const slider = container.querySelector(".toggle__slider");
            expect(slider).not.toBeNull();
            const toggle = page.getByRole("switch", { name: "Notifications" });
            await expect.element(toggle).not.toBeChecked();

            await page.elementLocator(slider as Element).click();

            await expect.element(toggle).toBeChecked();
        });
    },
);
