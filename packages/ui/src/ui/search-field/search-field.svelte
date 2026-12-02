<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";
import Kbd from "../kbd/kbd.svelte";
import { initSearchField } from "./search-field.behaviour.ts";
import { searchFieldClasses } from "./search-field.ts";

/**
 * A search input. `shortcut` focuses it from anywhere but another field, and
 * Escape clears it. Bind `value`.
 */
interface Props extends Omit<HTMLInputAttributes, "type"> {
    /** Accessible name, and the placeholder unless `placeholder` is set. */
    label: string;
    /** The one key that focuses the field, such as `/`. */
    shortcut?: string;
}

let {
    label,
    shortcut,
    placeholder,
    value = $bindable(),
    class: className,
    ...rest
}: Props = $props();

let root: HTMLDivElement | undefined = $state();

$effect(() => (root ? initSearchField(root) : undefined));
</script>

<!-- biome-ignore format: Svelte renders whitespace between sibling elements as text, which Astro doesn't -->
<div bind:this={root} class={[searchFieldClasses(), className]}
    ><input
        class="field input search-field__input"
        type="search"
        aria-label={label}
        aria-keyshortcuts={shortcut}
        placeholder={placeholder ?? label}
        bind:value
        {...rest}
    >{#if shortcut}<Kbd class="search-field__hint" aria-hidden="true">{shortcut}</Kbd>{/if}</div
>
