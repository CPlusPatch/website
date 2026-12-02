<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { initBottomSheet } from "./bottom-sheet.behaviour.ts";
import { bottomSheetClasses, isOpen, type Snap } from "./bottom-sheet.ts";

/**
 * A panel fixed to the bottom edge, at `peek`, `half` or `full`. Drag the
 * handle or header, or use keys on the handle. Not modal.
 *
 * Children: the header (always visible), then a `<BottomSheetBody>`. Bind
 * `snap` to read or set the height. Without JS, `peek` shows at `half`.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
    snap?: Snap;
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
        ><span class="grip" aria-hidden="true"></span></button
    >{@render children?.()}</div
>
