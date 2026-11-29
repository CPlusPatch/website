<script lang="ts">
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.svelte";
import { PREVIEW_SNAPS } from "./widths.ts";

/**
 * The stage's width: the named widths and Fill as a segmented control, then
 * the width in rem. A width that is none of them checks nothing. The bench
 * sets the frame, and tells this the width it has.
 */
type Props = {
    /** The stage frame's width in rem, "fill" at the container's, or null before it's known. */
    value: number | "fill" | null;
    /** The width in rem, also at Fill, for the readout. */
    rem: number | null;
    /** The widest the frame goes in rem, or null before it's known. A wider named width is disabled. */
    maxRem: number | null;
    onpick: (width: number | "fill") => void;
    /** Prefix of the control name. Unique among the controls in a page. */
    name?: string;
};

const { value, rem, maxRem, onpick, name = "bench" }: Props = $props();

// Narrowest first, as they read left to right.
const presets = [...PREVIEW_SNAPS].sort((a, b) => a.rem - b.rem);
const options = $derived([
    ...presets.map((preset) => ({
        value: String(preset.rem),
        label: preset.name,
        // Within a hundredth of the max is the max (SAME in preview-width.ts).
        disabled: maxRem !== null && preset.rem > maxRem + 0.01,
    })),
    { value: "fill", label: "Fill" },
]);

// Closer than the preview frame tells two widths apart (SAME in preview-width.ts).
const checked = $derived.by(() => {
    if (value === "fill") return "fill";
    if (value === null) return undefined;
    const preset = presets.find((p) => Math.abs(p.rem - value) < 0.01);

    return preset && String(preset.rem);
});

// One decimal, as the preview frame's own text.
const text = $derived(rem === null ? "" : `${Math.round(rem * 10) / 10} rem`);
</script>

<div class="bench-widths">
    <div
        onchange={(event) => {
            const picked = (event.target as HTMLInputElement).value;
            onpick(picked === "fill" ? "fill" : Number(picked));
        }}
    >
        <SegmentedControl
            {name}
            label="Stage width"
            {options}
            value={checked}
            size="sm"
            variant="subtle"
        />
    </div>
    <span class="bench-widths__readout text-meta" aria-hidden="true">
        {text}
    </span>
</div>

<style>
.bench-widths {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    min-width: 0;
}

/* Wide enough for "53.1 rem", so the toolbar doesn't shift as it changes. */
.bench-widths__readout {
    min-width: 8ch;
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}
</style>
