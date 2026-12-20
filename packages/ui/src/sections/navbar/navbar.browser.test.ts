import { afterEach, expect, test } from "vitest";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initNavbars } from "./navbar.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    rendered = undefined;
});

const renderNavbar = async () => {
    rendered = await renderAstro(
        "packages/ui/src/sections/navbar/navbar.astro",
        {
            props: { title: "Site", links: [{ href: "/a", label: "A" }] },
        },
    );
    const { container } = rendered;
    const toggle = container.querySelector(
        "[data-navbar-toggle]",
    ) as HTMLInputElement;
    const menu = container.querySelector("[data-navbar-menu]") as HTMLElement;

    return { container, toggle, menu };
};

test("the toggle controls the menu and starts collapsed", async () => {
    const { container, toggle, menu } = await renderNavbar();

    unbind = initNavbars(container);

    expect(menu.id).not.toBe("");
    expect(toggle.getAttribute("aria-controls")).toBe(menu.id);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
});

test("the toggle's aria-expanded follows the checkbox", async () => {
    const { container, toggle } = await renderNavbar();
    unbind = initNavbars(container);

    toggle.click();

    await expect.poll(() => toggle.getAttribute("aria-expanded")).toBe("true");

    toggle.click();

    await expect.poll(() => toggle.getAttribute("aria-expanded")).toBe("false");
});

test("unbinding removes the attributes and the generated id", async () => {
    const { container, toggle, menu } = await renderNavbar();
    unbind = initNavbars(container);

    unbind();

    expect(toggle.hasAttribute("aria-controls")).toBe(false);
    expect(toggle.hasAttribute("aria-expanded")).toBe(false);
    expect(menu.hasAttribute("id")).toBe(false);
});
