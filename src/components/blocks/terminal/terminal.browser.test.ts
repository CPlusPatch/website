import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { initTerminals } from "../../../../packages/ui/src/desktop/terminal/terminal.behaviour.ts";
import {
    type Rendered,
    renderAstro,
} from "../../../../tests/browser/render.ts";
import { run } from "./terminal.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

test("the terminal runs a command and remembers it", async () => {
    rendered = await renderAstro(
        "src/components/blocks/terminal/terminal.astro",
        { props: { interactive: true } },
    );
    unbind = initTerminals(rendered.container, { run });
    const input = page.getByRole("textbox", { name: "Terminal command" });

    await userEvent.fill(input, "help");
    await userEvent.keyboard("{Enter}");

    const pairs = rendered.container.querySelectorAll(".terminal__pair");
    const row = pairs[pairs.length - 1] as HTMLElement;
    await expect.element(input).toHaveValue("");
    expect(row.querySelector(".terminal__command")?.textContent).toBe("help");
    expect(row.querySelector(".terminal__output")?.textContent).not.toBe("");

    await userEvent.keyboard("{ArrowUp}");
    await expect.element(input).toHaveValue("help");
});
