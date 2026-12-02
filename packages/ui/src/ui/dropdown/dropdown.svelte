<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { IconName } from "../../icons.ts";
import Button from "../button/button.svelte";
import type {
    ButtonSize,
    ButtonTone,
    ButtonVariant,
} from "../button/button.ts";
import Icon from "../icon/icon.svelte";
import PopoverHeader from "../popover-header/popover-header.svelte";
import { initDropdown } from "./dropdown.behaviour.ts";
import {
    type DropdownAlign,
    type DropdownCollapse,
    dropdownClasses,
    dropdownLabelClasses,
    dropdownPanelClasses,
} from "./dropdown.ts";

/**
 * A button that opens a panel of children on the native popover attribute.
 * Anchored under the button where CSS anchor positioning works, else centred.
 */
interface BaseProps extends HTMLAttributes<HTMLDivElement> {
    /** Unique on the page; ties the button to its panel. */
    id: string;
    label: string;
    /** Shown before the label. Only the built-in icons (see icons.ts). */
    icon?: `lucide:${IconName}`;
    /** Heading inside the panel, with a close button beside it. */
    title?: string;
    align?: DropdownAlign;
    /** Button hover text. On the root it would show over the panel. */
    triggerTitle?: string;
    /** Accessible name; must contain the visible label (WCAG 2.5.3). */
    triggerLabel?: string;
    variant?: ButtonVariant;
    tone?: ButtonTone;
    size?: Extract<ButtonSize, "sm" | "default" | "lg">;
    /** Below this container width, only the icon shows. */
    collapseBelow?: DropdownCollapse;
    children?: Snippet;
}

type Props = BaseProps &
    ({ hideLabel?: false } | { hideLabel: true; icon: `lucide:${IconName}` });

const {
    id,
    label,
    icon,
    title,
    align = "start",
    triggerTitle,
    triggerLabel,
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
    class={[dropdownClasses({ collapseBelow, hideLabel }), className]}
    {...rest}
    ><Button
        class="dropdown__trigger"
        {variant}
        {tone}
        {size}
        popovertarget={id}
        title={triggerTitle}
        aria-label={triggerLabel}
        >{#if icon}<Icon name={icon} aria-hidden="true" />{/if}<span class={dropdownLabelClasses(hideLabel)}>{label}</span
        ><Icon
            name="lucide:chevron-down"
            class="dropdown__chevron"
            aria-hidden="true"
        /></Button
    ><div class={dropdownPanelClasses(align)} {id} popover
        >{#if title}<PopoverHeader class="dropdown__header" target={id} {title} />{/if}{@render children?.()}</div
    ></div
>
