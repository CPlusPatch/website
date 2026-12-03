import { afterEach, expect, test } from "vitest";
import { commands, page } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";

let rendered: Rendered | undefined;

afterEach(() => rendered?.cleanup());

test("an exclusive accordion keeps one item open", async () => {
    const items = await Promise.all(
        ["What is this?", "Does it need JavaScript?", "Another question?"].map(
            (summary, i) =>
                commands.renderAstro(
                    "packages/ui/src/blocks/accordion/accordion-item.astro",
                    {
                        props: { summary, name: "exclusive", open: i === 0 },
                        slots: { default: "<p>A short answer.</p>" },
                    },
                ),
        ),
    );
    rendered = await renderAstro(
        "packages/ui/src/blocks/accordion/accordion.astro",
        { slots: { default: items.join("") } },
    );
    const details = rendered.container.querySelectorAll("details");
    expect(details).toHaveLength(3);
    expect(details[0]?.open).toBe(true);

    await page
        .elementLocator(details[1]?.querySelector("summary") as Element)
        .click();

    await expect.poll(() => details[1]?.open).toBe(true);
    expect(details[0]?.open).toBe(false);
});
