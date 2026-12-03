import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import { isApple } from "../../lib/shortcuts.ts";
import { initKbds } from "./kbd.behaviour.ts";
import Kbd from "./kbd.svelte";

vi.mock("../../lib/shortcuts.ts", () => ({ isApple: vi.fn() }));

describeBoth(
    "kbd",
    {
        astro: "packages/ui/src/ui/kbd/kbd.astro",
        svelte: Kbd,
        init: initKbds,
    },
    (mount) => {
        test("an Apple device sees modifier symbols, named in a title", async () => {
            vi.mocked(isApple).mockReturnValue(true);

            const { container } = await mount({
                props: { keys: ["Ctrl", "Shift", "K"] },
            });

            await expect
                .element(page.getByText("⌃"))
                .toHaveAttribute("title", "Control");
            await expect.element(page.getByText("⇧")).toBeVisible();
            await expect.element(page.getByText("K")).toBeVisible();
            expect(
                container.querySelector(".kbd")?.hasAttribute("data-apple"),
            ).toBe(true);
        });

        test("another device keeps the PC names", async () => {
            vi.mocked(isApple).mockReturnValue(false);

            const { container } = await mount({
                props: { keys: ["Ctrl", "K"] },
            });

            await expect.element(page.getByText("Ctrl")).toBeVisible();
            expect(
                container.querySelector(".kbd")?.hasAttribute("data-apple"),
            ).toBe(false);
        });
    },
);
