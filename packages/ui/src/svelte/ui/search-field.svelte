<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";
import { initSearchField } from "../../behaviours/search-field.ts";
import { searchFieldClasses } from "../../components/search-field.ts";
import Kbd from "./kbd.svelte";

/**
 * A search input, with a hint for the key that focuses it. Pressing
 * `shortcut` anywhere in the page but another field focuses the input, and
 * Escape clears it, firing a bubbling `input` event. The hint shows while the
 * field is empty and idle. `class` goes on the root, the rest on the input.
 * Bind `value`.
 *
 * Without JS it's a plain search field, with no hint.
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
<div bind:this={root} class={searchFieldClasses(className as string)}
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
