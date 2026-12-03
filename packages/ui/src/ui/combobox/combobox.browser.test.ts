import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import { initComboboxes } from "./combobox.behaviour.ts";
import Combobox from "./combobox.svelte";
import type { ComboboxOption } from "./combobox.ts";

// Longer than the behaviour's REFOCUS_MS.
const AFTER_PICK_MS = 400;

const icon = (name: string, label: string): ComboboxOption => ({
    value: name,
    label,
    icon: `lucide:${name}`,
});

const ICONS = [
    icon("heart", "Heart"),
    icon("bookmark", "Bookmark"),
    icon("file", "File"),
    icon("play", "Play"),
    icon("maximize", "Maximize"),
    icon("minimize", "Minimize"),
];

// More than the list shows at once, so the last one starts out of view.
const FONTS: ComboboxOption[] = [
    { value: "sans", label: "Sans" },
    { value: "serif", label: "Serif" },
    { value: "mono", label: "Mono" },
    { value: "rounded", label: "Rounded" },
    { value: "slab", label: "Slab" },
    { value: "script", label: "Script" },
    { value: "display", label: "Display" },
];

const COMPONENTS: ComboboxOption[] = [
    { value: "button", label: "Button", group: "Actions", meta: "12" },
    { value: "toggle", label: "Toggle", group: "Actions", meta: "4" },
    { value: "combobox", label: "Combobox", group: "Forms", meta: "6" },
    { value: "slider", label: "Slider", group: "Forms", meta: "3" },
    { value: "dialog", label: "Dialog", group: "Overlays", meta: "5" },
];

const query = (container: HTMLElement, selector: string): Element => {
    const element = container.querySelector(selector);
    if (!element) throw new Error(`No ${selector}`);

    return element;
};

// Not by role: a closed list is hidden, so the role query can't find it.
const listOf = (container: HTMLElement) =>
    page.elementLocator(query(container, "[role=listbox]"));

const texts = (elements: Element[]): (string | null)[] =>
    elements.map((element) => element.textContent?.trim() ?? null);

describeBoth(
    "combobox",
    {
        astro: "packages/ui/src/ui/combobox/combobox.astro",
        svelte: Combobox,
        init: initComboboxes,
    },
    (mount) => {
        const setup = (props: Record<string, unknown>) =>
            mount({
                props: { id: "test-combobox", name: "test-combobox", ...props },
            });

        const iconsCombobox = () =>
            setup({ label: "Icon", options: ICONS, value: "heart" });

        test("a combobox filters as you type", async () => {
            const { container } = await iconsCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const list = listOf(container);
            const options = page.getByRole("option");
            await expect.element(input).toHaveValue("heart");
            await expect.element(list).not.toBeVisible();

            await input.fill("ma");

            await expect
                .element(input)
                .toHaveAttribute("aria-expanded", "true");
            await expect
                .poll(() => texts(options.elements()))
                .toEqual(["Bookmark", "Maximize"]);
            await expect
                .element(options.first())
                .toHaveAttribute("data-active", "");

            await input.fill("zzz");

            await expect.element(list).not.toBeVisible();
            await expect
                .element(page.getByRole("status"))
                .toHaveTextContent("No matches");
        });

        test("a combobox picks with the arrows and Enter", async () => {
            const { container } = await iconsCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const list = listOf(container);
            const options = page.getByRole("option");
            await input.fill("ma");
            await userEvent.keyboard("{ArrowDown}");
            await expect
                .element(input)
                .toHaveAttribute(
                    "aria-activedescendant",
                    options.nth(1).element().id,
                );

            await userEvent.keyboard("{Enter}");

            await expect.element(input).toHaveValue("maximize");
            await expect.element(list).not.toBeVisible();
            await expect
                .element(
                    page.elementLocator(
                        query(container, ".combobox__icon svg"),
                    ),
                )
                .toHaveAttribute("data-icon", "lucide:maximize");

            await userEvent.keyboard("{ArrowDown}");

            await expect
                .element(options.filter({ hasText: "Maximize" }))
                .toHaveAttribute("aria-selected", "true");
        });

        test("a combobox closes on Escape, then puts the pick back", async () => {
            const { container } = await iconsCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const list = listOf(container);
            await input.fill("ma");
            await expect.element(list).toBeVisible();

            await userEvent.keyboard("{Escape}");

            await expect.element(list).not.toBeVisible();
            await expect.element(input).toHaveValue("ma");

            await userEvent.keyboard("{Escape}");

            await expect.element(input).toHaveValue("heart");
        });

        test("a combobox puts the pick back when the focus leaves", async () => {
            const { container } = await iconsCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const list = listOf(container);
            await input.fill("junk");

            await userEvent.tab();

            await expect.element(list).not.toBeVisible();
            await expect.element(input).toHaveValue("heart");
        });

        test("a combobox picks by click", async () => {
            const { container } = await iconsCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const list = listOf(container);
            await input.click();
            await userEvent.keyboard("{ArrowDown}");
            await expect.element(list).toBeVisible();

            await page.getByRole("option", { name: "Play" }).click();

            await expect.element(input).toHaveValue("play");
            await expect.element(list).not.toBeVisible();
        });

        test("a combobox reopens on the pick, scrolled into view", async () => {
            const { container } = await setup({
                label: "Font",
                options: FONTS,
                value: "serif",
            });
            const input = page.getByRole("combobox", { name: "Font" });
            const list = listOf(container);
            await input.click();
            await userEvent.keyboard("{ArrowDown}");
            await page.getByRole("option", { name: "Display" }).click();
            await expect.element(list).not.toBeVisible();

            await userEvent.keyboard("{ArrowDown}");

            const display = page.getByRole("option", { name: "Display" });
            await expect
                .element(input)
                .toHaveAttribute("aria-activedescendant", display.element().id);
            await expect
                .poll(() => {
                    const option = display.element().getBoundingClientRect();
                    const box = list.element().getBoundingClientRect();

                    return option.top >= box.top && option.bottom <= box.bottom;
                })
                .toBe(true);
        });

        test("a combobox makes a hovered option the active one", async () => {
            const { container } = await iconsCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const options = page.getByRole("option");
            await input.click();
            await userEvent.keyboard("{ArrowDown}");

            await options.nth(2).hover();

            await expect
                .element(options.nth(2))
                .toHaveAttribute("data-active", "");
            expect(container.querySelectorAll("[data-active]")).toHaveLength(1);
            await expect
                .element(input)
                .toHaveAttribute(
                    "aria-activedescendant",
                    options.nth(2).element().id,
                );
        });

        test("a combobox chevron toggles the list", async () => {
            const { container } = await iconsCombobox();
            const list = listOf(container);
            const chevron = page.elementLocator(
                query(container, ".combobox__chevron"),
            );

            await chevron.click();

            await expect.element(list).toBeVisible();

            await chevron.click();

            await expect.element(list).not.toBeVisible();
        });

        const groupedCombobox = async () => {
            const { container } = await setup({
                label: "Component",
                options: COMPONENTS,
                placeholder: "Jump to component…",
            });
            const headings = () =>
                texts(
                    [
                        ...container.querySelectorAll(".combobox__group-label"),
                    ].filter((heading) => heading.getClientRects().length > 0),
                );

            return {
                input: page.getByRole("combobox", { name: "Component" }),
                list: listOf(container),
                headings,
            };
        };

        test("a grouped combobox opens on click with every group under its heading", async () => {
            const { input, list, headings } = await groupedCombobox();
            await expect.element(list).not.toBeVisible();

            await input.click();

            await expect.element(list).toBeVisible();
            await expect
                .poll(headings)
                .toEqual(["Actions", "Forms", "Overlays"]);
            const forms = list
                .getByRole("group", { name: "Forms" })
                .getByRole("option");
            expect(
                texts(forms.elements()).map((text) =>
                    text?.replace(/\s+/g, ""),
                ),
            ).toEqual(["Combobox6", "Slider3"]);
        });

        test("a grouped combobox opens on focus, but not again after a pick", async () => {
            const { input, list } = await groupedCombobox();
            input.element().focus();
            await expect.element(list).toBeVisible();

            await page.getByRole("option", { name: /^Dialog/ }).click();
            await expect.element(list).not.toBeVisible();

            input.element().blur();
            input.element().focus();

            await expect.element(list).not.toBeVisible();
        });

        test("a grouped combobox opens on a fresh focus once the pick is over", async () => {
            const { input, list } = await groupedCombobox();
            input.element().focus();
            await page.getByRole("option", { name: /^Dialog/ }).click();
            await expect.element(list).not.toBeVisible();

            input.element().blur();
            await new Promise((resolve) => setTimeout(resolve, AFTER_PICK_MS));
            input.element().focus();

            await expect.element(list).toBeVisible();
        });

        test("a grouped combobox hides the heading of a group with no match", async () => {
            const { input, headings } = await groupedCombobox();

            await input.fill("o");

            await expect
                .poll(headings)
                .toEqual(["Actions", "Forms", "Overlays"]);

            await input.fill("slid");

            await expect.poll(headings).toEqual(["Forms"]);
        });

        test("a grouped combobox skips a heading on ArrowDown", async () => {
            const { input } = await groupedCombobox();
            await input.click();
            await userEvent.keyboard("{ArrowDown}");
            await expect
                .poll(() =>
                    input.element().getAttribute("aria-activedescendant"),
                )
                .toMatch(/-option-0$/);

            await userEvent.keyboard("{ArrowDown}{ArrowDown}");

            await expect
                .element(page.getByRole("option", { name: /^Combobox/ }))
                .toHaveAttribute("data-active", "");
            await expect
                .poll(() =>
                    input.element().getAttribute("aria-activedescendant"),
                )
                .toMatch(/-option-2$/);
        });

        const shortcutCombobox = () =>
            setup({
                label: "Icon",
                options: ICONS,
                placeholder: "Jump to icon…",
                shortcut: "k",
            });

        test("a combobox opens on Ctrl+K from anywhere in the page", async () => {
            const { container } = await shortcutCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const hint = page.elementLocator(
                query(container, ".combobox__hint"),
            );
            await expect
                .element(input)
                .toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K");
            await expect.element(hint).toHaveTextContent("Ctrl K");

            await userEvent.keyboard("{Control>}k{/Control}");

            await expect.element(input).toHaveFocus();
            await expect.element(listOf(container)).toBeVisible();
            await expect.element(hint).not.toBeVisible();
        });

        test("a combobox lists every option on Ctrl+K, whatever it showed", async () => {
            const { container } = await shortcutCombobox();
            const input = page.getByRole("combobox", { name: "Icon" });
            const all = container.querySelectorAll("[role=option]").length;

            await userEvent.keyboard("{Control>}k{/Control}");

            await expect.element(input).toHaveFocus();
            expect(
                container.querySelectorAll("[role=option]:not([hidden])"),
            ).toHaveLength(all);
        });
    },
);
