<script lang="ts">
import type { Backdrop } from "./bench.ts";
import BenchChip from "./bench-chip.svelte";
import type { Copy } from "./compare.ts";
import { applyStage, fit } from "./fit-frame.ts";
import { followQuery, frameUrl, sendQuery, splitUrl } from "./play-frame.ts";

/**
 * One compare pane under the stage: the pick's page in a frame, with a chip
 * naming what differs from the look. The frame is as wide as the stage's and
 * as tall as its page. A new query on a live story's page goes to the frame
 * as a message, so it doesn't reload (play-frame.ts).
 */
type Props = {
    /** The pick's page (pickPath), with its query if it has one. */
    url: string;
    /** The look's URL params. The pane's own and the query's win over them. */
    params?: Record<string, string>;
    /** The pane's label and its own params. */
    pane: Copy;
    /** The pick's id, for the frame's title. */
    title: string;
    /** The stage frame's width in px, once known. */
    width: number | null;
};

const { url, params = {}, pane, title, width }: Props = $props();

let frame: HTMLIFrameElement | undefined = $state();

const parts = $derived(splitUrl(url));
const paneParams = $derived({ ...params, ...pane.params });
// In the markup, so the static story pages show the page. Later changes go through track().
// svelte-ignore state_referenced_locally
const initial = frameUrl(parts.path, paneParams, parts.query);

export const setStage = (backdrop: Backdrop, outline: boolean) =>
    applyStage(frame, backdrop, outline);

// The src is in the markup: a later query goes as a message, and a new look as a replace.
const track = (
    node: HTMLIFrameElement,
    next: { src: string; query: string; look: string },
) => {
    let { query, look } = next;
    fit(node);
    const unfollow = followQuery(node, () => query);

    return {
        update: (updated: { src: string; query: string; look: string }) => {
            const moved = updated.look !== look;
            if (!moved && updated.query === query) return;

            query = updated.query;
            look = updated.look;
            if (moved) node.contentWindow?.location.replace(updated.src);
            else sendQuery(node, query);
        },
        destroy: unfollow,
    };
};
</script>

<div class="bench-pane" style:--pane-width={width ? `${width}px` : "100%"}>
    <div class="bench-pane__frame">
        <BenchChip label={pane.label} params={paneParams} />
        <!-- Inert: a pane is to look at, and has a page's landmarks and tab stops. -->
        <iframe
            bind:this={frame}
            inert
            title={`${pane.label}: ${title}`}
            src={initial}
            loading="lazy"
            use:track={{
                src: frameUrl(parts.path, paneParams, parts.query),
                query: parts.query,
                look: JSON.stringify(paneParams),
            }}
        ></iframe>
    </div>
</div>

<style>
/* The column's backdrop shows in the gap above the frame, and beside a narrowed frame. */
.bench-pane {
    min-width: 0;
    padding-block-start: var(--space-md);
    background-color: var(--color-surface);
    background-image: radial-gradient(
        var(--color-border-strong) 1px,
        transparent 1px
    );
    background-size: var(--space-md) var(--space-md);
}

/* As tall as half the column at least, which the stage's frame is too. */
.bench-pane__frame {
    position: relative;
    display: flex;
    flex-direction: column;
    width: var(--pane-width);
    max-width: 100%;
    min-height: var(--bench-stage-height, 0px);

    iframe {
        display: block;
        flex: 1 0 auto;
        width: 100%;
        min-height: var(--bench-stage-min, 0);
        /* Until the page loads and fit() sizes it. */
        height: 12rem;
        border: 0;
    }
}
</style>
