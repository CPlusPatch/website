import { afterEach, expect, test } from "vitest";
import { commands } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initSidebarNavs } from "./sidebar-nav.behaviour.ts";

const DIR = "packages/ui/src/sections/sidebar";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    rendered = undefined;
    scrollTo(0, 0);
});

type Spec = { id: string; height: string; current?: boolean };

/** A fixed nav with one link per section, followed by the sections. */
const renderNav = async (sections: Spec[], navStyle = "") => {
    const links = await Promise.all(
        sections.map(({ id, current }) =>
            commands.renderAstro(`${DIR}/sidebar-link.astro`, {
                props: { href: `#${id}`, section: id, current },
                slots: { default: id },
            }),
        ),
    );
    const group = await commands.renderAstro(`${DIR}/sidebar-group.astro`, {
        props: { title: "Sections" },
        slots: { default: links.join("") },
    });
    rendered = await renderAstro(`${DIR}/sidebar-nav.astro`, {
        props: {
            label: "On this page",
            style: `position:fixed;top:0;left:0;width:200px;${navStyle}`,
        },
        slots: { default: group },
    });
    const { container } = rendered;
    for (const { id, height } of sections) {
        const section = document.createElement("section");
        section.id = id;
        section.style.height = height;
        container.append(section);
    }
    const link = (id: string) =>
        container.querySelector(`a[data-section="${id}"]`) as HTMLElement;
    const nav = container.querySelector(".sidebar-nav") as HTMLElement;
    const sectionTop = (id: string) =>
        (document.getElementById(id) as HTMLElement).getBoundingClientRect()
            .top + scrollY;

    return { container, nav, link, sectionTop };
};

const tall = (id: string): Spec => ({ id, height: "100vh" });

test("the link of the section being read is the current location", async () => {
    const { container, link, sectionTop } = await renderNav([
        tall("spy-a"),
        tall("spy-b"),
        tall("spy-c"),
    ]);
    unbind = initSidebarNavs(container);
    expect(link("spy-a").getAttribute("aria-current")).toBe("location");

    scrollTo(0, sectionTop("spy-b") + 1);

    await expect
        .poll(() => link("spy-b").getAttribute("aria-current"))
        .toBe("location");
    expect(link("spy-a").hasAttribute("aria-current")).toBe(false);
});

test("the last link is current at the bottom of the page", async () => {
    const { container, link } = await renderNav([
        tall("end-a"),
        tall("end-b"),
        { id: "end-c", height: "40px" },
    ]);
    unbind = initSidebarNavs(container);

    scrollTo(0, document.documentElement.scrollHeight);

    await expect
        .poll(() => link("end-c").getAttribute("aria-current"))
        .toBe("location");
    expect(link("end-b").hasAttribute("aria-current")).toBe(false);
});

test("a link for the current page keeps aria-current page", async () => {
    const { container, link } = await renderNav([
        { id: "page-a", height: "100vh", current: true },
        tall("page-b"),
    ]);

    unbind = initSidebarNavs(container);

    expect(link("page-a").getAttribute("aria-current")).toBe("page");
});

test("the nav scrolls to show a current link that is out of view", async () => {
    const sections: Spec[] = Array.from({ length: 20 }, (_, i) => ({
        id: `rev-${i}`,
        height: i === 19 ? "200vh" : "100vh",
    }));
    const { container, nav, link, sectionTop } = await renderNav(
        sections,
        "height:80px;overflow-y:auto;",
    );
    unbind = initSidebarNavs(container);
    const before = nav.scrollTop;

    scrollTo(0, sectionTop("rev-15") + 1);

    await expect
        .poll(() => link("rev-15").getAttribute("aria-current"))
        .toBe("location");
    await expect.poll(() => nav.scrollTop).toBeGreaterThan(before);
});

test("unbinding clears the current location", async () => {
    const { container, link } = await renderNav([tall("off-a"), tall("off-b")]);
    unbind = initSidebarNavs(container);
    expect(link("off-a").getAttribute("aria-current")).toBe("location");

    unbind();

    expect(link("off-a").hasAttribute("aria-current")).toBe(false);
});
