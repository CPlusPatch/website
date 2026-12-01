<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { initBottomSheet } from "./bottom-sheet.behaviour.ts";
import { bottomSheetClasses, isOpen, type Snap } from "./bottom-sheet.ts";

/**
 * A panel fixed to the bottom edge of the viewport, with three heights
 * (`peek`, `half` and `full`) that a drag on the handle or the header, or the
 * keys on the handle, move between. It isn't modal: the page behind stays
 * usable.
 *
 * The children are, in order, the header and a <BottomSheetBody>. The header
 * is always visible and is where tabs or a title go. The body scrolls. The
 * peek is the handle plus the header: the behaviour sets its height in
 * `--bottom-sheet-peek` on the sheet's parent, so the page content beside the
 * sheet can pad itself by it. Bind `snap` to read and set the height.
 *
 * Without JS the handle is hidden, and a sheet at `peek` shows at `half`.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
    /** The height: bindable. */
    snap?: Snap;
    /** The handle's accessible name. */
    label?: string;
    children?: Snippet;
}

let {
    snap = $bindable("peek"),
    label = "Resize sheet",
    class: className,
    children,
    ...rest
}: Props = $props();

let root: HTMLDivElement | undefined = $state();

$effect(() => {
    if (!root) return;

    const controller = new AbortController();
    root.addEventListener(
        "bottomsheetchange",
        (event) => {
            snap = (event as CustomEvent<{ snap: Snap }>).detail.snap;
        },
        { signal: controller.signal },
    );
    const cleanup = initBottomSheet(root);

    return () => {
        controller.abort();
        cleanup();
    };
});
</script>

<!-- biome-ignore format: Svelte renders whitespace between siblings as text, which Astro doesn't -->
<div bind:this={root} class={[bottomSheetClasses(), className]} data-snap={snap} {...rest}
    ><button
        type="button"
        class="bottom-sheet__handle"
        aria-label={label}
        aria-expanded={isOpen(snap) ? "true" : "false"}
        hidden
        ><span class="bottom-sheet__grip" aria-hidden="true"></span></button
    >{@render children?.()}</div
>
