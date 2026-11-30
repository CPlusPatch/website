<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import Button from "../button/button.svelte";
import Icon from "../icon/icon.svelte";

/**
 * The title of a popover, with a button that closes it beside it. Dropdown
 * and CornerWindow draw theirs with this.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
    /** Id of the popover the close button closes. */
    target: string;
    /** The heading text. The close button is named "Close" and this. */
    title: string;
    /** Set on the title, for a popover that `aria-labelledby` points at. */
    titleId?: string;
    /** The close button takes focus when the popover opens. */
    autofocus?: boolean;
}

const {
    target,
    title,
    titleId,
    autofocus,
    class: className,
    ...rest
}: Props = $props();
</script>

<!-- biome-ignore format: Svelte renders whitespace between siblings as text, which Astro doesn't -->
<div class={["popover-header bar", className]} {...rest}
    ><p class="popover-header__title bar__fill text-label" id={titleId}>{title}</p
    ><Button
        size="icon"
        variant="ghost"
        tone="neutral"
        popovertarget={target}
        popovertargetaction="hide"
        aria-label={`Close ${title}`}
        {...(autofocus ? { autofocus: true } : {})}
        ><Icon name="lucide:x" aria-hidden="true" /></Button
    ></div
>
