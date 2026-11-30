/// <reference types="deno" />
import { assertEquals } from "@std/assert";
import { autoplaySeconds } from "./blocks/carousel/carousel.ts";
import {
    formatCount,
    postActionClasses,
    postClasses,
} from "./blocks/post/post.ts";
import { cornerWindowClasses } from "./desktop/corner-window/corner-window.ts";
import { alertClasses, alertPrefix } from "./ui/alert/alert.ts";
import { avatarClasses, initials } from "./ui/avatar/avatar.ts";
import { badgeClasses } from "./ui/badge/badge.ts";
import { buttonClasses, isAnchor } from "./ui/button/button.ts";
import { cardClasses } from "./ui/card/card.ts";
import {
    comboboxClasses,
    comboboxListId,
    comboboxOptionId,
    comboboxPrefix,
    showsValue,
} from "./ui/combobox/combobox.ts";
import {
    controlRowClasses,
    controlRowLabelClasses,
} from "./ui/control-row/control-row.ts";
import { dialogClasses } from "./ui/dialog/dialog.ts";
import {
    dropdownClasses,
    dropdownPanelClasses,
} from "./ui/dropdown/dropdown.ts";
import {
    optionItemClasses,
    optionListClasses,
} from "./ui/option-list/option-list.ts";
import { previewFrameClasses } from "./ui/preview-frame/preview-frame.ts";
import { progressClasses } from "./ui/progress/progress.ts";
import { rulerClasses, rulerTickStyle } from "./ui/ruler/ruler.ts";
import { searchFieldClasses } from "./ui/search-field/search-field.ts";
import { segmentedClasses } from "./ui/segmented-control/segmented-control.ts";
import { statusClasses, statusLightClasses } from "./ui/status/status.ts";
import {
    swatchClasses,
    swatchPickerClasses,
    swatchStyle,
} from "./ui/swatch-picker/swatch-picker.ts";
import { tabId, tabListClasses, tabPanelId } from "./ui/tabs/tab-list.ts";
import { tabPanelClasses } from "./ui/tabs/tab-panel.ts";
import { tileClasses, tileTitle } from "./ui/tile/tile.ts";
import { tilePickerClasses } from "./ui/tile-picker/tile-picker.ts";
import { toggleClasses } from "./ui/toggle/toggle.ts";

Deno.test("button defaults, in the order the stylesheet expects", () => {
    assertEquals(buttonClasses(), [
        "button",
        "button--solid",
        "tone-primary",
        "button--size-default",
    ]);
});

Deno.test("button takes variant, tone, size and a trailing class", () => {
    assertEquals(
        buttonClasses({
            variant: "outline",
            tone: "neutral",
            size: "icon-sm",
            class: "mine",
        }),
        [
            "button",
            "button--outline",
            "tone-neutral",
            "button--size-icon-sm",
            "mine",
        ],
    );
});

Deno.test("a button is a link when asked to, or when it has an href", () => {
    assertEquals(isAnchor("a", undefined), true);
    assertEquals(isAnchor(undefined, "/x"), true);
    assertEquals(isAnchor(undefined, undefined), false);
    assertEquals(isAnchor(undefined, ""), false);
    assertEquals(isAnchor("button", "/x"), false);
});

Deno.test("badge, card, progress and toggle classes", () => {
    assertEquals(badgeClasses({ size: "lg", class: "x" }), [
        "badge",
        "badge--solid",
        "tone-primary",
        "badge--size-lg",
        "x",
    ]);
    assertEquals(cardClasses({ tone: "secondary" }), [
        "card",
        "panel",
        "tone-secondary",
    ]);
    assertEquals(cardClasses({ rule: true }), [
        "card",
        "panel",
        "card--rule",
        "tone-primary",
    ]);
    assertEquals(progressClasses(), ["progress"]);
    assertEquals(progressClasses({ tone: "success" }), [
        "progress",
        "tone-success",
    ]);
    assertEquals(toggleClasses(), ["toggle"]);
    assertEquals(toggleClasses({ text: true }), ["toggle", "toggle--text"]);
});

Deno.test("a preview frame takes a trailing class", () => {
    assertEquals(previewFrameClasses(), ["preview-frame"]);
    assertEquals(previewFrameClasses({ class: "mine" }), [
        "preview-frame",
        "mine",
    ]);
});

Deno.test("an alert's default variant takes the primary tone", () => {
    assertEquals(alertClasses(), [
        "alert",
        "panel",
        "alert--default",
        "tone-primary",
    ]);
    assertEquals(alertClasses({ variant: "warning", icon: "lucide:x" }), [
        "alert",
        "panel",
        "alert--icon",
        "alert--warning",
        "tone-warning",
    ]);
});

Deno.test("only a non-default alert is named for screen readers", () => {
    assertEquals(alertPrefix(), null);
    assertEquals(alertPrefix("success"), "Success:");
    assertEquals(alertPrefix("warning"), "Warning:");
    assertEquals(alertPrefix("destructive"), "Error:");
});

Deno.test("initials are the first and last word's first letters", () => {
    assertEquals(initials("Ada Lovelace"), "AL");
    assertEquals(initials("jesse"), "J");
    assertEquals(initials("  Mary  Jane   Watson "), "MW");
    assertEquals(initials(""), "");
    assertEquals(avatarClasses({ size: "sm" }), ["avatar", "avatar--size-sm"]);
});

Deno.test("status light is toned and pulsing only when asked", () => {
    assertEquals(statusClasses({ class: "x" }), ["status", "x"]);
    assertEquals(statusLightClasses(), ["status__light"]);
    assertEquals(statusLightClasses({ tone: "success", pulse: true }), [
        "status__light",
        "tone-success",
        "status__light--toned",
        "status__light--pulse",
    ]);
});

Deno.test("corner window is pinned unless inline", () => {
    assertEquals(cornerWindowClasses(), [
        "corner-window",
        "corner-window--end",
        "corner-window--pinned",
    ]);
    assertEquals(cornerWindowClasses({ corner: "start", inline: true }), [
        "corner-window",
        "corner-window--start",
    ]);
});

Deno.test("dialog is a medium sheet unless small or inline", () => {
    assertEquals(dialogClasses(), ["dialog", "panel", "sheet", "dialog--md"]);
    assertEquals(dialogClasses({ size: "sm", inline: true }), [
        "dialog",
        "panel",
        "dialog--sm",
        "dialog--inline",
    ]);
});

Deno.test("dropdown collapse and panel alignment", () => {
    assertEquals(dropdownClasses(), ["dropdown"]);
    assertEquals(dropdownClasses({ collapseBelow: "30rem" }), [
        "dropdown",
        "dropdown--collapse-30rem",
    ]);
    assertEquals(dropdownPanelClasses(), [
        "dropdown__panel",
        "dropdown__panel--align-start",
        "floating",
    ]);
    assertEquals(dropdownPanelClasses("end")[1], "dropdown__panel--align-end");
});

Deno.test("segmented control classes", () => {
    assertEquals(segmentedClasses({ variant: "subtle", size: "sm" }), [
        "segmented-control",
        "segmented-control--size-sm",
        "segmented-control--subtle",
    ]);
    assertEquals(
        segmentedClasses({ fill: true }).includes("segmented-control--fill"),
        true,
    );
    assertEquals(
        segmentedClasses({ fill: false }).includes("segmented-control--fill"),
        false,
    );
});

Deno.test("swatches", () => {
    const tone = { value: "a", label: "A", color: "red" };
    const theme = { ...tone, accent: "blue" };

    assertEquals(swatchPickerClasses("x"), ["swatch-picker", "x"]);
    assertEquals(swatchPickerClasses("x", true), [
        "swatch-picker",
        "swatch-picker--labelled",
        "x",
    ]);
    assertEquals(swatchClasses(tone), ["swatch-picker__option"]);
    assertEquals(swatchClasses(theme), [
        "swatch-picker__option",
        "swatch-picker__option--duo",
    ]);
    assertEquals(swatchStyle(tone), "--swatch-color: red");
    assertEquals(
        swatchStyle(theme),
        "--swatch-color: red; --swatch-accent: blue",
    );
});

Deno.test("option list and item classes", () => {
    assertEquals(optionListClasses(), ["option-list"]);
    assertEquals(optionListClasses("x"), ["option-list", "x"]);
    assertEquals(optionItemClasses("x"), ["option-item", "x"]);
});

Deno.test("tile classes and title", () => {
    assertEquals(tilePickerClasses({ size: "sm" }), [
        "tile-picker",
        "tile-picker--size-sm",
        "tile-picker--cards",
    ]);
    assertEquals(tilePickerClasses({ variant: "joined" }), [
        "tile-picker",
        "tile-picker--size-default",
        "tile-picker--joined",
    ]);
    assertEquals(tileClasses("x"), ["tile", "x"]);
    assertEquals(tileTitle("Poster"), "Poster");
    assertEquals(tileTitle("Poster", "Poster"), undefined);
    assertEquals(tileTitle("Poster face", "Poster"), "Poster face");
});

Deno.test("control row classes", () => {
    assertEquals(controlRowClasses({ disabled: true }), [
        "control-row",
        "control-row--disabled",
    ]);
    assertEquals(controlRowLabelClasses(), ["control-row__label"]);
    assertEquals(controlRowLabelClasses(true), [
        "control-row__label",
        "control-row__label--mono",
    ]);
});

Deno.test("autoplay is off, the default, or a number of seconds", () => {
    assertEquals(autoplaySeconds(false), undefined);
    assertEquals(autoplaySeconds(undefined), undefined);
    assertEquals(autoplaySeconds(0), undefined);
    assertEquals(autoplaySeconds(true), 6);
    assertEquals(autoplaySeconds(10), 10);
});

Deno.test("post classes", () => {
    assertEquals(postClasses(), ["post", "post--feed"]);
    assertEquals(
        postClasses({ variant: "boxed", featured: true, context: true }),
        ["post", "post--boxed", "post--featured", "post--context"],
    );
});

Deno.test("post action is pressed or filled only when asked", () => {
    assertEquals(postActionClasses(), ["post-action"]);
    assertEquals(postActionClasses({ pressed: true, filled: true }), [
        "post-action",
        "post-action--pressed",
        "post-action--filled",
    ]);
    assertEquals(postActionClasses({ end: true }), [
        "post-action",
        "post-action--end",
    ]);
});

Deno.test("counts are compact beside an action, whole in the stats row, and absent at zero", () => {
    assertEquals(formatCount(0), "");
    assertEquals(formatCount(undefined), "");
    assertEquals(formatCount(Number.NaN), "");
    assertEquals(formatCount(48), "48");
    assertEquals(formatCount(1204), "1.2K");
    assertEquals(formatCount(38900), "38.9K");
    assertEquals(formatCount(1204, { compact: false }), "1,204");
});

Deno.test("tab classes and ids", () => {
    assertEquals(tabListClasses("x"), ["tab-list", "x"]);
    assertEquals(tabPanelClasses(), ["tab-panel"]);
    assertEquals(tabId("inspector", "look"), "inspector-tab-look");
    assertEquals(tabPanelId("inspector", "look"), "inspector-panel-look");
});

Deno.test("combobox classes and ids", () => {
    assertEquals(comboboxClasses("x"), ["combobox", "x"]);
    assertEquals(comboboxPrefix("icons", "icon"), "icons");
    assertEquals(comboboxPrefix(undefined, "icon"), "combobox-icon");
    assertEquals(comboboxListId("icons"), "icons-listbox");
    assertEquals(comboboxOptionId("icons", 3), "icons-option-3");
    assertEquals(showsValue({ value: "heart", label: "Heart" }), false);
    assertEquals(showsValue({ value: "eu-west", label: "Europe" }), true);
});

Deno.test("ruler classes, and a tick's inline position", () => {
    assertEquals(rulerClasses(), ["ruler"]);
    assertEquals(rulerClasses("wide"), ["ruler", "wide"]);
    assertEquals(rulerTickStyle({ at: 32.5, label: "32.5" }), "--at:32.5");
});

Deno.test("search field classes", () => {
    assertEquals(searchFieldClasses(), ["search-field"]);
    assertEquals(searchFieldClasses("wide"), ["search-field", "wide"]);
});
