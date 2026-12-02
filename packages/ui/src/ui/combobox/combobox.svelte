<script lang="ts">
import type { ComponentProps } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import Icon from "../icon/icon.svelte";
import Kbd from "../kbd/kbd.svelte";
import { initCombobox } from "./combobox.behaviour.ts";
import {
    type ComboboxOption,
    comboboxAnchor,
    comboboxClasses,
    comboboxGroupId,
    comboboxListClasses,
    comboboxListId,
    comboboxOptionId,
    comboboxPrefix,
    groupRuns,
    keyShortcuts,
    shortcutLabel,
    showsValue,
} from "./combobox.ts";

export type { ComboboxOption };

/**
 * A text field with a filtered list. Only an option can be the value. Bind
 * `value`; `onchange` gets the new value on a pick.
 */
interface Props
    extends Omit<HTMLAttributes<HTMLDivElement>, "id" | "onchange"> {
    name: string;
    /** Accessible name; there's no visible label. */
    label: string;
    options: ComboboxOption[];
    value?: string;
    placeholder?: string;
    /** Id prefix of the listbox and options. Made from `name` if left out. */
    id?: string;
    /** With Ctrl or Meta, focuses the first visible combobox on this key. */
    shortcut?: string;
    onchange?: (value: string) => void;
}

let {
    name,
    label,
    options,
    value = $bindable(),
    placeholder,
    id,
    shortcut,
    onchange,
    class: className,
    ...rest
}: Props = $props();

type IconName = ComponentProps<typeof Icon>["name"];

let root: HTMLDivElement | undefined = $state();

const prefix = $derived(comboboxPrefix(id, name));
const anchor = $derived(comboboxAnchor(prefix));
const picked = $derived(options.find((option) => option.value === value));
const runs = $derived(groupRuns(options));

// Reads `options` too: the behaviour takes them from the DOM when it binds.
$effect(() => {
    if (!root || !options) return;

    const controller = new AbortController();
    root.addEventListener(
        "comboboxchange",
        (event) => {
            value = (event as CustomEvent<{ value: string }>).detail.value;
            onchange?.(value);
        },
        { signal: controller.signal },
    );
    // Set here, not in the markup, so the server HTML matches Astro's
    root.dataset.icon = "manual";
    const cleanup = initCombobox(root);

    return () => {
        controller.abort();
        cleanup();
    };
});
</script>

<!-- biome-ignore-start lint/a11y/noNoninteractiveElementToInteractiveRole: they're a <ul> and <li> so the list keeps its semantics -->
<!-- biome-ignore-start lint/a11y/useFocusableInteractive: the options are never focused; the input points at them with aria-activedescendant -->
<!-- biome-ignore-start lint/a11y/useSemanticElements: a <fieldset> isn't allowed inside a listbox -->
<!-- biome-ignore format: no whitespace between the row's elements, like Astro -->
{#snippet row(
    option: ComboboxOption,
    index: number,
)}
    <li
        class="bar combobox__option"
        role="option"
        id={comboboxOptionId(prefix, index)}
        data-value={option.value}
        aria-selected={option === picked ? "true" : "false"}
        >{#if option.icon}<Icon name={option.icon as IconName} aria-hidden="true" />{/if}<span class="bar__fill bar__fill--truncate combobox__label">{option.label}</span
        >{#if option.meta}<span class="combobox__meta">{option.meta}</span>{:else if showsValue(option)}<span class="combobox__value" aria-hidden="true">{option.value}</span>{/if}</li
    >
{/snippet}

<!-- biome-ignore format: Svelte renders whitespace between sibling elements as text, which Astro doesn't -->
<div bind:this={root} class={[comboboxClasses(), className]} {...rest}
    >{#if picked?.icon}<span class="combobox__icon" aria-hidden="true"
            ><Icon name={picked.icon as IconName} aria-hidden="true" /></span
        >{/if}<input
        class="field combobox__input"
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded="false"
        aria-controls={comboboxListId(prefix)}
        autocomplete="off"
        spellcheck="false"
        {name}
        value={picked?.value ?? ""}
        {placeholder}
        aria-keyshortcuts={shortcut && keyShortcuts(shortcut)}
        data-shortcut={shortcut}
        style="anchor-name: {anchor}"
    >{#if shortcut}<Kbd class="combobox__hint" aria-hidden="true">{shortcutLabel(shortcut, false)}</Kbd>{/if}<span class="combobox__chevron" aria-hidden="true"
        ><Icon name="lucide:chevron-down" aria-hidden="true" /></span
    ><ul
        class={comboboxListClasses()}
        popover="manual"
        role="listbox"
        id={comboboxListId(prefix)}
        aria-label={label}
        style="position-anchor: {anchor}"
        >{#each runs as run (run.start)}{#if run.group === undefined}{#each run.items as option, offset (option.value)}{@render row(option, run.start + offset)}{/each}{:else}<li class="combobox__group" role="presentation"
                ><ul class="combobox__group-list" role="group" aria-labelledby={comboboxGroupId(prefix, run.start)}
                    ><li class="combobox__group-label" role="presentation" id={comboboxGroupId(prefix, run.start)}>{run.group}</li
                    >{#each run.items as option, offset (option.value)}{@render row(option, run.start + offset)}{/each}</ul
            ></li
            >{/if}{/each}</ul
    ><div class="combobox__empty" role="status"></div
></div>
<!-- biome-ignore-end lint/a11y/useSemanticElements: see above -->
<!-- biome-ignore-end lint/a11y/useFocusableInteractive: see above -->
<!-- biome-ignore-end lint/a11y/noNoninteractiveElementToInteractiveRole: see above -->
