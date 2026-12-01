<script lang="ts">
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.svelte";
import { checkedWidth, pickedWidth, remText, widthOptions } from "./widths.ts";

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

const options = $derived(widthOptions(maxRem));
const checked = $derived(checkedWidth(value));
const text = $derived(remText(rem));
</script>

<div class="bench-widths">
    <div
        onchange={(event) => {
            onpick(pickedWidth((event.target as HTMLInputElement).value));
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
