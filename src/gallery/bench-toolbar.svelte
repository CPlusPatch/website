<script lang="ts">
import type { Backdrop } from "./bench.ts";
import BenchStageButtons from "./bench-stage-buttons.svelte";
import BenchWidths from "./bench-widths.svelte";

/**
 * The bench's toolbar over the stage: its width on the left, its settings on
 * the right. The controls need JS, so they wait for `mounted`, and the row
 * keeps its height until then.
 */
type Props = {
    /** Whether JS has run. */
    mounted: boolean;
    width: number | "fill" | null;
    /** The stage frame's width in rem. */
    rem: number | null;
    /** The widest the frame goes in rem, or null before it's known. */
    maxRem: number | null;
    stage: Backdrop;
    outline: boolean;
    /** The pick's page with the look, for Open alone. */
    href: string;
    onwidth: (width: number | "fill") => void;
    onstage: (stage: Backdrop) => void;
    onoutline: (outline: boolean) => void;
    /** Prefix of the control names. Unique in a page. */
    name?: string;
};

const {
    mounted,
    width,
    rem,
    maxRem,
    stage,
    outline,
    href,
    onwidth,
    onstage,
    onoutline,
    name = "bench",
}: Props = $props();
</script>

<div class="bench-toolbar">
    {#if mounted}
        <BenchWidths
            name={`${name}-width`}
            value={width}
            {rem}
            {maxRem}
            onpick={onwidth}
        />
        <div class="bench-toolbar__end">
            <BenchStageButtons
                {name}
                {stage}
                {outline}
                {href}
                {onstage}
                {onoutline}
            />
        </div>
    {/if}
</div>

<style>
/* Room for the controls, so the stage doesn't move when they appear. */
.bench-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-xs) var(--space-md);
    min-height: calc(
        var(--control-height-sm) +
        2 *
        var(--space-sm) +
        var(--border-width)
    );
    padding: var(--space-sm);
    background-color: var(--color-bg);
    border-block-end: var(--border-width) solid var(--border-color);
}

.bench-toolbar__end {
    margin-inline-start: auto;
}
</style>
