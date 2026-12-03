import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initInteractiveMessages } from "./interactive-message.behaviour.ts";
import type { DialogueNode } from "./interactive-message.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

const tree: DialogueNode = {
    messages: ["Hey Greg!", "Want to come over?"],
    options: [
        { label: "Sure, I'll come over", next: { messages: ["Great!"] } },
    ],
};

test("a dialogue answers a reply", async () => {
    rendered = await renderAstro(
        "packages/ui/src/blocks/message/interactive-message.astro",
        { props: { tree, author: "Rowley Jefferson" } },
    );
    unbind = initInteractiveMessages(rendered.container);
    const before = rendered.container.querySelectorAll("[role=log] p").length;

    await page.getByRole("button", { name: "Sure, I'll come over" }).click();

    await expect
        .poll(
            () => rendered?.container.querySelector("[role=log]")?.textContent,
        )
        .toContain("Sure, I'll come over");
    await expect
        .poll(
            () => rendered?.container.querySelectorAll("[role=log] p").length,
            {
                timeout: 5000,
            },
        )
        .toBeGreaterThan(before + 1);
});
