import { THEMES } from "../../packages/ui/src/styles/themes/index.ts";
import { expect, test } from "./fixtures.ts";

/** What components do once their scripts run, through a reader's controls. */
const open = (page: import("@playwright/test").Page, id: string) =>
    page.goto(`/gallery/story/${id}/`);

test("dropdown opens, and closes on Escape", async ({ page }) => {
    await open(page, "dropdown/default");
    const panel = page.locator(".dropdown__panel");
    await page.getByRole("button", { name: "Options" }).click();
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
});

test("an exclusive accordion keeps one item open", async ({ page }) => {
    await open(page, "accordion/exclusive");
    const items = page.locator("#main details");
    await expect(items.nth(0)).toHaveAttribute("open");
    await items.nth(1).locator("summary").click();
    await expect(items.nth(1)).toHaveAttribute("open");
    await expect(items.nth(0)).not.toHaveAttribute("open");
});

test("a segmented control moves with the arrow keys", async ({ page }) => {
    await open(page, "segmented-control/text");
    await page.locator("label", { hasText: "List" }).click();
    await expect(page.getByRole("radio", { name: "List" })).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Grid" })).toBeChecked();
});

test("a toggle switches", async ({ page }) => {
    await open(page, "toggle/default");
    const toggle = page.getByRole("switch", { name: "Example" });
    await expect(toggle).not.toBeChecked();
    await toggle.click({ force: true });
    await expect(toggle).toBeChecked();
});

test("a preview frame pages to snap widths and steps by a rem", async ({
    page,
}) => {
    await open(page, "preview-frame/default");
    const range = page.getByRole("slider", { name: "Preview width" });
    const content = page.locator(".preview-frame__content");

    await range.focus();
    await page.keyboard.press("PageDown");
    await expect(range).toHaveAttribute("aria-valuetext", "48 rem, Tablet");
    await expect(content).toHaveCSS("width", "768px");

    await page.keyboard.press("ArrowLeft");
    await expect(content).toHaveCSS("width", "752px");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(content).toHaveCSS("width", "784px");
});

test("a preview frame's edge drags, and snaps to a width", async ({ page }) => {
    await open(page, "preview-frame/default");
    const range = page.getByRole("slider", { name: "Preview width" });
    const content = page.locator(".preview-frame__content");
    const edge = page.locator(".preview-frame__edge");

    const frame = await content.boundingBox();
    const grip = await edge.boundingBox();
    if (!frame || !grip) throw new Error("The frame isn't on the page");

    const grabbed = grip.x + grip.width / 2 - (frame.x + frame.width);
    await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(
        frame.x + 32.3 * 16 + grabbed,
        grip.y + grip.height / 2,
        {
            steps: 5,
        },
    );
    await page.mouse.up();

    await expect(range).toHaveAttribute("aria-valuetext", "32 rem, Phone");
    await expect(content).toHaveCSS("width", "512px");
});

test("a carousel moves by button and by key", async ({ page }) => {
    await open(page, "carousel/default");
    const index = page.locator("[data-carousel-index]");
    const prev = page.locator("[data-carousel-prev]");
    await expect(index).toHaveText("01");
    await expect(prev).toHaveAttribute("aria-disabled", "true");
    await page.locator("[data-carousel-next]").click();
    await expect(index).toHaveText("02");
    await expect(prev).toHaveAttribute("aria-disabled", "false");
    await page.locator("[data-carousel-track]").focus();
    await page.keyboard.press("End");
    await expect(index).toHaveText("04");
    await expect(page.locator("[data-carousel-next]")).toHaveAttribute(
        "aria-disabled",
        "true",
    );
});

test.describe("an autoplaying carousel", () => {
    test("starts paused with reduced motion", async ({ page }) => {
        await open(page, "carousel/autoplay");
        await expect(
            page.getByRole("button", { name: "Pause slideshow" }),
        ).toHaveAttribute("aria-pressed", "true");
    });

    test("turns, and stops when paused", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await open(page, "carousel/autoplay");
        const index = page.locator("[data-carousel-index]");
        await expect(index).toHaveText("02", { timeout: 6000 });
        await page.getByRole("button", { name: "Pause slideshow" }).focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(5000);
        await expect(index).toHaveText("02");
    });
});

test("the terminal runs a command and remembers it", async ({ page }) => {
    await open(page, "terminal/interactive");
    const input = page.getByRole("textbox", { name: "Terminal command" });
    await input.fill("help");
    await input.press("Enter");
    const row = page.locator(".terminal__pair").last();
    await expect(row.locator(".terminal__command")).toHaveText("help");
    await expect(row.locator(".terminal__output")).not.toBeEmpty();
    await expect(input).toHaveValue("");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("help");
});

test("a dialogue answers a reply", async ({ page }) => {
    await open(page, "interactive-message/default");
    const log = page.getByRole("log");
    const before = await log.locator("p").count();
    await page.getByRole("button", { name: "Sure, I'll come over" }).click();
    await expect(log).toContainText("Sure, I'll come over");
    await expect
        .poll(() => log.locator("p").count(), { timeout: 10_000 })
        .toBeGreaterThan(before + 1);
});

test("code copies to the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "code/shell");
    const button = page.getByRole("button", { name: "Copy code" });
    await button.click();
    await expect(button).toHaveAttribute("data-copied");
    const text = await page.locator("#main pre code").textContent();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        text,
    );
});

test.describe("the index's filter", () => {
    test("narrows the tiles by every word, and Escape clears it", async ({
        page,
    }) => {
        await page.goto("/gallery/");
        const cards = page.locator("[data-search]:visible");
        const all = await cards.count();
        const input = page.getByRole("searchbox", {
            name: "Filter components",
        });
        await page.keyboard.press("/");
        await expect(input).toBeFocused();

        await input.fill("carousel autoplay");
        await expect(cards).toHaveCount(1);
        await expect(cards).toContainText("Carousel");
        await expect(page.locator(".gallery-category:visible")).toHaveCount(1);
        await expect(page.getByRole("status")).toHaveText(
            `1 of ${all} components`,
        );

        await input.fill("nothing-is-called-this");
        await expect(cards).toHaveCount(0);
        await expect(page.locator(".gallery-index__empty")).toBeVisible();

        await input.press("Escape");
        await expect(input).toHaveValue("");
        await expect(cards).toHaveCount(all);
        await expect(page.locator(".gallery-index__empty")).toBeHidden();
    });

    test("counts the matches in each category and dims the empty ones", async ({
        page,
    }) => {
        await page.goto("/gallery/");
        const rail = page.getByRole("navigation", { name: "Categories" });
        const forms = rail.locator('[data-category="forms"]');
        const toys = rail.locator('[data-category="toys"]');
        const total = Number(await forms.locator("[data-n]").textContent());
        const input = page.getByRole("searchbox", {
            name: "Filter components",
        });

        await input.fill("carousel");
        await expect(toys).toHaveAttribute("data-empty", "");
        await expect(toys.locator("[data-n]")).toHaveText("0");
        await expect(toys).toBeVisible();

        await input.press("Escape");
        await expect(toys).not.toHaveAttribute("data-empty");
        await expect(forms.locator("[data-n]")).toHaveText(String(total));
    });

    test("lets a / be typed into it", async ({ page }) => {
        await page.goto("/gallery/");
        const input = page.getByRole("searchbox", {
            name: "Filter components",
        });
        await input.focus();
        await page.keyboard.type("a/b");
        await expect(input).toHaveValue("a/b");
    });
});

test("a category link in the rail marks its category and scrolls to it", async ({
    page,
}) => {
    await page.goto("/gallery/");
    const rail = page.getByRole("navigation", { name: "Categories" });
    const link = rail.locator('[data-category="media"]');
    await expect(rail.locator('[aria-current="true"]')).toHaveCount(1);

    await link.click();
    await expect(link).toHaveAttribute("aria-current", "true");
    await expect(rail.locator('[aria-current="true"]')).toHaveCount(1);
    await expect(page.locator("section#media")).toBeInViewport();
    const covered = await page.evaluate(() => {
        const bar = document.querySelector(".gallery-index__bar");
        const heading = document.querySelector("#media-title");
        return (
            (heading?.getBoundingClientRect().top ?? 0) <
            (bar?.getBoundingClientRect().bottom ?? 0)
        );
    });
    expect(covered).toBe(false);
});

test.describe("a component's bench", () => {
    const stage = (page: import("@playwright/test").Page) =>
        page.locator('iframe[name="stage"]');
    const framePath = (page: import("@playwright/test").Page) =>
        stage(page).evaluate(
            (frame: HTMLIFrameElement) =>
                frame.contentWindow?.location.pathname,
        );
    const list = (page: import("@playwright/test").Page) =>
        page.getByRole("navigation", { name: "Stories" });
    const item = (page: import("@playwright/test").Page, id: string) =>
        list(page)
            .getByRole("link")
            .and(page.locator(`[href$="/${id}/"]`));
    const filter = (page: import("@playwright/test").Page) =>
        list(page).getByRole("searchbox", { name: "Filter stories" });
    const gridLink = (page: import("@playwright/test").Page, title: string) =>
        list(page).getByRole("link", { name: `All ${title} stories` });

    test("puts the story in the hash on the stage", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect(stage(page)).toHaveAttribute("title", /button-size\/sm/);
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        await expect(item(page, "button-size/sm")).toHaveAttribute(
            "aria-current",
            "true",
        );
    });

    test("has one bar, with breadcrumbs and links to the next component", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect(page.locator("header")).toHaveCount(0);
        await expect(page.locator("#gallery-menu")).toHaveCount(0);
        await expect(
            page.getByRole("link", { name: "Component gallery" }),
        ).toHaveAttribute("href", "/gallery/");

        const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
        await expect(
            crumbs.getByRole("link", { name: "Primitives" }),
        ).toHaveAttribute("href", "/gallery/#primitives");
        await expect(
            page.getByRole("heading", { level: 1, name: "Buttons" }),
        ).toBeVisible();

        await expect(
            page.getByRole("group", { name: "Page colours" }),
        ).toBeVisible();

        await page.locator('a[rel="next"]').click();
        await expect(page).toHaveURL(/\/gallery\/[a-z-]+\/(#.*)?$/);
        await expect(page.locator("h1")).not.toHaveText("Buttons");
    });

    test("moves to another story, and Back returns", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect(item(page, "button-size/sm")).toHaveAttribute(
            "aria-current",
            "true",
        );

        await item(page, "button-size/lg").click();
        await expect(page).toHaveURL(/#button-size\/lg$/);
        await expect(item(page, "button-size/lg")).toHaveAttribute(
            "aria-current",
            "true",
        );
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/lg/");

        await page.goBack();
        await expect(page).toHaveURL(/#button-size\/sm$/);
        await expect(item(page, "button-size/sm")).toHaveAttribute(
            "aria-current",
            "true",
        );
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
    });

    test("Ctrl+K focuses Jump, and picking a component opens its page", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/");
        const jump = page.getByRole("combobox", { name: "Jump to component" });

        await page.locator("body").press("Control+k");
        await expect(jump).toBeFocused();
        await page.keyboard.type("badg");
        await page.keyboard.press("Enter");

        await expect(page).toHaveURL(/\/gallery\/badges\/$/);
    });

    test("Jump lists components by category with their story counts, and picking the current one closes it for good", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/");
        const jump = page.getByRole("combobox", { name: "Jump to component" });
        const list = page.getByRole("listbox", { name: "Jump to component" });

        await jump.click();
        await expect(list).toBeVisible();
        await expect(
            list.getByText("Primitives", { exact: true }),
        ).toBeVisible();
        await expect(
            list.getByRole("option", { name: /^Buttons\s*\d+$/ }),
        ).toBeVisible();

        await list.getByRole("option", { name: /^Buttons/ }).click();
        await expect(list).toBeHidden();
        await expect(jump).toBeFocused();
        await page.waitForTimeout(500);
        await expect(list).toBeHidden();
        await expect(page).toHaveURL(/\/gallery\/buttons\/$/);
    });

    test("the footer shows the pick and the values that aren't the story's own", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const footer = page.locator(".bench-footer");
        await expect(footer).toContainText("button-variant/default");
        await expect(footer.getByRole("listitem")).toHaveCount(0);

        await inspector(page)
            .getByRole("group", { name: "tone" })
            .getByTitle("success", { exact: true })
            .click();

        await expect(footer.getByRole("listitem")).toHaveText(["tone=success"]);
        await expect(
            footer.getByRole("button", { name: "Copy link" }),
        ).toBeVisible();
    });

    test("a section's grid link puts all its stories on the stage", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        const grid = gridLink(page, "Size and state");
        await expect(grid).toHaveAttribute(
            "title",
            "All Size and state stories",
        );
        await expect(grid).not.toHaveAttribute("aria-current", "true");

        await grid.click();
        await expect(page).toHaveURL(/#button-size$/);
        await expect(grid).toHaveAttribute("aria-current", "true");
        await expect(item(page, "button-size/sm")).not.toHaveAttribute(
            "aria-current",
            "true",
        );
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/");
    });

    test("filters the story list, and Escape brings it back", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        const rows = list(page).getByRole("link").and(page.locator("li > a"));
        const all = await rows.count();
        const sections = list(page).getByRole("heading", { level: 2 });
        const sectionCount = await sections.count();

        await filter(page).fill("anchor");
        await expect(item(page, "button-size/anchor")).toBeVisible();
        await expect(item(page, "button-size/sm")).toHaveCount(0);
        await expect(sections).toHaveCount(1);
        await expect(list(page).getByRole("status")).toBeEmpty();
        await expect(page).toHaveURL(/#button-size\/sm$/);

        await filter(page).fill("zzz");
        await expect(rows).toHaveCount(0);
        await expect(sections).toHaveCount(0);
        await expect(list(page).getByRole("status")).toHaveText(
            "No stories match.",
        );

        await filter(page).press("Escape");
        await expect(filter(page)).toHaveValue("");
        await expect(rows).toHaveCount(all);
        await expect(sections).toHaveCount(sectionCount);
        await expect(item(page, "button-size/sm")).toHaveAttribute(
            "aria-current",
            "true",
        );
    });

    test("/ focuses the story filter", async ({ page }) => {
        await page.goto("/gallery/buttons/");
        await expect(filter(page)).not.toBeFocused();

        await page.keyboard.press("/");
        await expect(filter(page)).toBeFocused();
        await expect(filter(page)).toHaveValue("");
    });

    const inspector = (page: import("@playwright/test").Page) =>
        page.getByRole("complementary", { name: "Inspector" });
    const toolbar = (page: import("@playwright/test").Page) =>
        page.locator(".bench-toolbar");
    const frameAttr = (
        page: import("@playwright/test").Page,
        name: "galleryStage" | "galleryOutline",
    ) =>
        stage(page).evaluate(
            (frame: HTMLIFrameElement, key: string) =>
                frame.contentDocument?.documentElement.dataset[key],
            name,
        );

    const frameSearch = (page: import("@playwright/test").Page) =>
        stage(page).evaluate(
            (frame: HTMLIFrameElement) => frame.contentWindow?.location.search,
        );
    const frameButtonClass = (page: import("@playwright/test").Page) =>
        stage(page).evaluate(
            (frame: HTMLIFrameElement) =>
                frame.contentDocument?.querySelector("main button")?.className,
        );

    test("sets a controlled story's props in the frame without reloading it, and Back returns", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const variant = inspector(page).getByRole("group", { name: "variant" });
        await expect(variant.getByLabel("solid")).toBeChecked();
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/play/button-variant/default/");
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("button--solid");

        await stage(page).evaluate((frame: HTMLIFrameElement) => {
            (frame.contentWindow as Window & { marker?: boolean }).marker =
                true;
        });

        await variant.getByTitle("outline", { exact: true }).click();
        await expect(page).toHaveURL(
            /#button-variant\/default\?variant=outline$/,
        );
        await expect.poll(() => frameSearch(page)).toBe("?variant=outline");
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("button--outline");
        expect(await framePath(page)).toBe(
            "/gallery/play/button-variant/default/",
        );
        expect(
            await stage(page).evaluate(
                (frame: HTMLIFrameElement) =>
                    (frame.contentWindow as Window & { marker?: boolean })
                        .marker,
            ),
        ).toBe(true);

        await page.goBack();
        await expect(page).toHaveURL(/#button-variant\/default$/);
        await expect(variant.getByLabel("solid")).toBeChecked();
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("button--solid");
        await expect.poll(() => frameSearch(page)).toBe("");
    });

    test("Back puts the icon combobox and the frame back", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        await expect.poll(() => frameButton(page)).toContain("heart");
        const icon = inspector(page).getByRole("combobox", { name: "icon" });
        await expect(icon).toHaveValue("lucide:heart");

        await icon.fill("bookm");
        await icon.press("ArrowDown");
        await icon.press("Enter");
        await expect(page).toHaveURL(/\?icon=lucide%3Abookmark$/);
        await expect(icon).toHaveValue("lucide:bookmark");
        await expect.poll(() => frameButton(page)).toContain("bookmark");

        await page.goBack();
        await expect(page).toHaveURL(/#button-variant\/default$/);
        await expect(icon).toHaveValue("lucide:heart");
        await expect.poll(() => frameButton(page)).toContain("heart");
    });

    test("Back puts the boolean switch and the frame back", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const button = page
            .frameLocator('iframe[name="stage"]')
            .locator("main button");
        const disabled = inspector(page).getByRole("switch", {
            name: "disabled",
        });
        await expect(button).toBeEnabled();

        await inspector(page)
            .locator("label.toggle")
            .filter({ has: page.getByRole("switch", { name: "disabled" }) })
            .click();
        await expect(disabled).toBeChecked();
        await expect(button).toBeDisabled();

        await page.goBack();
        await expect(page).toHaveURL(/#button-variant\/default$/);
        await expect(disabled).not.toBeChecked();
        await expect(button).toBeEnabled();
    });

    test("Back puts the slot text and the frame back", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const button = page
            .frameLocator('iframe[name="stage"]')
            .locator("main button");
        const input = inspector(page).getByRole("textbox", { name: "slot" });
        await expect(input).toHaveValue("Button");

        await input.fill("Save");
        await input.press("Enter");
        await expect(button).toHaveText("Save");

        await page.goBack();
        await expect(page).toHaveURL(/#button-variant\/default$/);
        await expect(input).toHaveValue("Button");
        await expect(button).toHaveText("Button");
    });

    test("loads a controlled story's values from the hash", async ({
        page,
    }) => {
        await page.goto(
            "/gallery/buttons/#button-variant/default?variant=ghost&tone=destructive",
        );
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/play/button-variant/default/");
        await expect
            .poll(() => frameSearch(page))
            .toBe("?variant=ghost&tone=destructive");
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("button--ghost");

        const controls = inspector(page);
        await expect(
            controls
                .getByRole("group", { name: "variant" })
                .getByLabel("ghost"),
        ).toBeChecked();
        await expect(
            controls
                .getByRole("group", { name: "tone" })
                .getByRole("radio", { name: "destructive" }),
        ).toBeChecked();
    });

    test("turns a boolean control on, in the frame and the hash", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const button = page
            .frameLocator('iframe[name="stage"]')
            .locator("main button");
        await expect(button).toBeEnabled();

        // The slider covers the input, so click what a reader sees.
        await inspector(page)
            .locator("label.toggle")
            .filter({ has: page.getByRole("switch", { name: "disabled" }) })
            .click();

        await expect(page).toHaveURL(
            /#button-variant\/default\?disabled=true$/,
        );
        await expect(button).toBeDisabled();
    });

    test("sets the slot text from an input on Enter", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const button = page
            .frameLocator('iframe[name="stage"]')
            .locator("main button");
        await expect(button).toHaveText("Button");

        const input = inspector(page).getByRole("textbox", { name: "slot" });
        await input.fill("Save");
        await input.press("Enter");

        await expect(button).toHaveText("Save");
        await expect(inspector(page).locator("pre")).toContainText("Save");
    });

    test("keeps the stage settings in the frame across stories", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        expect(await frameAttr(page, "galleryStage")).toBeUndefined();

        await toolbar(page).getByRole("button", { name: "Backdrop" }).click();
        await page.getByText("Dots", { exact: true }).click();
        await page.keyboard.press("Escape");
        await toolbar(page)
            .getByRole("button", { name: "Outline boxes" })
            .click();
        await expect(
            toolbar(page).getByRole("button", { name: "Outline boxes" }),
        ).toHaveAttribute("aria-pressed", "true");
        await expect.poll(() => frameAttr(page, "galleryStage")).toBe("dots");
        await expect.poll(() => frameAttr(page, "galleryOutline")).toBe("");

        await item(page, "button-size/lg").click();
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/lg/");
        await expect.poll(() => frameAttr(page, "galleryStage")).toBe("dots");
        await expect.poll(() => frameAttr(page, "galleryOutline")).toBe("");

        await page.reload();
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/lg/");
        await expect.poll(() => frameAttr(page, "galleryStage")).toBe("dots");
        await expect.poll(() => frameAttr(page, "galleryOutline")).toBe("");
    });

    const frameButton = (page: import("@playwright/test").Page) =>
        stage(page).evaluate(
            (frame: HTMLIFrameElement) =>
                frame.contentDocument?.querySelector("main button")?.outerHTML,
        );

    test("picks a tone swatch and a variant tile, in the frame and the hash", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("tone-primary");

        await inspector(page)
            .getByRole("group", { name: "tone" })
            .getByTitle("success", { exact: true })
            .click();
        await expect(page).toHaveURL(/\?tone=success$/);
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("tone-success");

        await inspector(page)
            .getByRole("group", { name: "variant" })
            .getByTitle("ghost", { exact: true })
            .click();
        await expect(page).toHaveURL(/\?variant=ghost&tone=success$/);
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("button--ghost");
    });

    test("picks a size tile, in the frame and the hash", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        await inspector(page)
            .getByRole("group", { name: "size" })
            .getByTitle("sm", { exact: true })
            .click();

        await expect(page).toHaveURL(/\?size=sm$/);
        await expect
            .poll(() => frameButtonClass(page))
            .toContain("button--size-sm");
    });

    test("picks an icon in the combobox by typing, in the frame and the hash", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        await expect.poll(() => frameButton(page)).toContain("<svg");
        const before = await frameButton(page);

        const icon = inspector(page).getByRole("combobox", { name: "icon" });
        await icon.fill("bookm");
        await icon.press("ArrowDown");
        await icon.press("Enter");

        await expect(page).toHaveURL(/\?icon=lucide%3Abookmark$/);
        await expect.poll(() => frameButton(page)).not.toBe(before);
        await expect(icon).toHaveValue("lucide:bookmark");

        await icon.fill("none");
        await icon.press("ArrowDown");
        await icon.press("Enter");
        await expect(page).toHaveURL(/\?icon=$/);
        await expect.poll(() => frameButton(page)).not.toContain("<svg");
    });

    test("moves the inspector into the sheet and back without errors", async ({
        page,
    }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto("/gallery/buttons/#button-variant/default");
        await expect(
            inspector(page).getByRole("combobox", { name: "icon" }),
        ).toBeVisible();

        // The bench goes compact below 52rem (832px).
        expect(
            await page.evaluate(
                () => getComputedStyle(document.documentElement).fontSize,
            ),
        ).toBe("16px");

        await page.setViewportSize({ width: 820, height: 844 });
        await expect(page.locator(".bottom-sheet")).toBeVisible();

        await page.setViewportSize({ width: 840, height: 900 });
        await expect(page.locator(".bottom-sheet")).toHaveCount(0);
        await expect(
            inspector(page).getByRole("combobox", { name: "icon" }),
        ).toBeVisible();
        expect(errors).toEqual([]);
    });

    test("the tiles' previews aren't focusable, and a click on one picks it", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const variant = inspector(page).getByRole("group", { name: "variant" });
        await expect(variant.getByRole("radio")).toHaveCount(4);
        await expect(variant.locator("button, a[href]")).toHaveCount(0);

        await variant.locator(".tile__preview").nth(1).click();
        await expect(page).toHaveURL(/\?variant=outline$/);
    });

    test("copies the story's source from the Code tab", async ({
        page,
        context,
    }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto(
            "/gallery/buttons/#button-variant/default?tone=success",
        );
        await inspector(page).getByRole("tab", { name: "Code" }).click();
        const code = inspector(page).locator(".bench-code");
        await expect(code.locator("pre")).toContainText('tone="success"');

        await code.getByRole("button", { name: "Copy code" }).click();

        await expect(code.getByRole("status")).toHaveText("Copied");
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
            await code.locator("pre code").innerText(),
        );
        await expect(code.getByRole("status")).toHaveText("", {
            timeout: 5000,
        });
    });

    test("says in words when the copy fails", async ({ page }) => {
        await page.addInitScript(() => {
            navigator.clipboard.writeText = () =>
                Promise.reject(new Error("denied"));
        });
        await page.goto("/gallery/buttons/#button-variant/default");
        await inspector(page).getByRole("tab", { name: "Code" }).click();
        const code = inspector(page).locator(".bench-code");
        await expect(code.locator("pre")).toContainText("<Button");

        await code.getByRole("button", { name: "Copy code" }).click();

        const status = code.getByRole("status");
        await expect(status).toHaveText(
            "Couldn't copy. Select the code instead.",
        );
        await expect(status).toBeVisible();
        await page.waitForTimeout(2000);
        await expect(status).toBeVisible();
        await expect(status).toHaveText("", { timeout: 5000 });
    });

    test("opens the About disclosure to the component's files", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const about = inspector(page).locator("details.bench-about");
        await expect(about).not.toHaveAttribute("open");
        await expect(about.locator("summary")).toContainText("About Buttons");
        await expect(about.locator("summary")).toContainText("button.astro");
        await expect(about.getByText("ui/button/button.astro")).toBeHidden();

        await about.locator("summary").click();

        await expect(about).toHaveAttribute("open");
        await expect(
            about.locator(".bench-about__meta code").first(),
        ).toContainText("packages/ui/src/ui/button/button.astro");
    });

    test("says what each tag means in the open About disclosure", async ({
        page,
    }) => {
        await page.goto("/gallery/stat/#stat");
        const about = inspector(page).locator("details.bench-about");
        const hint = about.getByText("Moves on its own");
        await expect(hint).toBeHidden();

        await about.locator("summary").click();

        await expect(hint).toBeVisible();
        await expect(about.locator(".bench-about__tags")).toContainText(
            "animated",
        );
    });

    test("switches the inspector's tabs by click and by arrow keys", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-variant/default");
        const panel = (name: string) =>
            inspector(page).getByRole("tabpanel", { name });
        const props = inspector(page).getByRole("tab", { name: "Props" });
        const look = inspector(page).getByRole("tab", { name: "Look" });
        await expect(props).toHaveAttribute("aria-selected", "true");
        await expect(panel("Props")).toBeVisible();
        await expect(panel("Look")).toBeHidden();

        await look.click();
        await expect(look).toHaveAttribute("aria-selected", "true");
        await expect(panel("Look")).toBeVisible();
        await expect(panel("Props")).toBeHidden();

        await look.press("ArrowLeft");
        await expect(props).toBeFocused();
        await expect(props).toHaveAttribute("aria-selected", "true");
        await expect(panel("Props")).toBeVisible();

        await props.press("ArrowRight");
        await expect(look).toBeFocused();
        await expect(panel("Look")).toBeVisible();

        await look.press("ArrowRight");
        await expect(
            inspector(page).getByRole("tab", { name: "Code" }),
        ).toBeFocused();
        await expect(panel("Code")).toBeVisible();
        await expect(panel("Look")).toBeHidden();
    });

    test("says there are no controls for a story without them, and when no story is on stage", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect(inspector(page)).toContainText(
            "The Small story has no controls.",
        );

        await page.goto("/gallery/buttons/#button-size");
        await expect(inspector(page)).toContainText(
            "Controls appear when one story is on stage.",
        );
    });

    test("opens the pick alone from the toolbar, with the Code tab showing code only for a story", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size");
        const open = toolbar(page).getByRole("link", { name: "Open alone" });
        await expect(open).toHaveAttribute(
            "href",
            "/gallery/story/button-size/",
        );
        const codeTab = inspector(page).getByRole("tab", { name: "Code" });
        await codeTab.click();
        await expect(inspector(page).locator(".bench-code")).toHaveCount(0);
        await expect(inspector(page)).toContainText(
            "Pick a single story to see its code.",
        );

        await page.goto("/gallery/buttons/#button-size/sm");
        await codeTab.click();
        await expect(inspector(page).locator(".bench-code")).toBeVisible();
        await expect(open).toHaveAttribute(
            "href",
            "/gallery/story/button-size/sm/",
        );
    });

    test("sets the stage's width from the toolbar, and shows a width set another way", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        const widths = toolbar(page).getByRole("group", {
            name: "Stage width",
        });
        const content = page.locator(".bench-stage .preview-frame__content");
        const range = page.getByRole("slider", { name: "Preview width" });
        await expect(widths.getByRole("radio", { name: "Fill" })).toBeChecked();

        await widths.getByText("Phone", { exact: true }).click();
        await expect(content).toHaveCSS("width", "512px");
        await expect(
            widths.getByRole("radio", { name: "Phone" }),
        ).toBeChecked();
        await expect(toolbar(page)).toContainText("32 rem");

        await range.focus();
        await page.keyboard.press("ArrowRight");
        await expect(content).toHaveCSS("width", "528px");
        await expect(widths.getByRole("radio", { checked: true })).toHaveCount(
            0,
        );
        await expect(toolbar(page)).toContainText("33 rem");

        await widths.getByText("Fill", { exact: true }).click();
        await expect(widths.getByRole("radio", { name: "Fill" })).toBeChecked();
        await expect(range).toHaveAttribute("aria-valuetext", /^Fill/);
    });

    test("disables the named widths wider than the stage", async ({ page }) => {
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.goto("/gallery/buttons/#button-size/sm");
        const widths = toolbar(page).getByRole("group", {
            name: "Stage width",
        });
        const range = page.getByRole("slider", { name: "Preview width" });

        // 27.1rem at 1024px: Tiny (24) fits, Phone (32) and Tablet (48) don't.
        await expect(range).toHaveAttribute("max", /^27\./);
        for (const name of ["Tablet", "Phone"]) {
            await expect(widths.getByRole("radio", { name })).toBeDisabled();
        }
        await expect(widths.getByRole("radio", { name: "Tiny" })).toBeEnabled();
        await expect(widths.getByRole("radio", { name: "Fill" })).toBeEnabled();
    });

    test("names the toolbar's icon buttons on hover", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");

        for (const name of ["Backdrop", "Outline boxes", "Open alone"]) {
            await expect(
                toolbar(page).locator(`[title="${name}"]`),
            ).toHaveAccessibleName(name);
        }
    });

    test("turns the stage's outlines on from the toolbar", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        const outline = toolbar(page).getByRole("button", {
            name: "Outline boxes",
        });
        await expect(outline).toHaveAttribute("aria-pressed", "false");

        await outline.click();
        await expect(outline).toHaveAttribute("aria-pressed", "true");
        await expect.poll(() => frameAttr(page, "galleryOutline")).toBe("");

        await outline.click();
        await expect(outline).toHaveAttribute("aria-pressed", "false");
        await expect
            .poll(() => frameAttr(page, "galleryOutline"))
            .toBeUndefined();
    });

    test("picks the stage's backdrop from the toolbar's menu", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        await toolbar(page).getByRole("button", { name: "Backdrop" }).click();
        const picker = page.getByRole("group", { name: "Backdrop" });
        await expect(
            picker.getByRole("radio", { name: "Plain" }),
        ).toBeChecked();

        await picker.getByText("Dots", { exact: true }).click();
        await expect(picker.getByRole("radio", { name: "Dots" })).toBeChecked();
        await expect.poll(() => frameAttr(page, "galleryStage")).toBe("dots");
    });

    test("lists the props a story sets and doesn't control", async ({
        page,
    }) => {
        await page.goto("/gallery/story/bench-props/fixed-props/");
        await expect(page.locator("#main")).toContainText(
            "The story fixes as and href.",
        );

        await page.goto("/gallery/buttons/#button-variant/default");
        await expect(inspector(page)).not.toContainText("The story fixes");
    });

    const panes = (page: import("@playwright/test").Page) =>
        page.locator(".bench-pane iframe");
    const compareMode = (page: import("@playwright/test").Page, name: string) =>
        toolbar(page)
            .getByRole("group", { name: "Compare" })
            .getByText(name, { exact: true })
            .click();
    const paneSrcs = (page: import("@playwright/test").Page) =>
        panes(page).evaluateAll((frames) =>
            frames.map((frame) => frame.getAttribute("src")),
        );

    test("compares nothing until a mode is picked", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");

        await expect(
            toolbar(page).getByRole("radio", { name: "Off" }),
        ).toBeChecked();
        await expect(panes(page)).toHaveCount(0);
        await expect(page.locator(".bench-chip")).toHaveCount(0);
    });

    test("compares light and dark, the stage being the light pane", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await compareMode(page, "Light · Dark");

        await expect(panes(page)).toHaveCount(1);
        expect(await paneSrcs(page)).toEqual([
            "/gallery/story/button-size/sm/?scheme=dark",
        ]);
        await expect.poll(() => frameRoot(page, "scheme")).toBe("light");
        await expect(page.locator(".bench-chip")).toHaveText(["Light", "Dark"]);
    });

    test("compares every theme, the stage being the look's", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await compareMode(page, "Themes");

        await expect(panes(page)).toHaveCount(THEMES.length - 1);
        await expect(page.locator(".bench-chip").first()).toHaveText(
            THEMES[0]?.label ?? "",
        );
    });

    test("moves the panes to another story", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await compareMode(page, "Light · Dark");
        await expect(panes(page)).toHaveCount(1);

        await item(page, "button-size/lg").click();

        await expect
            .poll(() => paneSrcs(page))
            .toEqual(["/gallery/story/button-size/lg/?scheme=dark"]);
    });

    test("keeps the compare mode on the next component", async ({ page }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await compareMode(page, "Themes");
        await expect(panes(page)).toHaveCount(THEMES.length - 1);

        await page.locator('a[rel="next"]').click();

        await expect(page.locator("h1")).not.toHaveText("Buttons");
        await expect(panes(page)).toHaveCount(THEMES.length - 1);
    });

    test("takes a saved Styles mode as off", async ({ page }) => {
        await page.addInitScript(() =>
            sessionStorage.setItem("gallery-compare", "styles"),
        );
        await page.goto("/gallery/buttons/#button-size/sm");

        await expect(
            toolbar(page).getByRole("radio", { name: "Off" }),
        ).toBeChecked();
        await expect(panes(page)).toHaveCount(0);
    });

    const frameRoot = (
        page: import("@playwright/test").Page,
        attr: "theme" | "overrideSpacing" | "scheme",
    ) =>
        stage(page).evaluate(
            (frame: HTMLIFrameElement, key: string) =>
                frame.contentDocument?.documentElement.dataset[key],
            attr,
        );

    test("the scheme switch sets the page's scheme and not the stage's, and keeps it for the tab", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        const colours = page.getByRole("group", { name: "Page colours" });
        const html = page.locator("html");

        await expect(
            colours.getByRole("radio", { name: "Light" }),
        ).toBeChecked();
        await expect(html).not.toHaveAttribute("data-scheme");

        await colours.getByTitle("Dark").click();
        await expect(html).toHaveAttribute("data-scheme", "dark");
        expect(await frameRoot(page, "scheme")).toBeUndefined();

        await page.reload();
        await expect(html).toHaveAttribute("data-scheme", "dark");
        await expect(
            colours.getByRole("radio", { name: "Dark" }),
        ).toBeChecked();
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        expect(await frameRoot(page, "scheme")).toBeUndefined();
    });

    test("the Look tab styles the stage, shows it changed, and Reset clears it", async ({
        page,
    }) => {
        await page.goto("/gallery/buttons/#button-size/sm");
        await expect
            .poll(() => framePath(page))
            .toBe("/gallery/story/button-size/sm/");
        const look = inspector(page).getByRole("tab", { name: "Look" });
        const dot = look.locator(".tab-list__dot");
        await expect(dot).toHaveCount(0);

        await look.click();
        await inspector(page)
            .locator('label:has(input[name$="-theme"][value="nord"])')
            .click();
        await inspector(page)
            .locator('label:has(input[name$="-spacing"][value="compact"])')
            .click();

        await expect.poll(() => frameRoot(page, "theme")).toBe("nord");
        await expect
            .poll(() => frameRoot(page, "overrideSpacing"))
            .toBe("compact");
        const html = page.locator("html");
        await expect(html).not.toHaveAttribute("data-theme");
        await expect(html).not.toHaveAttribute("data-override-spacing");
        await expect(dot).toHaveCount(1);

        await inspector(page)
            .getByRole("button", { name: "Reset look" })
            .click();
        await expect.poll(() => frameRoot(page, "theme")).toBeUndefined();
        await expect
            .poll(() => frameRoot(page, "overrideSpacing"))
            .toBeUndefined();
        await expect(dot).toHaveCount(0);
    });

    test.describe("on a phone", () => {
        test.use({ viewport: { width: 390, height: 844 } });

        const sheet = (page: import("@playwright/test").Page) =>
            page.locator(".bottom-sheet");
        const sheetTab = (
            page: import("@playwright/test").Page,
            name: string,
        ) => sheet(page).getByRole("tab", { name });
        const moreMenu = async (page: import("@playwright/test").Page) => {
            await toolbar(page).getByRole("button", { name: "More" }).click();

            return page.locator("[popover]:popover-open");
        };

        test("has a one-row bar with a search button, and a sheet that peeks with four tabs", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
            await expect(sheet(page).getByRole("tab")).toHaveText([
                "Stories",
                "Props",
                "Look",
                "Code",
            ]);
            await expect(
                page.getByRole("combobox", { name: "Jump to component" }),
            ).toBeHidden();
            await expect(
                page.getByRole("button", { name: "Jump to component" }),
            ).toBeVisible();
            await expect(inspector(page)).toHaveCount(0);

            const bar = await page.locator(".bench-bar").boundingBox();
            expect(bar?.height).toBeLessThan(64);
        });

        test("the search button opens Jump over the bar, and Escape closes it again", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/");
            const search = page.getByRole("button", {
                name: "Jump to component",
            });
            const jump = page.getByRole("combobox", {
                name: "Jump to component",
            });
            const list = page.getByRole("listbox", {
                name: "Jump to component",
            });

            await search.click();
            await expect(jump).toBeFocused();
            await expect(list).toBeVisible();
            const box = await jump.boundingBox();
            expect(box?.width).toBeGreaterThan(390 - 48);

            await page.keyboard.press("Escape");
            await expect(list).toBeHidden();
            await expect(jump).toBeVisible();
            await page.keyboard.press("Escape");
            await expect(jump).toBeHidden();
            await expect(search).toBeFocused();

            await search.click();
            await list.getByRole("option", { name: /^Badges/ }).click();
            await expect(page).toHaveURL(/\/gallery\/badges\/$/);
        });

        test("opens the sheet from Props, even when Props is the tab already, and sets props", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-variant/default");
            await expect
                .poll(() => framePath(page))
                .toBe("/gallery/play/button-variant/default/");
            await expect(sheetTab(page, "Props")).toHaveAttribute(
                "aria-selected",
                "true",
            );
            await expect(sheet(page)).toHaveAttribute("data-snap", "peek");

            await sheetTab(page, "Props").click();
            await expect(sheet(page)).toHaveAttribute("data-snap", "half");
            const variant = sheet(page).getByRole("group", { name: "variant" });
            await expect(variant.getByLabel("solid")).toBeChecked();

            await variant.getByTitle("outline", { exact: true }).click();
            await expect(page).toHaveURL(
                /#button-variant\/default\?variant=outline$/,
            );
            await expect
                .poll(() =>
                    stage(page).evaluate(
                        (frame: HTMLIFrameElement) =>
                            frame.contentWindow?.location.search,
                    ),
                )
                .toBe("?variant=outline");
        });

        test("picks a story in the sheet, which drops back to peek", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await sheetTab(page, "Stories").click();
            await expect(sheet(page)).toHaveAttribute("data-snap", "half");

            await item(page, "button-size/lg").click();
            await expect(page).toHaveURL(/#button-size\/lg$/);
            await expect
                .poll(() => framePath(page))
                .toBe("/gallery/story/button-size/lg/");
            await expect(sheet(page)).toHaveAttribute("data-snap", "peek");

            await sheetTab(page, "Stories").click();
            await gridLink(page, "Size and state").click();
            await expect(page).toHaveURL(/#button-size$/);
            await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
        });

        test("shows the story's code in the Code tab only for a single story", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await sheetTab(page, "Code").click();
            await expect(
                sheet(page).getByRole("button", { name: "Copy" }),
            ).toBeVisible();

            await page.goto("/gallery/buttons/#button-size");
            await expect(
                sheet(page).getByText("Pick a single story to see its code."),
            ).toBeVisible();
        });

        test("sets the stage's width from the width menu", async ({ page }) => {
            // Past 24.4rem, so the named widths fit.
            await page.setViewportSize({ width: 600, height: 844 });
            await page.goto("/gallery/buttons/#button-size/sm");
            const content = page.locator(
                ".bench-stage .preview-frame__content",
            );

            await toolbar(page)
                .getByRole("button", { name: /^Width: Fill/ })
                .click();
            await page
                .getByRole("group", { name: "Stage width" })
                .getByText("Phone", { exact: true })
                .click();

            await expect(content).toHaveCSS("width", "512px");
            await expect(
                toolbar(page).getByRole("button", { name: /^Width: Phone/ }),
            ).toBeVisible();
        });

        test("turns compare on from the compare menu", async ({ page }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await expect(panes(page)).toHaveCount(0);

            await toolbar(page)
                .getByRole("button", { name: "Compare: Off" })
                .click();
            await page
                .getByRole("group", { name: "Compare" })
                .getByText("Light · Dark", { exact: true })
                .click();

            await expect(panes(page)).toHaveCount(1);
            await expect.poll(() => frameRoot(page, "scheme")).toBe("light");
            await expect(
                toolbar(page).getByRole("button", { name: "Light · Dark" }),
            ).toBeVisible();
        });

        test("turns the outlines on from the More menu", async ({ page }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await expect
                .poll(() => framePath(page))
                .toBe("/gallery/story/button-size/sm/");

            const menu = await moreMenu(page);
            const outline = menu.getByRole("switch", {
                name: "Outline boxes",
            });
            await expect(outline).not.toBeChecked();

            await outline.click({ force: true });
            await expect(outline).toBeChecked();
            await expect.poll(() => frameAttr(page, "galleryOutline")).toBe("");

            await outline.click({ force: true });
            await expect
                .poll(() => frameAttr(page, "galleryOutline"))
                .toBeUndefined();
        });

        test("sets the page's colours from the More menu, and shows the page's own", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            const html = page.locator("html");

            await page.evaluate(() => {
                document
                    .querySelector<HTMLInputElement>(
                        'input[name="scheme"][value="dark"]',
                    )
                    ?.click();
            });
            await expect(html).toHaveAttribute("data-scheme", "dark");

            const menu = await moreMenu(page);
            await expect(
                menu.getByRole("radio", { name: "Dark" }),
            ).toBeChecked();

            await menu.getByText("Light", { exact: true }).click();
            await expect(html).toHaveAttribute("data-scheme", "light");
            await expect(
                menu.getByRole("radio", { name: "Light" }),
            ).toBeChecked();
        });

        test("the Look tab opens the sheet, shows a change and Reset puts focus on the theme", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await expect(sheet(page)).toHaveAttribute("data-snap", "peek");

            await sheetTab(page, "Look").click();
            await expect(sheet(page)).toHaveAttribute("data-snap", "half");
            const reset = sheet(page).getByRole("button", {
                name: "Reset look",
            });
            await expect(reset).toHaveCount(0);

            await sheet(page)
                .locator('label:has(input[name$="-theme"][value="nord"])')
                .click();
            await expect(reset).toBeVisible();

            await reset.click();
            await expect(reset).toHaveCount(0);
            await expect.poll(() => frameRoot(page, "theme")).toBeUndefined();
            await expect(
                sheet(page).locator('input[name$="-theme"]:checked'),
            ).toBeFocused();
        });

        test("the Stories tab has the About disclosure and the story list", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");

            await sheetTab(page, "Stories").click();

            await expect(
                sheet(page).locator("details.bench-about"),
            ).toBeVisible();
            await expect(
                sheet(page).getByRole("navigation", { name: "Stories" }),
            ).toBeVisible();
        });

        test("the stage frame shrinks to a story picked from a group", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size");
            await expect
                .poll(() => framePath(page))
                .toBe("/gallery/story/button-size/");
            const scroll = page.locator(".bench__scroll");
            const overflow = () =>
                scroll.evaluate((el) => el.scrollHeight - el.clientHeight);
            // Else the pick has nothing to shrink from.
            await expect.poll(overflow).toBeGreaterThan(50);

            await sheetTab(page, "Stories").click();
            await sheet(page)
                .getByRole("navigation", { name: "Stories" })
                .locator('[href$="/button-size/sm/"]')
                .click();
            await expect
                .poll(() => framePath(page))
                .toBe("/gallery/story/button-size/sm/");

            await expect.poll(overflow).toBeLessThanOrEqual(1);
        });

        test("the tabs share the row and are touch targets", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            const boxes = await sheet(page)
                .getByRole("tab")
                .evaluateAll((tabs) =>
                    tabs.map((tab) => tab.getBoundingClientRect()),
                );

            expect(boxes).toHaveLength(4);
            for (const box of boxes) {
                expect(box.height).toBeGreaterThanOrEqual(44);
                expect(
                    Math.abs(box.width - (boxes[0]?.width ?? 0)),
                ).toBeLessThan(1);
            }
        });

        test("hides the preview frame's ruler and drag edge", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await expect(page.locator(".bottom-sheet")).toBeVisible();

            await expect(page.locator(".preview-frame__ruler")).toBeHidden();
            await expect(page.locator(".preview-frame__edge")).toBeHidden();
        });

        test("the stage ends where the sheet starts at half", async ({
            page,
        }) => {
            await page.goto("/gallery/buttons/#button-size/sm");
            await sheetTab(page, "Props").click();
            await expect(sheet(page)).toHaveAttribute("data-snap", "half");

            const gap = () =>
                page.evaluate(() => {
                    const sheetTop =
                        document
                            .querySelector(".bottom-sheet")
                            ?.getBoundingClientRect().top ?? 0;
                    const stageBottom =
                        document
                            .querySelector(".bench__columns")
                            ?.getBoundingClientRect().bottom ?? 0;

                    return Math.abs(sheetTop - stageBottom);
                });
            await expect.poll(gap).toBeLessThanOrEqual(1);
        });
    });
});

test("gallery pages ignore the saved Display choices", async ({ page }) => {
    await page.addInitScript(() =>
        localStorage.setItem("display", JSON.stringify({ theme: "nord" })),
    );

    for (const path of [
        "/gallery/",
        "/gallery/buttons/",
        "/gallery/story/button-size/sm/",
    ]) {
        await page.goto(path);
        await expect(page.locator("html"), path).not.toHaveAttribute(
            "data-theme",
        );
    }
});

test("the Display menu story restyles the page without saving", async ({
    page,
}) => {
    const background = () =>
        page.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue(
                "--color-bg",
            ),
        );
    await open(page, "display-menu/default");
    const before = await background();

    await page.getByRole("button", { name: "Display" }).click();
    await page.locator("label", { hasText: "Nord" }).click();

    await expect.poll(background).not.toBe(before);
    expect(await page.evaluate(() => localStorage.getItem("display"))).toBe(
        null,
    );
});

test("tabs switch panels by click and by keys", async ({ page }) => {
    await open(page, "tabs/default");
    const props = page.getByRole("tab", { name: "Props" });
    const look = page.getByRole("tab", { name: "Look" });
    const propsPanel = page.getByRole("tabpanel", { name: "Props" });
    const lookPanel = page.getByRole("tabpanel", { name: "Look" });
    await expect(propsPanel).toBeVisible();
    await expect(lookPanel).toBeHidden();

    await look.click();
    await expect(look).toHaveAttribute("aria-selected", "true");
    await expect(lookPanel).toBeVisible();
    await expect(propsPanel).toBeHidden();

    await page.keyboard.press("ArrowLeft");
    await expect(props).toBeFocused();
    await expect(props).toHaveAttribute("aria-selected", "true");
    await expect(propsPanel).toBeVisible();
    await expect(lookPanel).toBeHidden();

    await page.keyboard.press("End");
    await expect(look).toBeFocused();
    await expect(lookPanel).toBeVisible();

    await page.keyboard.press("Home");
    await expect(props).toBeFocused();
    await expect(propsPanel).toBeVisible();
});

test.describe("a combobox", () => {
    const setup = async (page: import("@playwright/test").Page) => {
        await open(page, "combobox/icons");

        return {
            input: page.getByRole("combobox", { name: "Icon" }),
            list: page.getByRole("listbox", { name: "Icon" }),
            options: page.getByRole("option"),
        };
    };

    test("filters as you type", async ({ page }) => {
        const { input, list, options } = await setup(page);
        await expect(input).toHaveValue("heart");
        await expect(list).toBeHidden();

        await input.fill("ma");
        await expect(input).toHaveAttribute("aria-expanded", "true");
        await expect(options).toHaveText([/^Bookmark/, /^Maximize/]);
        await expect(options.first()).toHaveAttribute("data-active", "");

        await input.fill("zzz");
        await expect(list).toBeHidden();
        await expect(page.getByRole("status")).toHaveText("No matches");
    });

    test("picks with the arrows and Enter", async ({ page }) => {
        const { input, list, options } = await setup(page);
        await input.fill("ma");
        await page.keyboard.press("ArrowDown");
        await expect(input).toHaveAttribute(
            "aria-activedescendant",
            (await options.nth(1).getAttribute("id")) ?? "",
        );

        await page.keyboard.press("Enter");
        await expect(input).toHaveValue("maximize");
        await expect(list).toBeHidden();
        await expect(page.locator(".combobox__icon svg")).toHaveAttribute(
            "data-icon",
            "lucide:maximize",
        );

        await input.press("ArrowDown");
        await expect(options.filter({ hasText: "Maximize" })).toHaveAttribute(
            "aria-selected",
            "true",
        );
    });

    test("closes on Escape, then puts the pick back", async ({ page }) => {
        const { input, list } = await setup(page);
        await input.fill("ma");
        await expect(list).toBeVisible();

        await page.keyboard.press("Escape");
        await expect(list).toBeHidden();
        await expect(input).toHaveValue("ma");

        await page.keyboard.press("Escape");
        await expect(input).toHaveValue("heart");
    });

    test("puts the pick back when the focus leaves", async ({ page }) => {
        const { input, list } = await setup(page);
        await input.fill("junk");
        await page.keyboard.press("Tab");
        await expect(list).toBeHidden();
        await expect(input).toHaveValue("heart");
    });

    test("picks by click", async ({ page }) => {
        const { input, list } = await setup(page);
        await input.click();
        await page.keyboard.press("ArrowDown");
        await expect(list).toBeVisible();

        await page.getByRole("option", { name: "Play" }).click();
        await expect(input).toHaveValue("play");
        await expect(list).toBeHidden();
    });

    test("reopens on the pick, scrolled into view", async ({ page }) => {
        await open(page, "combobox/text");
        const input = page.getByRole("combobox", { name: "Font" });
        const list = page.getByRole("listbox", { name: "Font" });
        await input.click();
        await page.keyboard.press("ArrowDown");
        await page.getByRole("option", { name: "Display" }).click();
        await expect(list).toBeHidden();

        await page.keyboard.press("ArrowDown");
        const display = page.getByRole("option", { name: "Display" });
        await expect(input).toHaveAttribute(
            "aria-activedescendant",
            (await display.getAttribute("id")) ?? "",
        );
        await expect(display).toBeInViewport({ ratio: 1 });
    });

    test("hovering an option makes it the active one", async ({ page }) => {
        const { input, options } = await setup(page);
        await input.click();
        await page.keyboard.press("ArrowDown");
        await options.nth(2).hover();

        await expect(options.nth(2)).toHaveAttribute("data-active", "");
        await expect(page.locator("[data-active]")).toHaveCount(1);
        await expect(input).toHaveAttribute(
            "aria-activedescendant",
            (await options.nth(2).getAttribute("id")) ?? "",
        );
    });

    test("the chevron toggles the list", async ({ page }) => {
        const { list } = await setup(page);
        await page.locator(".combobox__chevron").click();
        await expect(list).toBeVisible();

        await page.locator(".combobox__chevron").click();
        await expect(list).toBeHidden();
    });
});

test.describe("a grouped combobox", () => {
    const setup = async (page: import("@playwright/test").Page) => {
        await open(page, "combobox/grouped");

        return {
            input: page.getByRole("combobox", { name: "Component" }),
            list: page.getByRole("listbox", { name: "Component" }),
            headings: page.locator(".combobox__group-label:visible"),
        };
    };

    test("opens on click with every group under its heading", async ({
        page,
    }) => {
        const { input, list, headings } = await setup(page);
        await expect(list).toBeHidden();

        await input.click();
        await expect(list).toBeVisible();
        await expect(headings).toHaveText(["Actions", "Forms", "Overlays"]);
        await expect(
            list.getByRole("group", { name: "Forms" }).getByRole("option"),
        ).toHaveText([/^Combobox\s*6$/, /^Slider\s*3$/]);
    });

    test("opens on focus, but not again after a pick", async ({ page }) => {
        const { input, list } = await setup(page);
        await input.focus();
        await expect(list).toBeVisible();

        await page.getByRole("option", { name: "Dialog" }).click();
        await expect(list).toBeHidden();

        await input.blur();
        await input.focus();
        await expect(list).toBeHidden();
    });

    test("opens on a fresh focus once the pick is over", async ({ page }) => {
        await page.clock.install();
        const { input, list } = await setup(page);
        await input.focus();
        await page.getByRole("option", { name: "Dialog" }).click();
        await expect(list).toBeHidden();

        await input.blur();
        await page.clock.runFor(400);
        await input.focus();
        await expect(list).toBeVisible();
    });

    test("typing hides the heading of a group with no match", async ({
        page,
    }) => {
        const { input, headings } = await setup(page);
        await input.fill("o");
        await expect(headings).toHaveText(["Actions", "Forms", "Overlays"]);

        await input.fill("slid");
        await expect(headings).toHaveText(["Forms"]);
    });

    test("ArrowDown skips a heading", async ({ page }) => {
        const { input } = await setup(page);
        await input.click();
        await input.press("ArrowDown");
        await expect(input).toHaveAttribute(
            "aria-activedescendant",
            /-option-0$/,
        );

        await input.press("ArrowDown");
        await input.press("ArrowDown");
        const combobox = page.getByRole("option", { name: /^Combobox/ });
        await expect(combobox).toHaveAttribute("data-active", "");
        await expect(input).toHaveAttribute(
            "aria-activedescendant",
            /-option-2$/,
        );
    });
});

test("a combobox opens on Ctrl+K from anywhere in the page", async ({
    page,
}) => {
    await open(page, "combobox/shortcut");
    const input = page.getByRole("combobox", { name: "Icon" });
    const hint = page.locator(".combobox__hint");
    await expect(input).toHaveAttribute(
        "aria-keyshortcuts",
        "Control+K Meta+K",
    );
    await expect(hint).toHaveText("Ctrl K");

    await page.locator("body").press("Control+k");

    await expect(input).toBeFocused();
    await expect(page.getByRole("listbox", { name: "Icon" })).toBeVisible();
    await expect(hint).toBeHidden();
});

test("a combobox lists every option on Ctrl+K, whatever it showed", async ({
    page,
}) => {
    await open(page, "combobox/shortcut");
    const input = page.getByRole("combobox", { name: "Icon" });
    const all = await page.locator("[role=option]").count();

    await page.locator("body").press("Control+k");

    await expect(input).toBeFocused();
    await expect(page.locator("[role=option]:not([hidden])")).toHaveCount(all);
});

test.describe("a search field", () => {
    const setup = async (page: import("@playwright/test").Page) => {
        await open(page, "search-field/shortcut");

        return {
            input: page.getByRole("searchbox", { name: "Filter stories" }),
            hint: page.locator(".search-field__hint"),
        };
    };

    test("takes focus on its shortcut, which hides the hint", async ({
        page,
    }) => {
        const { input, hint } = await setup(page);
        await expect(input).toHaveAttribute("aria-keyshortcuts", "/");
        await expect(hint).toBeVisible();
        await expect(input).not.toBeFocused();

        await page.keyboard.press("/");
        await expect(input).toBeFocused();
        await expect(input).toHaveValue("");
        await expect(hint).toBeHidden();
    });

    test("types the key when a field already has the focus", async ({
        page,
    }) => {
        const { input } = await setup(page);
        await input.focus();
        await page.keyboard.press("/");
        await expect(input).toHaveValue("/");
    });

    test("clears on Escape and says so, and hides the hint while filled", async ({
        page,
    }) => {
        const { input, hint } = await setup(page);
        const inputs = await input.evaluateHandle((el) => {
            const seen = { count: 0 };
            el.parentElement?.addEventListener("input", () => seen.count++);
            return seen;
        });

        await page.keyboard.press("/");
        await page.keyboard.type("but");
        await expect(input).toHaveValue("but");

        await page.keyboard.press("Escape");
        await expect(input).toHaveValue("");
        await expect(input).toBeFocused();
        expect(await inputs.evaluate((seen) => seen.count)).toBe(4);

        await page.keyboard.press("Escape");
        await expect(input).toHaveValue("");

        await input.blur();
        await expect(hint).toBeVisible();
    });

    test("hides the hint on a filled field", async ({ page }) => {
        await open(page, "search-field/filled");
        await expect(page.locator(".search-field__hint")).toBeHidden();
    });
});

/**
 * Drags `target` up by `dy` (down if negative). Unless it's a `flick`, it
 * pauses before letting go, so the sheet lands on the nearest snap.
 */
const drag = async (
    page: import("@playwright/test").Page,
    target: import("@playwright/test").Locator,
    dy: number,
    { flick = false } = {},
) => {
    const steps = flick ? 2 : 8;

    await target.hover();
    const box = await target.boundingBox();
    if (!box) throw new Error("Not on the page");
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    await page.mouse.down();
    for (let step = 1; step <= steps; step++) {
        await page.mouse.move(x, y - (dy * step) / steps);
    }
    if (!flick) await page.waitForTimeout(150);
    await page.mouse.up();
};

test.describe("bottom sheet", () => {
    const sheet = (page: import("@playwright/test").Page) =>
        page.locator(".bottom-sheet");

    test("the handle's keys step, jump and toggle, and aria-expanded follows", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/peek");
        const handle = page.getByRole("button", { name: "Resize sheet" });
        await expect(handle).toHaveAttribute("aria-expanded", "false");

        await handle.focus();
        await page.keyboard.press("ArrowUp");
        await expect(sheet(page)).toHaveAttribute("data-snap", "half");
        await expect(handle).toHaveAttribute("aria-expanded", "true");

        await page.keyboard.press("End");
        await expect(sheet(page)).toHaveAttribute("data-snap", "full");

        await page.keyboard.press("ArrowDown");
        await expect(sheet(page)).toHaveAttribute("data-snap", "half");

        await page.keyboard.press("Home");
        await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
        await expect(handle).toHaveAttribute("aria-expanded", "false");

        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("Home");
        await page.keyboard.press("Enter");
        await expect(sheet(page)).toHaveAttribute("data-snap", "full");
        await page.keyboard.press("Space");
        await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
    });

    test("a slow drag of the handle lands on the nearest snap", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/peek");
        const handle = page.locator(".bottom-sheet__handle");

        await drag(page, handle, 150);
        await expect(sheet(page)).toHaveAttribute("data-snap", "half");

        await drag(page, handle, 600);
        await expect(sheet(page)).toHaveAttribute("data-snap", "full");

        await drag(page, handle, -400);
        await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
    });

    test("the body shows while a drag opens the sheet from peek", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/peek");
        const handle = page.locator(".bottom-sheet__handle");
        const box = await handle.boundingBox();
        if (!box) throw new Error("Not on the page");
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;

        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y - 60, { steps: 6 });

        await expect(page.locator(".bottom-sheet__body")).toBeVisible();
        await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
        await page.mouse.up();
    });

    test("a short flick goes one snap, where a slow release of it wouldn't", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/peek");
        const handle = page.locator(".bottom-sheet__handle");

        await drag(page, handle, 60);
        await expect(sheet(page)).toHaveAttribute("data-snap", "peek");

        await drag(page, handle, 60, { flick: true });
        await expect(sheet(page)).toHaveAttribute("data-snap", "half");
    });

    test("a tap on a header tab selects it and leaves the sheet", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/tabs");
        const look = page.getByRole("tab", { name: "Look" });

        await look.click();
        await expect(look).toHaveAttribute("aria-selected", "true");
        await expect(sheet(page)).toHaveAttribute("data-snap", "half");
    });

    test("a drag from a header tab moves the sheet and doesn't pick the tab", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/tabs");
        const code = page.getByRole("tab", { name: "Code" });

        await drag(page, code, -200);
        await expect(sheet(page)).toHaveAttribute("data-snap", "peek");
        await expect(code).toHaveAttribute("aria-selected", "false");
        await expect(page.getByRole("tab", { name: "Props" })).toHaveAttribute(
            "aria-selected",
            "true",
        );
    });

    test("the last line of a long body is reachable at half", async ({
        page,
    }) => {
        await open(page, "bottom-sheet/long-body");
        const body = page.locator(".bottom-sheet__body");
        const last = body.locator("p").last();

        await body.evaluate((el) => el.scrollTo(0, el.scrollHeight));

        const inner = await body.boundingBox();
        const line = await last.boundingBox();
        if (!inner || !line) throw new Error("Not on the page");
        expect(line.y + line.height).toBeLessThanOrEqual(
            inner.y + inner.height + 1,
        );
        expect(line.y).toBeGreaterThanOrEqual(inner.y);
    });

    test("the body is out of the tab order at peek", async ({ page }) => {
        await open(page, "bottom-sheet/peek");
        await expect(page.locator(".bottom-sheet__body")).toBeHidden();
    });

    test("fires bottomsheetchange with the new snap", async ({ page }) => {
        await open(page, "bottom-sheet/peek");
        const seen = await sheet(page).evaluateHandle((el) => {
            const log: string[] = [];
            el.addEventListener("bottomsheetchange", (event) =>
                log.push((event as CustomEvent<{ snap: string }>).detail.snap),
            );
            return log;
        });

        await page.locator(".bottom-sheet__handle").click();
        await page.keyboard.press("End");

        expect(await seen.evaluate((log) => log)).toEqual(["half", "full"]);
    });
});

test.describe("sheet", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    const openModal = async (page: import("@playwright/test").Page) => {
        await open(page, "dialog/modal");
        await page.getByRole("button", { name: "Open confirm (sm)" }).click();
        const dialog = page.locator("#story-dialog-modal");
        await expect(dialog).toBeVisible();

        return dialog;
    };

    const bottomOf = async (locator: import("@playwright/test").Locator) => {
        const box = await locator.boundingBox();

        return box ? Math.round(box.y + box.height) : Number.NaN;
    };

    test("a short drag on the grip springs back, and the dialog stays open", async ({
        page,
    }) => {
        const dialog = await openModal(page);

        await drag(page, dialog.locator(".sheet__grip"), -60);

        await expect(dialog).toHaveAttribute("open");
        await expect(dialog).not.toHaveAttribute("data-dragging");
        await expect.poll(() => bottomOf(dialog)).toBe(844);
    });

    test("a drag past half the height closes it", async ({ page }) => {
        const dialog = await openModal(page);
        const box = await dialog.boundingBox();
        if (!box) throw new Error("Not on the page");

        await drag(
            page,
            dialog.locator(".dialog__header"),
            -(box.height * 0.6),
        );

        await expect(dialog).not.toHaveAttribute("open");
        await expect(dialog).toBeHidden();
    });

    test("a fast, short flick down closes it", async ({ page }) => {
        const dialog = await openModal(page);

        await drag(page, dialog.locator(".sheet__grip"), -60, { flick: true });

        await expect(dialog).not.toHaveAttribute("open");
    });

    test("a tap on the close button still closes it", async ({ page }) => {
        const dialog = await openModal(page);

        await dialog.getByRole("button", { name: "Close" }).click();

        await expect(dialog).not.toHaveAttribute("open");
    });

    test("a drag on a corner window's grip closes its popover", async ({
        page,
    }) => {
        await open(page, "corner-window/content");
        await page.getByRole("button", { name: "Help" }).click();
        const panel = page.locator("#story-corner-window-content");
        await expect(panel).toBeVisible();

        await drag(page, panel.locator(".sheet__grip"), -80, { flick: true });

        await expect(panel).toBeHidden();
    });

    test.describe("on a phone on its side", () => {
        test.use({ viewport: { width: 844, height: 390 } });

        test("is at most 640px wide and centred", async ({ page }) => {
            const dialog = await openModal(page);

            const box = await dialog.boundingBox();
            if (!box) throw new Error("Not on the page");
            expect(box.width).toBeLessThanOrEqual(640);
            expect(box.x + box.width / 2).toBeCloseTo(422, 0);
        });
    });
});
