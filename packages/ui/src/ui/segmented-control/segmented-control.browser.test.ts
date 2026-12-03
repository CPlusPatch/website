import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initSegmentedControls } from "./segmented-control.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

test("a segmented control moves with the arrow keys", async () => {
    rendered = await renderAstro(
        "packages/ui/src/ui/segmented-control/segmented-control.astro",
        {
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
        },
    );
    unbind = initSegmentedControls(rendered.container);
    const list = page.getByRole("radio", { name: "List" });
    const grid = page.getByRole("radio", { name: "Grid" });
    const root =
        rendered.container.querySelector<HTMLElement>(".segmented-control");

    await page.getByText("List", { exact: true }).click();
    await expect.element(list).toBeChecked();
    expect(root?.dataset.direction).toBe("back");

    await userEvent.keyboard("{ArrowRight}");
    await expect.element(grid).toBeChecked();
    expect(root?.dataset.direction).toBe("forward");
});
