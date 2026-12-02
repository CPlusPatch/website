<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLFieldsetAttributes } from "svelte/elements";
import {
    type TilePickerSize,
    type TilePickerVariant,
    tilePickerClasses,
} from "./tile-picker.ts";

/**
 * A row of tiles that share its width, for choosing by look. Its children are
 * <Tile>s, plain radios. Give each picker's tiles the same `name`.
 */
interface Props extends HTMLFieldsetAttributes {
    label: string;
    size?: TilePickerSize;
    /** `joined` puts small previews in one frame; `cards` gives big ones room. */
    variant?: TilePickerVariant;
    disabled?: boolean;
    children?: Snippet;
}

const {
    label,
    size = "default",
    variant = "cards",
    disabled = false,
    class: className,
    children,
    ...rest
}: Props = $props();
</script>

<!-- biome-ignore format: whitespace between the elements is output, and Astro emits none -->
<fieldset
    class={[tilePickerClasses({ size, variant}), className]}
    {disabled}
    {...rest}
>
    <legend class="visually-hidden">{label}</legend>{@render children?.()}
</fieldset>
