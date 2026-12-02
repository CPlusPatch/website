<script lang="ts">
import PreviewFrame from "@cpluspatch/ui/ui/preview-frame/preview-frame.svelte";
import { isFillWidth } from "@cpluspatch/ui/ui/preview-frame/preview-frame.ts";
import { onMount } from "svelte";
import type { Backdrop } from "./bench.ts";
import BenchChip from "./bench-chip.svelte";
import { applyStage, fit } from "./fit-frame.ts";
import { followQuery, frameUrl, sendQuery, splitUrl } from "./play-frame.ts";
import { PREVIEW_SNAPS } from "./widths.ts";

/** The stage: a page of stories in a frame, moved without a history entry. */
type Props = {
    url: string;
    /** The look's URL params. The url's query wins over them. */
    params?: Record<string, string>;
    title: string;
    /** Names the stage in a chip over its frame, in the compare panes. */
    label?: string;
    /** A story link in the page, as its hash. True if handled. */
    onhashlink?: (hash: string) => boolean;
    onwidth?: (px: number) => void;
    /** The preview width ("fill" or rem), and the widest rem it goes. */
    onresize?: (width: number | "fill", rem: number, max: number) => void;
};

const {
    url,
    params = {},
    title,
    label,
    onhashlink,
    onwidth,
    onresize,
}: Props = $props();

let root: HTMLDivElement | undefined = $state();
let frame: HTMLIFrameElement | undefined = $state();
// The src stays the first url: later ones go by location.replace() or message.
// svelte-ignore state_referenced_locally
const initial = url;
let shown = splitUrl(initial);
// svelte-ignore state_referenced_locally
let shownParams = JSON.stringify(params);

export const setStage = (backdrop: Backdrop, outline: boolean) =>
    applyStage(frame, backdrop, outline);

const range = () =>
    root?.querySelector<HTMLInputElement>(".preview-frame__range");

/** Sets the preview frame's width in rem, or "fill". */
export const setWidth = (width: number | "fill") => {
    const input = range();
    if (!input) return;

    input.value = width === "fill" ? input.max : String(width);
    input.dispatchEvent(new Event("input", { bubbles: true }));
};

const report = () => {
    const input = range();
    if (!input) return;

    const rem = Number(input.value);
    const max = Number(input.max);
    onresize?.(isFillWidth(rem, max) ? "fill" : rem, rem, max);
};

onMount(() => {
    if (!frame) return;

    fit(frame, { onHashLink: (hash) => onhashlink?.(hash) ?? false });
    const unfollow = followQuery(frame, () => shown.query);

    const observer = new ResizeObserver(() => {
        onwidth?.(Math.round(frame?.getBoundingClientRect().width ?? 0));
        report();
    });
    observer.observe(frame);
    // The chip sticks below the ruler.
    const ruler = root?.querySelector<HTMLElement>(".preview-frame__ruler");
    const clearRuler = new ResizeObserver(() => {
        if (!ruler) return;

        const sticks = getComputedStyle(ruler).position === "sticky";
        root?.style.setProperty(
            "--bench-chip-top",
            `${sticks ? ruler.offsetHeight : 0}px`,
        );
    });
    if (ruler) clearRuler.observe(ruler);
    // The ruler, the edge and the keys all fire input on the range.
    root?.addEventListener("input", report);
    report();

    return () => {
        observer.disconnect();
        clearRuler.disconnect();
        root?.removeEventListener("input", report);
        unfollow();
    };
});

$effect(() => {
    const next = splitUrl(url);
    const nextParams = JSON.stringify(params);
    const samePage = next.path === shown.path && nextParams === shownParams;
    if (samePage && next.query === shown.query) return;

    shown = next;
    shownParams = nextParams;
    if (!frame) return;

    if (samePage) sendQuery(frame, next.query);
    else {
        // A centred story is 100dvh tall, so it keeps the last fitted height.
        frame.style.height = "";
        frame.contentWindow?.location.replace(
            frameUrl(next.path, params, next.query),
        );
    }
});
</script>

<div class="bench-stage" bind:this={root}>
    <PreviewFrame
        class="bench-stage__frame"
        widths={PREVIEW_SNAPS}
        storageKey="gallery-preview-width"
        readout={false}
    >
        {#if label}
            <BenchChip {label} {params} />
        {/if}
        <iframe
            bind:this={frame}
            name="stage"
            title={label ? `${label}: ${title}` : `Stage: ${title}`}
            src={initial}
        ></iframe>
    </PreviewFrame>
</div>

<style>
/* At least the column's height, or half with the compare panes. */
/* The dot grid marks a narrowed frame's edge; a flat one blends in. */
.bench-stage {
    display: flex;
    flex-direction: column;
    min-height: var(--bench-stage-height, 100%);
    min-width: 0;
    background-color: var(--color-surface);

    :global(.bench-stage__frame) {
        flex: 1 0 auto;
    }

    :global(.preview-frame__body) {
        background-image: radial-gradient(
            var(--color-border-strong) 1px,
            transparent 1px
        );
        background-size: var(--space-md) var(--space-md);
    }

    /* Padding for the gap, as a margin would show the story through. */
    :global(.preview-frame__ruler) {
        position: var(--bench-ruler-position, sticky);
        top: 0;
        z-index: 1;
        margin-block-end: 0;
        padding-block-end: var(--space-xs);
        background-color: var(--color-surface);
    }

    :global(.preview-frame__content) {
        position: relative;
        display: flex;
        flex-direction: column;
        min-height: var(--bench-stage-height, 0px);
    }

    iframe {
        display: block;
        flex: 1 0 auto;
        width: 100%;
        min-height: var(--bench-stage-min, 0);
        /* Until fit() sizes it. */
        height: 20rem;
        border: 0;
    }
}
</style>
