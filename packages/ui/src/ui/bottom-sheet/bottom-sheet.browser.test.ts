import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { initTabLists } from "../tabs/tabs.behaviour.ts";
import { initBottomSheets } from "./bottom-sheet.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void)[] = [];

afterEach(() => {
    for (const stop of unbind) stop();
    unbind = [];
    rendered?.cleanup();
});

// The gallery story's box: `contain: layout` makes it the sheet's container.
const BOX =
    "position: relative; contain: layout; overflow: hidden; height: 30rem; --bottom-sheet-viewport: 100%;";

const TABS = [
    { value: "props", label: "Props" },
    { value: "look", label: "Look" },
    { value: "code", label: "Code" },
];

const LONG = Array.from(
    { length: 12 },
    (_, index) =>
        `<p>Paragraph ${index + 1}. ${"Some body text. ".repeat(12)}</p>`,
).join("");

const renderBody = (slot: string, panels = "") =>
    commands.renderAstro(
        "packages/ui/src/ui/bottom-sheet/bottom-sheet-body.astro",
        {
            slots: { default: slot + panels },
        },
    );

type Content = { header: string; body: string; tabs?: boolean };

const mount = async (
    snap: "peek" | "half",
    { header, body, tabs }: Content,
) => {
    rendered = await renderAstro(
        "packages/ui/src/ui/bottom-sheet/bottom-sheet.astro",
        { props: { snap }, slots: { default: header + body } },
    );
    rendered.container.setAttribute("style", BOX);
    unbind.push(initBottomSheets(rendered.container));
    if (tabs) unbind.push(initTabLists(rendered.container));

    return rendered.container.querySelector(".bottom-sheet") as HTMLElement;
};

const render = async (
    snap: "peek" | "half" = "peek",
    slot = "<p>The body.</p>",
) =>
    mount(snap, {
        header: "<strong>Inspector</strong>",
        body: await renderBody(slot),
    });

const renderTabs = async () => {
    const panels = await Promise.all(
        TABS.map((tab, index) =>
            commands.renderAstro("packages/ui/src/ui/tabs/tab-panel.astro", {
                props: {
                    tabs: "bottom-sheet-tabs",
                    value: tab.value,
                    selected: index === 0,
                },
                slots: { default: `<p>The ${tab.label} panel.</p>` },
            }),
        ),
    );
    const list = await commands.renderAstro(
        "packages/ui/src/ui/tabs/tab-list.astro",
        { props: { id: "bottom-sheet-tabs", label: "Inspector", items: TABS } },
    );

    return mount("half", {
        header: list,
        body: await renderBody("", panels.join("")),
        tabs: true,
    });
};

test("a slow drag of the handle lands on the nearest snap", async () => {
    const sheet = await render();
    const root = page.elementLocator(sheet);

    await commands.drag(".bottom-sheet__handle", 150);
    await expect.element(root).toHaveAttribute("data-snap", "half");

    await commands.drag(".bottom-sheet__handle", 600);
    await expect.element(root).toHaveAttribute("data-snap", "full");

    await commands.drag(".bottom-sheet__handle", -400);
    await expect.element(root).toHaveAttribute("data-snap", "peek");
});

test("the handle's keys step, jump and toggle, and aria-expanded follows", async () => {
    const root = page.elementLocator(await render());
    const handle = page.getByRole("button", { name: "Resize sheet" });
    await expect.element(handle).toHaveAttribute("aria-expanded", "false");

    (handle.element() as HTMLElement).focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(root).toHaveAttribute("data-snap", "half");
    await expect.element(handle).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{End}");
    await expect.element(root).toHaveAttribute("data-snap", "full");

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(root).toHaveAttribute("data-snap", "half");

    await userEvent.keyboard("{Home}");
    await expect.element(root).toHaveAttribute("data-snap", "peek");
    await expect.element(handle).toHaveAttribute("aria-expanded", "false");

    await userEvent.keyboard("{ArrowUp}{ArrowUp}{Home}{Enter}");
    await expect.element(root).toHaveAttribute("data-snap", "full");
    await userEvent.keyboard(" ");
    await expect.element(root).toHaveAttribute("data-snap", "peek");
});

test("the body shows while a drag opens the sheet from peek", async () => {
    const root = page.elementLocator(await render());
    const body = page.elementLocator(
        rendered?.container.querySelector(".bottom-sheet__body") as HTMLElement,
    );

    await commands.drag(".bottom-sheet__handle", 60, { hold: true });

    await expect.element(body).toBeVisible();
    await expect.element(root).toHaveAttribute("data-snap", "peek");

    // Lets go of the button the drag command holds.
    await userEvent.click(page.getByRole("button", { name: "Resize sheet" }));
});

test("a short flick goes one snap, where a slow release of it wouldn't", async () => {
    const root = page.elementLocator(await render());

    await commands.drag(".bottom-sheet__handle", 60);
    await expect.element(root).toHaveAttribute("data-snap", "peek");

    await commands.drag(".bottom-sheet__handle", 60, { flick: true });
    await expect.element(root).toHaveAttribute("data-snap", "half");
});

test("a tap on a header tab selects it and leaves the sheet", async () => {
    const root = page.elementLocator(await renderTabs());
    const look = page.getByRole("tab", { name: "Look" });

    await userEvent.click(look);

    await expect.element(look).toHaveAttribute("aria-selected", "true");
    await expect.element(root).toHaveAttribute("data-snap", "half");
});

test("a drag from a header tab moves the sheet and doesn't pick the tab", async () => {
    const root = page.elementLocator(await renderTabs());
    const code = page.getByRole("tab", { name: "Code" });

    await commands.drag("#bottom-sheet-tabs-tab-code", -200);

    await expect.element(root).toHaveAttribute("data-snap", "peek");
    await expect.element(code).toHaveAttribute("aria-selected", "false");
    await expect
        .element(page.getByRole("tab", { name: "Props" }))
        .toHaveAttribute("aria-selected", "true");
});

test("the last line of a long body is reachable at half", async () => {
    const sheet = await render("half", LONG);
    const body = sheet.querySelector(".bottom-sheet__body") as HTMLElement;
    const last = body.querySelector("p:last-of-type") as HTMLElement;

    body.scrollTo(0, body.scrollHeight);

    await expect
        .poll(() => last.getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(body.getBoundingClientRect().bottom + 1);
    expect(last.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        body.getBoundingClientRect().top,
    );
});

test("the body is out of the tab order at peek", async () => {
    const sheet = await render();

    await expect
        .element(
            page.elementLocator(
                sheet.querySelector(".bottom-sheet__body") as HTMLElement,
            ),
        )
        .not.toBeVisible();
});

test("fires bottomsheetchange with the new snap", async () => {
    const sheet = await render();
    const seen: string[] = [];
    sheet.addEventListener("bottomsheetchange", (event) =>
        seen.push((event as CustomEvent<{ snap: string }>).detail.snap),
    );

    await userEvent.click(page.getByRole("button", { name: "Resize sheet" }));
    await userEvent.keyboard("{End}");

    expect(seen).toEqual(["half", "full"]);
});
