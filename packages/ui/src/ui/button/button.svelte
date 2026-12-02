<script lang="ts">
import type { Snippet } from "svelte";
import type {
    HTMLAnchorAttributes,
    HTMLButtonAttributes,
} from "svelte/elements";
import {
    type ButtonSize,
    type ButtonTone,
    type ButtonVariant,
    buttonClasses,
    isAnchor as linkRequested,
} from "./button.ts";

/**
 * Renders an <a> when `as="a"` or an `href` is given, else a <button>.
 * `variant` only changes the look, so a `link` button is still a <button>.
 */
type Props = Omit<HTMLButtonAttributes, "type"> &
    Omit<HTMLAnchorAttributes, "type"> & {
        as?: "button" | "a";
        type?: "button" | "submit" | "reset";
        variant?: ButtonVariant;
        tone?: ButtonTone;
        size?: ButtonSize;
        /** A spinner replaces the content, and the caller ignores clicks. */
        busy?: boolean;
        children?: Snippet;
    };

const {
    as,
    type,
    variant = "solid",
    tone = "primary",
    size = "default",
    busy = false,
    class: className,
    children,
    ...rest
}: Props = $props();

const busyAttributes = $derived(
    busy ? ({ "aria-busy": "true", "aria-disabled": "true" } as const) : {},
);
const isAnchor = $derived(linkRequested(as, rest.href));
const classes = $derived([buttonClasses({ variant, tone, size }), className]);
</script>

{#if isAnchor}
    <!-- biome-ignore lint/a11y/useValidAnchor: href comes from the rest props -->
    <a class={classes} {...rest as HTMLAnchorAttributes} {...busyAttributes}>
        {@render children?.()}
    </a>
{:else}
    <button
        type={type ?? "button"}
        class={classes}
        {...rest as HTMLButtonAttributes}
        {...busyAttributes}
    >
        {@render children?.()}
    </button>
{/if}
