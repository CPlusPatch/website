<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLLabelAttributes } from "svelte/elements";
import Icon from "../icon/icon.svelte";
import { optionItemClasses } from "../option-list/option-list.ts";

/**
 * One row of an <OptionList>: a radio, a `label` and a check that shows
 * when it's picked. The children are an optional preview before the label,
 * hidden from assistive tech since it's only a picture.
 */
interface Props extends HTMLLabelAttributes {
    /** Which radio group it belongs to. */
    name: string;
    value: string;
    checked?: boolean;
    label: string;
    children?: Snippet;
}

const {
    name,
    value,
    checked = false,
    label,
    class: className,
    children,
    ...rest
}: Props = $props();
</script>

<!-- biome-ignore-start lint/a11y/noLabelWithoutControl: the radio is inside the label -->
<!-- biome-ignore format: whitespace between the elements is output, and Astro emits none -->
<label class={optionItemClasses(className as string)} {...rest}
    ><input class="visually-hidden" type="radio" {name} {value} {checked}
    ><span class="option-item__preview" aria-hidden="true">{@render children?.()}</span
    ><span class="option-item__label">{label}</span
    ><Icon name="lucide:check" class="option-item__check" aria-hidden="true" /></label
>
<!-- biome-ignore-end lint/a11y/noLabelWithoutControl: see above -->
