import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import { initSearchFields } from "./search-field.behaviour.ts";
import SearchField from "./search-field.svelte";

describeBoth(
    "search field",
    {
        astro: "packages/ui/src/ui/search-field/search-field.astro",
        svelte: SearchField,
        init: initSearchFields,
    },
    (mount) => {
        const setup = async (props: Record<string, unknown>) => {
            const { container } = await mount({
                props: { label: "Filter stories", shortcut: "/", ...props },
            });
            const hint = container.querySelector(".search-field__hint");
            if (!hint) throw new Error("No hint");

            return {
                container,
                input: page.getByRole("searchbox", { name: "Filter stories" }),
                hint: page.elementLocator(hint),
            };
        };

        test("a search field takes focus on its shortcut, which hides the hint", async () => {
            const { input, hint } = await setup({});
            await expect
                .element(input)
                .toHaveAttribute("aria-keyshortcuts", "/");
            await expect.element(hint).toBeVisible();
            await expect.element(input).not.toHaveFocus();

            await userEvent.keyboard("/");

            await expect.element(input).toHaveFocus();
            await expect.element(input).toHaveValue("");
            await expect.element(hint).not.toBeVisible();
        });

        test("a search field types the key when a field already has the focus", async () => {
            const { input } = await setup({});
            input.element().focus();

            await userEvent.keyboard("/");

            await expect.element(input).toHaveValue("/");
        });

        test("a search field clears on Escape and says so, and hides the hint while filled", async () => {
            const { container, input, hint } = await setup({});
            let inputs = 0;
            container.addEventListener("input", () => inputs++);

            await userEvent.keyboard("/");
            await userEvent.keyboard("but");
            await expect.element(input).toHaveValue("but");

            await userEvent.keyboard("{Escape}");

            await expect.element(input).toHaveValue("");
            await expect.element(input).toHaveFocus();
            expect(inputs).toBe(4);

            await userEvent.keyboard("{Escape}");

            await expect.element(input).toHaveValue("");

            input.element().blur();

            await expect.element(hint).toBeVisible();
        });

        test("a search field hides the hint on a filled field", async () => {
            const { hint } = await setup({ value: "button" });

            await expect.element(hint).not.toBeVisible();
        });
    },
);
