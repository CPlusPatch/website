import type { PreviewWidth } from "@cpluspatch/ui/ui/preview-frame/preview-frame.ts";

/** Typical viewport widths, for `?width=` and the preview frame's snaps. */
export const PREVIEW_WIDTHS = [
    { id: "tablet", name: "Tablet", width: "48rem" },
    { id: "phone", name: "Phone", width: "32rem" },
    { id: "tiny", name: "Tiny", width: "24rem" },
] as const;

export const PREVIEW_SNAPS: PreviewWidth[] = PREVIEW_WIDTHS.map((width) => ({
    name: width.name,
    rem: Number.parseFloat(width.width),
}));

/** Snap widths, narrowest first. */
export const SORTED_SNAPS: PreviewWidth[] = [...PREVIEW_SNAPS].sort(
    (a, b) => a.rem - b.rem,
);

export type WidthOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

/** Named widths, then Fill. One wider than the stage (`maxRem`) is disabled. */
export const widthOptions = (maxRem: number | null): WidthOption[] => [
    ...SORTED_SNAPS.map((preset) => ({
        value: String(preset.rem),
        label: preset.name,
        // Within a hundredth of the max is the max (SAME in preview-frame.ts).
        disabled: maxRem !== null && preset.rem > maxRem + 0.01,
    })),
    { value: "fill", label: "Fill" },
];

/** The option a width checks: none for a custom width or before it's known. */
export const checkedWidth = (
    value: number | "fill" | null,
): string | undefined => {
    if (value === "fill") return "fill";
    if (value === null) return undefined;
    // Closer than the preview frame tells two widths apart (SAME in preview-frame.ts).
    const preset = SORTED_SNAPS.find((p) => Math.abs(p.rem - value) < 0.01);

    return preset && String(preset.rem);
};

export const pickedWidth = (value: string): number | "fill" =>
    value === "fill" ? "fill" : Number(value);

/** The width in rem to one decimal, as the preview frame's own text. */
export const remText = (rem: number | null): string =>
    rem === null ? "" : `${Math.round(rem * 10) / 10} rem`;

/** A width as one label, like "Fill 22.4 rem" or "Custom 31.5 rem". */
export const widthLabel = (
    value: number | "fill" | null,
    rem: number | null,
): string => {
    const checked = checkedWidth(value);
    const name =
        value === null
            ? "Width"
            : (widthOptions(null).find((option) => option.value === checked)
                  ?.label ?? "Custom");

    return rem === null ? name : `${name} ${remText(rem)}`;
};
