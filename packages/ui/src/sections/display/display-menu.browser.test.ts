import { afterEach, expect, test, vi } from "vitest";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { THEMES } from "../../styles/themes/index.ts";
import {
    currentTheme,
    initDisplayMenus,
    setTheme,
} from "./display-menu.behaviour.ts";
import { PAINTED, STORAGE_KEY } from "./display-menu.ts";

const [, OCEAN, GRUVBOX] = THEMES.map(({ value }) => value) as [
    string,
    string,
    string,
];

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    rendered = undefined;
    localStorage.clear();
    for (const name of PAINTED) {
        document.documentElement.removeAttribute(`data-${name}`);
    }
    vi.restoreAllMocks();
});

const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");

const press = (code: string) =>
    document.dispatchEvent(
        new KeyboardEvent("keydown", {
            code,
            altKey: true,
            shiftKey: true,
            bubbles: true,
        }),
    );

const renderMenu = async (persist?: boolean) => {
    rendered = await renderAstro(
        "packages/ui/src/sections/display/display-menu.astro",
        {
            props: {
                id: "test-display",
                persist,
                effects: [{ name: "scanlines", label: "Scanlines", key: "s" }],
            },
        },
    );
    const { container } = rendered;
    const theme = (value: string) =>
        container.querySelector(
            `[data-theme-select] input[value="${value}"]`,
        ) as HTMLInputElement;
    const effect = container.querySelector(
        'input[name="scanlines"]',
    ) as HTMLInputElement;

    return { container, theme, effect };
};

test("saved choices are shown on the controls", async () => {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ theme: OCEAN, scanlines: true }),
    );
    const { container, theme, effect } = await renderMenu();

    unbind = initDisplayMenus(container);

    expect(theme(OCEAN).checked).toBe(true);
    expect(effect.checked).toBe(true);
});

test("a theme painted on the page is picked and its attribute removed", async () => {
    document.documentElement.dataset.theme = GRUVBOX;
    const { container, theme } = await renderMenu();

    unbind = initDisplayMenus(container);

    expect(theme(GRUVBOX).checked).toBe(true);
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
});

test("changing a control saves the choice", async () => {
    const { container, theme, effect } = await renderMenu();
    unbind = initDisplayMenus(container);

    theme(OCEAN).click();
    effect.click();

    expect(saved()).toEqual({ theme: OCEAN, scanlines: true });

    effect.click();

    expect(saved().scanlines).toBe(false);
});

test("nothing is saved with persist off", async () => {
    const { container, theme, effect } = await renderMenu(false);
    unbind = initDisplayMenus(container);

    theme(OCEAN).click();
    effect.click();

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
});

test("Alt+Shift+T moves the theme picker to the next theme", async () => {
    const { container, theme } = await renderMenu();
    unbind = initDisplayMenus(container);
    expect(theme("default").checked).toBe(true);

    press("KeyT");

    expect(theme(OCEAN).checked).toBe(true);
    expect(saved().theme).toBe(OCEAN);
});

test("Alt+Shift+S flips the effect switch", async () => {
    const { container, effect } = await renderMenu();
    unbind = initDisplayMenus(container);

    press("KeyS");

    expect(effect.checked).toBe(true);

    press("KeyS");

    expect(effect.checked).toBe(false);
});

test("shortcut inputs carry aria-keyshortcuts", async () => {
    const { container, theme, effect } = await renderMenu();

    unbind = initDisplayMenus(container);

    expect(theme(OCEAN).getAttribute("aria-keyshortcuts")).toBe("Alt+Shift+T");
    expect(effect.getAttribute("aria-keyshortcuts")).toBe("Alt+Shift+S");
});

test("unbinding removes aria-keyshortcuts and stops the shortcuts", async () => {
    const { container, theme, effect } = await renderMenu();
    unbind = initDisplayMenus(container);

    unbind();
    unbind = undefined;
    press("KeyS");

    expect(effect.checked).toBe(false);
    expect(theme(OCEAN).hasAttribute("aria-keyshortcuts")).toBe(false);
    expect(effect.hasAttribute("aria-keyshortcuts")).toBe(false);
});

test("setTheme picks the theme in the menu and saves it", async () => {
    const { container, theme } = await renderMenu();
    unbind = initDisplayMenus(container);

    const result = setTheme(OCEAN);

    expect(result?.value).toBe(OCEAN);
    expect(theme(OCEAN).checked).toBe(true);
    expect(saved().theme).toBe(OCEAN);
});

test("setTheme without a menu sets the theme on the page and saves it", () => {
    setTheme(OCEAN);

    expect(document.documentElement.dataset.theme).toBe(OCEAN);
    expect(saved().theme).toBe(OCEAN);

    setTheme("default");

    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(saved().theme).toBe("default");
});

test("setTheme ignores an unknown theme", () => {
    expect(setTheme("no-such-theme")).toBeUndefined();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
});

test("currentTheme reads the picker, then the page, then the default", async () => {
    expect(currentTheme()).toBe("default");

    document.documentElement.dataset.theme = GRUVBOX;

    expect(currentTheme()).toBe(GRUVBOX);

    const { container, theme } = await renderMenu();
    unbind = initDisplayMenus(container);
    theme(OCEAN).click();

    expect(currentTheme()).toBe(OCEAN);
});

test("a page restored from the back-forward cache restores the controls", async () => {
    const { container, theme } = await renderMenu();
    unbind = initDisplayMenus(container);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: GRUVBOX }));

    window.dispatchEvent(new PageTransitionEvent("pageshow"));

    expect(theme("default").checked).toBe(true);

    window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: true }),
    );

    expect(theme(GRUVBOX).checked).toBe(true);
});
