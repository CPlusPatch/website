import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import { initSegmentedControls } from "./segmented-control.behaviour.ts";
import SegmentedControl from "./segmented-control.svelte";

describeBoth(
    "segmented control",
    {
        astro: "packages/ui/src/ui/segmented-control/segmented-control.astro",
        svelte: SegmentedControl,
        init: initSegmentedControls,
    },
    (mount) => {
        test("a segmented control moves with the arrow keys", async () => {
            const { container } = await mount({
                props: {
                    name: "story-segmented-text",
                    label: "View",
                    options: [
                        { value: "list", label: "List" },
                        { value: "grid", label: "Grid" },
                        { value: "board", label: "Board" },
                    ],
                    value: "grid",
                },
            });
            const list = page.getByRole("radio", { name: "List" });
            const grid = page.getByRole("radio", { name: "Grid" });
            const root =
                container.querySelector<HTMLElement>(".segmented-control");

            await page.getByText("List", { exact: true }).click();
            await expect.element(list).toBeChecked();
            expect(root?.dataset.direction).toBe("back");

            await userEvent.keyboard("{ArrowRight}");
            await expect.element(grid).toBeChecked();
            expect(root?.dataset.direction).toBe("forward");
        });
    },
);
