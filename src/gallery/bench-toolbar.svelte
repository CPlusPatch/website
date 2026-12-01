<script lang="ts">
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.svelte";
import type { Backdrop } from "./bench.ts";
import BenchCompact from "./bench-compact.svelte";
import BenchStageButtons from "./bench-stage-buttons.svelte";
import BenchWidths from "./bench-widths.svelte";
import { COMPARE_MODES, type CompareMode } from "./compare.ts";

/**
 * The bench's toolbar over the stage: its width on the left, then the compare
 * mode and the stage's settings on the right. A compact toolbar has them as
 * menus (see BenchCompact). The controls need JS, so they wait for `mounted`, and the row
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
    compare: CompareMode;
    stage: Backdrop;
    outline: boolean;
    /** The pick's page with the look, for Open alone. */
    href: string;
    onwidth: (width: number | "fill") => void;
    oncompare: (mode: CompareMode) => void;
    onstage: (stage: Backdrop) => void;
    onoutline: (outline: boolean) => void;
    /** Prefix of the control names. Unique in a page. */
    name?: string;
    /** Menus in place of the segmented controls, for a narrow bench. */
    compact?: boolean;
};

const {
    mounted,
    width,
    rem,
    maxRem,
    compare,
    stage,
    outline,
    href,
    onwidth,
    oncompare,
    onstage,
    onoutline,
    name = "bench",
    compact = false,
}: Props = $props();
</script>

<div class="bench-toolbar cluster" class:bench-toolbar--compact={compact}>
    {#if mounted && compact}
        <BenchCompact
            {name}
            {width}
            {rem}
            {maxRem}
            {compare}
            {stage}
            {outline}
            {href}
            {onwidth}
            {oncompare}
            {onstage}
            {onoutline}
        />
    {:else if mounted}
        <BenchWidths
            name={`${name}-width`}
            value={width}
            {rem}
            {maxRem}
            onpick={onwidth}
        />
        <div class="bench-toolbar__end cluster">
            <div
                onchange={(event) =>
                    oncompare(
                        (event.target as HTMLInputElement).value as CompareMode,
                    )}
            >
                <SegmentedControl
                    name={`${name}-compare`}
                    label="Compare"
                    options={COMPARE_MODES}
                    value={compare}
                    size="sm"
                    variant="subtle"
                />
            </div>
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
    --cluster-gap: var(--space-xs) var(--space-md);

    /* Never shrunk by the stage column, or a wrapped row hides under the stage. */
    flex: none;
    /* In a row (the story page), flex: none would keep it at its one-row width. */
    max-width: 100%;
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

/* The More menu goes to the end of a row, so the row is as wide as its place. */
.bench-toolbar--compact {
    box-sizing: border-box;
    width: 100%;
}

.bench-toolbar__end {
    --cluster-gap: var(--space-xs) var(--space-md);

    margin-inline-start: auto;
}
</style>
