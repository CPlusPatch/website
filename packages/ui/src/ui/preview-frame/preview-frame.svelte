<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import Ruler from "../ruler/ruler.svelte";
import { initPreviewFrame } from "./preview-frame.behaviour.ts";
import {
    type PreviewWidth,
    previewFrameClasses,
    previewFrameTicks,
} from "./preview-frame.ts";

/**
 * A box whose width the reader sets, to try content at other widths. Drag
 * its right edge or use the ruler. Without JS the content fills the width.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
    /** Named widths in rem, marked on the ruler and snapped to. */
    widths?: PreviewWidth[];
    min?: number;
    /** The starting width in rem, or "fill" for the container's. */
    value?: number | "fill";
    label?: string;
    /** Keeps the width for the tab's session under this sessionStorage key. */
    storageKey?: string;
    readout?: boolean;
    children?: Snippet;
}

const {
    widths = [],
    min = 20,
    value = "fill",
    label = "Preview width",
    storageKey,
    readout = true,
    class: className,
    children,
    ...rest
}: Props = $props();

let root: HTMLDivElement | undefined = $state();

$effect(() => {
    if (root) return initPreviewFrame(root);
});
</script>

<!-- biome-ignore format: Svelte renders whitespace between siblings as text, which Astro doesn't -->
<div
    bind:this={root}
    class={[previewFrameClasses(), className]}
    data-min={min}
    data-value={value}
    data-widths={JSON.stringify(widths)}
    data-storage-key={storageKey}
    {...rest}
    ><div class="preview-frame__ruler"
        ><input
            class="preview-frame__range"
            type="range"
            step="any"
            {min}
            aria-label={label}
        >{#if readout}<span class="preview-frame__readout" aria-hidden="true"></span
        >{/if}<Ruler class="preview-frame__scale" ticks={previewFrameTicks(widths)} /></div
    ><div class="preview-frame__body"
        ><div class="preview-frame__content">{@render children?.()}</div
        ><div class="preview-frame__edge" aria-hidden="true"></div></div
    ></div
>
