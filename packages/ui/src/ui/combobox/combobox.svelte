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
    comboboxListClasses,
    comboboxListId,
    comboboxOptionId,
    comboboxPrefix,
    keyShortcuts,
    shortcutLabel,
    showsValue,
} from "./combobox.ts";

export type { ComboboxOption };

/**
 * A text field with a list of options to pick from, which narrows as you
 * type. Only an option can be the value: leaving the field puts the last
 * pick back. The input holds the option's value, so it submits with a form.
 * Bind `value`; `onchange` is called with the new value when an option is
 * picked. Pressing Ctrl+K or Meta+K (for `shortcut="k"`) anywhere in the page
 * focuses the input and opens the list. A hint shows the keys while the field
 * is idle.
 *
 * Without JS it's a plain text field, with no hint.
 */
interface Props
    extends Omit<HTMLAttributes<HTMLDivElement>, "id" | "onchange"> {
    name: string;
    /** Accessible name. Comboboxes have no visible label of their own. */
    label: string;
    options: ComboboxOption[];
    /** The picked option's value. */
    value?: string;
    placeholder?: string;
    /** Prefix of the listbox and option ids. Unique in the page; made from `name` if left out. */
    id?: string;
    /** The key that takes the focus with Ctrl or Meta, such as `k`. The first visible combobox on a key gets it. */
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

// Reads `options` too, since the behaviour takes its options from the DOM when it binds.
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

<!-- biome-ignore-start lint/a11y/noNoninteractiveElementToInteractiveRole: it's a <ul> so the list keeps its semantics -->
<!-- biome-ignore-start lint/a11y/useFocusableInteractive: the options are never focused; the input points at them with aria-activedescendant -->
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
        >{#each options as option, index (option.value)}<li
                class="bar combobox__option"
                role="option"
                id={comboboxOptionId(prefix, index)}
                data-value={option.value}
                aria-selected={option === picked ? "true" : "false"}
                >{#if option.icon}<Icon name={option.icon as IconName} aria-hidden="true" />{/if}<span class="bar__fill bar__fill--truncate combobox__label">{option.label}</span
                >{#if showsValue(option)}<span class="combobox__value" aria-hidden="true">{option.value}</span>{/if}</li
            >{/each}</ul
    ><div class="combobox__empty" role="status"></div
></div>
<!-- biome-ignore-end lint/a11y/useFocusableInteractive: see above -->
<!-- biome-ignore-end lint/a11y/noNoninteractiveElementToInteractiveRole: see above -->
