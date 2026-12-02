<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";

/** The single-line text types. Other types have their own components. */
type InputType =
    | "text"
    | "email"
    | "password"
    | "search"
    | "tel"
    | "url"
    | "number";

/** A single-line text field. Set `aria-invalid` for errors found elsewhere. */
interface Props extends Omit<HTMLInputAttributes, "type"> {
    /** Accessible name; there's no visible label. */
    label: string;
    type?: InputType;
}

const { label, type = "text", class: className, ...rest }: Props = $props();
</script>

<input
    class={["field", "input", className]}
    {type}
    aria-label={label}
    {...rest}
>
