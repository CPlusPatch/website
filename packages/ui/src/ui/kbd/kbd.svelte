<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { initKbd } from "./kbd.behaviour.ts";

/**
 * A key in the children, or a combination in `keys`, one keycap each. Keys
 * use PC names, which Apple devices see as symbols with JS.
 */
interface Props extends HTMLAttributes<HTMLElement> {
    keys?: string[];
    children?: Snippet;
}

const { keys, class: className, children, ...rest }: Props = $props();

let root: HTMLElement | undefined = $state();

// Reads `keys` so a change binds the new keycaps again.
$effect(() => (root && keys ? initKbd(root) : undefined));
</script>

<!-- biome-ignore format: Svelte renders whitespace between sibling elements as text, which Astro doesn't -->
{#if keys}<kbd bind:this={root} class={["kbd", className]} {...rest}
    >{#each keys as key, i (`${i}:${key}`)}{#if i > 0}<span class="kbd__plus" aria-hidden="true">+</span>{/if}<kbd class="kbd__key" data-key={key}>{key}</kbd>{/each}</kbd
>{:else}<kbd class={["kbd", "kbd__key", className]} {...rest}>{@render children?.()}</kbd>{/if}
