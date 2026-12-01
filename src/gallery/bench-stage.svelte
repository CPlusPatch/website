<script lang="ts">
import PreviewFrame from "@cpluspatch/ui/ui/preview-frame/preview-frame.svelte";
import { isFillWidth } from "@cpluspatch/ui/ui/preview-frame/preview-frame.ts";
import { onMount } from "svelte";
import type { Backdrop } from "./bench.ts";
import BenchChip from "./bench-chip.svelte";
import { applyStage, fit } from "./fit-frame.ts";
import { followQuery, frameUrl, sendQuery, splitUrl } from "./play-frame.ts";
import { PREVIEW_SNAPS } from "./widths.ts";

/**
 * The bench's stage: one page of stories in a frame, grown to its height,
 * and as wide as the reader sets it (the preview frame's edge or ruler).
 * A new `url`, or new look `params`, moves the frame with location.replace(),
 * so it adds no history entry of its own. A new query on the page already
 * shown goes to the page as a message instead, so a live story changes
 * without a reload (play-frame.ts). Without JS the frame stays on its first url.
 */
type Props = {
    url: string;
    /** The look's URL params, which the page reads. The url's query wins over them. */
    params?: Record<string, string>;
    /** Names what's on the stage, for the frame's title. */
    title: string;
    /** Names the stage in a chip over its frame, while it's one of the compare panes. */
    label?: string;
    /** A story link in the page, as its hash. True if handled. */
    onhashlink?: (hash: string) => boolean;
    /** The frame's width in px, when it changes. */
    onwidth?: (px: number) => void;
    /** The preview frame's width: "fill" at the container's, else its rem. Also its rem, for Fill, and its widest rem. */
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
// The src stays the first url: later ones go through location.replace() or a message.
// svelte-ignore state_referenced_locally
const initial = url;
let shown = splitUrl(initial);
// svelte-ignore state_referenced_locally
let shownParams = JSON.stringify(params);

export const setStage = (backdrop: Backdrop, outline: boolean) =>
    applyStage(frame, backdrop, outline);

const range = () =>
    root?.querySelector<HTMLInputElement>(".preview-frame__range");

/** Sets the preview frame's width in rem, or "fill", as the reader would with its ruler. */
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

    // The compare panes follow the frame's width, and the toolbar's text.
    const observer = new ResizeObserver(() => {
        onwidth?.(Math.round(frame?.getBoundingClientRect().width ?? 0));
        report();
    });
    observer.observe(frame);
    // The chip sticks below the ruler, once the ruler shows and where it sticks.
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
    // The ruler's and the edge's changes, and the keys', all fire input on the range.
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
        // A centred story is 100dvh tall, so it keeps the last page's fitted height unless this is cleared.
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
/*
 * At least the column's height; with the compare panes, its frame is half
 * of that, as each pane's is, and the ruler is on top of that.
 * fit() grows the frame past it for a tall story.
 * A dot grid shows beside a narrowed frame, as a flat surface is too close
 * to most stories' backgrounds to mark where the frame ends.
 */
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

    /*
     * The ruler stays at the top of the scrolling column, with the stage's
     * background so the story scrolls under it. Its gap is padding, as a
     * margin would show the story through.
     */
    :global(.preview-frame__ruler) {
        position: var(--bench-ruler-position, sticky);
        top: 0;
        z-index: 1;
        margin-block-end: 0;
        padding-block-end: var(--space-xs);
        background-color: var(--color-surface);
    }

    /* The frame's content is as tall as the stage, for the iframe to fill. */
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
        /* Until the page loads and fit() sizes it. */
        height: 20rem;
        border: 0;
    }
}
</style>
