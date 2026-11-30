<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLFieldsetAttributes } from "svelte/elements";
import {
    type SwatchOption,
    swatchClasses,
    swatchPickerClasses,
    swatchStyle,
} from "./swatch-picker.ts";

/**
 * A row of colour swatches, as plain radios in a fieldset, so it submits
 * with a form and can drive CSS through :has() without JS. Give each picker
 * its own `name`. An option with an `accent` is drawn as a two-colour swatch.
 * With `labelled`, the swatches are a grid of rows, each showing its option's
 * name beside the swatch.
 */
interface Props extends Omit<HTMLFieldsetAttributes, "name"> {
    name: string;
    /** Accessible name for the group. */
    label: string;
    options: SwatchOption[];
    /** The initially checked option, if any. */
    value?: string;
    /** Show each option's name beside its swatch, in a grid. */
    labelled?: boolean;
    /** A visible legend. Without it, `label` is a visually hidden one. */
    legend?: Snippet;
}

const {
    name,
    label,
    options,
    value,
    labelled,
    legend,
    class: className,
    ...rest
}: Props = $props();
</script>

<!-- biome-ignore-start lint/a11y/noLabelWithoutControl: the radio is inside the label -->
<fieldset
    class={[swatchPickerClasses(undefined, labelled), className]}
    {...rest}
>
    {#if legend}
        <legend class="swatch-picker__legend">
            {@render legend()}
        </legend>
    {:else}
        <legend class="visually-hidden">{label}</legend>
    {/if}
    {#each options as option (option.value)}
        {#if labelled}
            <label class="swatch-picker__row text-ui"
                ><input
                    class="visually-hidden"
                    type="radio"
                    {name}
                    value={option.value}
                    checked={option.value === value}
                ><span
                    class={swatchClasses(option)}
                    style={swatchStyle(option)}
                    aria-hidden="true"
                    {...option.attributes}
                ></span><span class="swatch-picker__name"
                    >{option.label}</span
                ></label
            >
        {:else}
            <label
                class={swatchClasses(option)}
                style={swatchStyle(option)}
                title={option.label}
                {...option.attributes}
                ><input
                    class="visually-hidden"
                    type="radio"
                    {name}
                    value={option.value}
                    checked={option.value === value}
                ><span class="visually-hidden">{option.label}</span></label
            >
        {/if}
    {/each}
</fieldset>
<!-- biome-ignore-end lint/a11y/noLabelWithoutControl: see above -->
