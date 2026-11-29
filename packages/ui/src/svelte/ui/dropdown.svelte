<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { initDropdown } from "../../behaviours/dropdown.ts";
import type {
    ButtonSize,
    ButtonTone,
    ButtonVariant,
} from "../../components/button.ts";
import {
    type DropdownAlign,
    type DropdownCollapse,
    dropdownClasses,
    dropdownLabelClasses,
    dropdownPanelClasses,
} from "../../components/dropdown.ts";
import type { IconName } from "../../icons.ts";
import Icon from "../icon.svelte";
import Button from "./button.svelte";

/**
 * A button that opens a panel of anything in the children. Built on the
 * native popover attribute, so it opens, closes on Esc or an outside click,
 * and returns focus without JS.
 *
 * Anchored under its button where CSS anchor positioning is supported, and
 * centred on screen elsewhere. A tall panel scrolls within the space it has.
 * Following an in-page link inside it closes it (a line of script), so a
 * menu of anchors doesn't sit over the section it jumped to.
 */
interface BaseProps extends HTMLAttributes<HTMLDivElement> {
    /** Unique on the page: ties the button to its panel (which gets this id). */
    id: string;
    /** The button's text. */
    label: string;
    /** Shown before the label. Only the built-in icons (see icons.ts). */
    icon?: `lucide:${IconName}`;
    /** Heading inside the panel, with a close button beside it. */
    title?: string;
    /** Which edge of the button the panel lines up with. */
    align?: DropdownAlign;
    /** The button's hover text, as `title` on the root would also show over the panel. */
    triggerTitle?: string;
    variant?: ButtonVariant;
    tone?: ButtonTone;
    /** The button's size: one of the text sizes, as it always has a label. */
    size?: Extract<ButtonSize, "sm" | "default" | "lg">;
    /**
     * Below this container width, the button drops its chevron and shows
     * its label to screen readers only, leaving the icon.
     */
    collapseBelow?: DropdownCollapse;
    children?: Snippet;
}

type Props = BaseProps &
    (
        | { hideLabel?: false }
        /** The button shows the icon and chevron, and the label is for screen readers only. */
        | { hideLabel: true; icon: `lucide:${IconName}` }
    );

const {
    id,
    label,
    icon,
    title,
    align = "start",
    triggerTitle,
    variant = "outline",
    tone = "neutral",
    size,
    collapseBelow,
    hideLabel,
    class: className,
    children,
    ...rest
}: Props = $props();

let root: HTMLDivElement | undefined = $state();

$effect(() => (root ? initDropdown(root) : undefined));
</script>

<!-- biome-ignore format: Svelte renders whitespace between siblings as text, which Astro doesn't -->
<div
    bind:this={root}
    class={dropdownClasses({ collapseBelow, hideLabel, class: className as string })}
    {...rest}
    ><Button
        class="dropdown__trigger"
        {variant}
        {tone}
        {size}
        popovertarget={id}
        title={triggerTitle}
        >{#if icon}<Icon name={icon} aria-hidden="true" />{/if}<span class={dropdownLabelClasses(hideLabel)}>{label}</span
        ><Icon
            name="lucide:chevron-down"
            class="dropdown__chevron"
            aria-hidden="true"
        /></Button
    ><div class={dropdownPanelClasses(align)} {id} popover
        >{#if title}<div class="dropdown__header"
            ><p class="dropdown__title text-label">{title}</p
            ><Button
                size="icon"
                variant="ghost"
                tone="neutral"
                popovertarget={id}
                popovertargetaction="hide"
                aria-label={`Close ${title}`}
                ><Icon name="lucide:x" aria-hidden="true" /></Button
            ></div
        >{/if}{@render children?.()}</div
    ></div
>
