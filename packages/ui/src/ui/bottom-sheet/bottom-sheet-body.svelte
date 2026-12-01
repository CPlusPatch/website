<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { bottomSheetBodyClasses } from "./bottom-sheet.ts";

/** The scrolling part of a <BottomSheet>: its children, after the header. */
interface Props extends HTMLAttributes<HTMLDivElement> {
    children?: Snippet;
}

const { class: className, children, ...rest }: Props = $props();
</script>

<!-- biome-ignore-start lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- biome-ignore format: Svelte renders whitespace around the children as text, which Astro doesn't -->
<div class={[bottomSheetBodyClasses(), className]} tabindex="0" {...rest}>{@render children?.()}</div>
<!-- biome-ignore-end lint/a11y/noNoninteractiveTabindex: see above -->
