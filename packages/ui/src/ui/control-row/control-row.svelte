<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { controlRowClasses, controlRowLabelClasses } from "./control-row.ts";

/**
 * A setting: label and readout on a line, the control (the children) below.
 * Point `for` at the control's id, or use `labelId`.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
    label: string;
    value?: string;
    /** Shown in place of `value`, in the muted colour. */
    note?: string;
    noteId?: string;
    /** The id of the control. The label is then a <label>, else a <span>. */
    for?: string;
    labelId?: string;
    /** Dims the control, not the header. Disable the control itself too. */
    disabled?: boolean;
    mono?: boolean;
    children?: Snippet;
}

const {
    label,
    value,
    note,
    noteId,
    for: controlId,
    labelId,
    disabled = false,
    mono = false,
    class: className,
    children,
    ...rest
}: Props = $props();

const labelClass = $derived(controlRowLabelClasses(mono));
</script>

<!-- biome-ignore format: whitespace between the elements is output, and Astro emits none -->
<div
    class={[controlRowClasses({ disabled}), className]}
    {...rest}
>
    <div class="control-row__header">
        {#if controlId}
            <label class={labelClass} for={controlId}>{label}</label>
        {:else}
            <span class={labelClass} id={labelId}>{label}</span>
        {/if}
        {#if note}
            <span class="control-row__note" id={noteId}>{note}</span>
        {:else if value}
            <span class="control-row__value" aria-hidden="true">{value}</span>
        {/if}
    </div
    ><div class="control-row__control">{@render children?.()}</div>
</div>
