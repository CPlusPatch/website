<script lang="ts">
import type { Backdrop } from "./bench.ts";
import BenchChip from "./bench-chip.svelte";
import type { Copy } from "./compare.ts";
import { applyStage, fit } from "./fit-frame.ts";
import { followQuery, frameUrl, sendQuery, splitUrl } from "./play-frame.ts";

/** One compare pane: the pick's page in a frame, with a chip for the change. */
type Props = {
    /** The pick's page (pickPath), with its query. */
    url: string;
    /** The look's URL params. The pane's own and the query's win over them. */
    params?: Record<string, string>;
    pane: Copy;
    title: string;
    /** The stage frame's width in px, once known. */
    width: number | null;
};

const { url, params = {}, pane, title, width }: Props = $props();

let frame: HTMLIFrameElement | undefined = $state();

const parts = $derived(splitUrl(url));
const paneParams = $derived({ ...params, ...pane.params });
// In the markup, so the static story pages show the page.
// svelte-ignore state_referenced_locally
const initial = frameUrl(parts.path, paneParams, parts.query);

export const setStage = (backdrop: Backdrop, outline: boolean) =>
    applyStage(frame, backdrop, outline);

// A later query goes as a message, and a new look as a replace.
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
        <!-- Inert: the page's landmarks and tab stops aren't for use here. -->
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
        /* Until fit() sizes it. */
        height: 12rem;
        border: 0;
    }
}
</style>
