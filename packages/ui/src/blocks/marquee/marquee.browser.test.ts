import { afterEach, expect, test } from "vitest";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initMarquees } from "./marquee.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    window.scrollTo(0, 0);
});

const render = async (below = false) => {
    rendered = await renderAstro(
        "packages/ui/src/blocks/marquee/marquee.astro",
        {
            slots: {
                default:
                    '<a href="#x">Link</a><button>Plain</button><button tabindex="0">Explicit</button>',
            },
        },
    );
    if (below) {
        const spacer = document.createElement("div");
        spacer.style.height = "5000px";
        rendered.container.prepend(spacer);
    }
    unbind = initMarquees(rendered.container);

    const marquee = rendered.container.querySelector(".marquee") as HTMLElement;
    const [first, ...copies] = rendered.container.querySelectorAll(
        ".marquee__group",
    ) as NodeListOf<HTMLElement>;
    const focusables = (group: HTMLElement | undefined) => [
        ...(group?.querySelectorAll<HTMLElement>("a, button") ?? []),
    ];

    return {
        marquee,
        first: focusables(first),
        copies: copies.map(focusables),
    };
};

test("the duplicate groups leave the tab order, the first group stays", async () => {
    const { first, copies } = await render();

    expect(copies).toHaveLength(2);
    for (const group of copies) {
        expect(group.map((el) => el.getAttribute("tabindex"))).toEqual([
            "-1",
            "-1",
            "-1",
        ]);
    }
    expect(first.map((el) => el.getAttribute("tabindex"))).toEqual([
        null,
        null,
        "0",
    ]);
});

test("unbinding restores the original tabindex values", async () => {
    const { copies } = await render();

    unbind?.();
    unbind = undefined;

    for (const group of copies) {
        expect(group.map((el) => el.getAttribute("tabindex"))).toEqual([
            null,
            null,
            "0",
        ]);
    }
});

test("a marquee is marked off screen out of view, and not in view", async () => {
    const { marquee } = await render(true);
    await expect.poll(() => marquee.hasAttribute("data-offscreen")).toBe(true);

    marquee.scrollIntoView();

    await expect.poll(() => marquee.hasAttribute("data-offscreen")).toBe(false);
});
