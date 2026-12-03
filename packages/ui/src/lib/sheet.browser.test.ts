import { afterEach, beforeEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../tests/browser/render.ts";
import { initSheets } from "./sheet.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

beforeEach(async () => {
    await page.viewport(390, 844);
});

afterEach(() => {
    unbind?.();
    rendered?.cleanup();
});

const DIALOG = "#story-dialog-modal";

const bottomOf = (element: HTMLElement) =>
    Math.round(element.getBoundingClientRect().bottom);

// A sheet slides in from below the viewport; a press must wait for it.
const settled = (element: HTMLElement) =>
    expect.poll(() => bottomOf(element)).toBeLessThanOrEqual(innerHeight);

const openModal = async () => {
    rendered = await renderAstro("packages/ui/src/ui/dialog/dialog.astro", {
        props: {
            id: "story-dialog-modal",
            title: "Remove Earth?",
            size: "sm",
            trigger: "Open confirm (sm)",
        },
        slots: {
            default:
                "<p>This also removes its 2 moons. You can't undo this.</p>",
        },
    });
    unbind = initSheets(rendered.container);
    const dialog = rendered.container.querySelector(
        DIALOG,
    ) as HTMLDialogElement;

    await userEvent.click(
        page.getByRole("button", { name: "Open confirm (sm)" }),
    );
    await expect.element(page.elementLocator(dialog)).toBeVisible();
    await settled(dialog);

    return dialog;
};

test("a short drag on the grip springs back, and the dialog stays open", async () => {
    const dialog = await openModal();
    const root = page.elementLocator(dialog);

    await commands.drag(`${DIALOG} .sheet__grip`, -60);

    await expect.element(root).toHaveAttribute("open");
    await expect.element(root).not.toHaveAttribute("data-dragging");
    await expect.poll(() => bottomOf(dialog)).toBe(844);
});

test("a drag past half the height closes it", async () => {
    const dialog = await openModal();
    const root = page.elementLocator(dialog);

    await commands.drag(
        `${DIALOG} .dialog__header`,
        -(dialog.getBoundingClientRect().height * 0.6),
    );

    await expect.element(root).not.toHaveAttribute("open");
    await expect.element(root).not.toBeVisible();
});

test("a fast, short flick down closes it", async () => {
    const dialog = await openModal();

    await commands.drag(`${DIALOG} .sheet__grip`, -60, { flick: true });

    await expect
        .element(page.elementLocator(dialog))
        .not.toHaveAttribute("open");
});

test("a tap on the close button still closes it", async () => {
    const dialog = await openModal();

    await userEvent.click(page.getByRole("button", { name: "Close" }));

    await expect
        .element(page.elementLocator(dialog))
        .not.toHaveAttribute("open");
});

test("a drag on a corner window's grip closes its popover", async () => {
    rendered = await renderAstro(
        "packages/ui/src/desktop/corner-window/corner-window.astro",
        {
            props: {
                id: "story-corner-window-content",
                label: "Help",
                icon: "lucide:circle-help",
                variant: "outline",
                tone: "neutral",
                inline: true,
            },
            slots: {
                default:
                    "<p>Any content goes here: a note, some links or a short form.</p>",
            },
        },
    );
    unbind = initSheets(rendered.container);
    const popover = rendered.container.querySelector(
        "#story-corner-window-content",
    ) as HTMLElement;
    const panel = page.elementLocator(popover);

    await userEvent.click(page.getByRole("button", { name: "Help" }));
    await expect.element(panel).toBeVisible();
    await settled(popover);

    await commands.drag("#story-corner-window-content .sheet__grip", -80, {
        flick: true,
    });

    await expect.element(panel).not.toBeVisible();
});

test("on a phone on its side, it is at most 640px wide and centred", async () => {
    await page.viewport(844, 390);
    const dialog = await openModal();

    const box = dialog.getBoundingClientRect();

    expect(box.width).toBeLessThanOrEqual(640);
    expect(box.x + box.width / 2).toBeCloseTo(422, 0);
});
