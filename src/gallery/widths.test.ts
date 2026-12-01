/// <reference types="deno" />

import { assertEquals } from "@std/assert";
import {
    checkedWidth,
    pickedWidth,
    remText,
    widthLabel,
    widthOptions,
} from "./widths.ts";

Deno.test("widthOptions lists the named widths narrowest first, then Fill", () => {
    assertEquals(
        widthOptions(null).map((option) => option.label),
        ["Tiny", "Phone", "Tablet", "Fill"],
    );
});

Deno.test("widthOptions disables a width wider than the stage, within a hundredth", () => {
    const disabled = (maxRem: number | null) =>
        widthOptions(maxRem)
            .filter((option) => option.disabled)
            .map((option) => option.label);

    assertEquals(disabled(null), []);
    assertEquals(disabled(32.005), ["Tablet"]);
    assertEquals(disabled(31.9), ["Phone", "Tablet"]);
    assertEquals(disabled(10), ["Tiny", "Phone", "Tablet"]);
});

Deno.test("checkedWidth checks a named width, Fill or nothing", () => {
    assertEquals(checkedWidth("fill"), "fill");
    assertEquals(checkedWidth(null), undefined);
    assertEquals(checkedWidth(32), "32");
    assertEquals(checkedWidth(32.005), "32");
    assertEquals(checkedWidth(31.5), undefined);
});

Deno.test("pickedWidth reads Fill or a rem value", () => {
    assertEquals(pickedWidth("fill"), "fill");
    assertEquals(pickedWidth("24"), 24);
});

Deno.test("remText rounds to one decimal", () => {
    assertEquals(remText(null), "");
    assertEquals(remText(22.44), "22.4 rem");
    assertEquals(remText(24), "24 rem");
});

Deno.test("widthLabel names the width and its size", () => {
    assertEquals(widthLabel("fill", 22.4), "Fill 22.4 rem");
    assertEquals(widthLabel(24, 24), "Tiny 24 rem");
    assertEquals(widthLabel(31.5, 31.5), "Custom 31.5 rem");
    assertEquals(widthLabel("fill", null), "Fill");
    assertEquals(widthLabel(null, null), "Width");
});
