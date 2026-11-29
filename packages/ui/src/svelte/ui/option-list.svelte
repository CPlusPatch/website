<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLFieldsetAttributes } from "svelte/elements";
import { optionListClasses } from "../../components/option-list.ts";

/**
 * A menu-like list of choices, for a panel: <OptionItem> rows with a small
 * visible label above them and no frame. The rows are plain radios, so it
 * submits with a form, and the arrow keys move the pick. Give each list's
 * rows the same `name`, and each list its own.
 */
interface Props extends HTMLFieldsetAttributes {
    /** The group's name, shown above the rows. */
    label: string;
    disabled?: boolean;
    children?: Snippet;
}

const {
    label,
    disabled = false,
    class: className,
    children,
    ...rest
}: Props = $props();
</script>

<!-- biome-ignore format: whitespace between the elements is output, and Astro emits none -->
<fieldset class={optionListClasses(className as string)} {disabled} {...rest}>
    <legend class="option-list__label">{label}</legend>{@render children?.()}
</fieldset>
