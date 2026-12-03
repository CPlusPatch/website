import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initCodes } from "./code.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
    vi.restoreAllMocks();
});

test("code copies to the clipboard", async () => {
    rendered = await renderAstro("packages/ui/src/blocks/code/code.astro", {
        props: {
            code: "$ deno run build\n✓ Completed in 1.2s\n$ deno run check",
            lang: "shellsession",
        },
        // Code.astro calls .trim() on its default slot, which is undefined unset.
        slots: { default: " " },
    });
    const writeText = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    unbind = initCodes(rendered.container);
    const button = page.getByRole("button", { name: "Copy code" });

    await button.click();

    await expect.element(button).toHaveAttribute("data-copied");
    const text = rendered.container.querySelector("pre code")?.textContent;
    expect(text).toContain("deno run build");
    expect(writeText).toHaveBeenCalledWith(text);
});
