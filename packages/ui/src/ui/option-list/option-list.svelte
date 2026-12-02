<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLFieldsetAttributes } from "svelte/elements";
import { optionListClasses } from "./option-list.ts";

/**
 * A frameless list of <OptionItem> rows under a small label. The rows are
 * plain radios, so it submits with a form. Each list needs its own `name`.
 */
interface Props extends HTMLFieldsetAttributes {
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
<fieldset class={[optionListClasses(), className]} {disabled} {...rest}>
    <legend class="option-list__label">{label}</legend>{@render children?.()}
</fieldset>
