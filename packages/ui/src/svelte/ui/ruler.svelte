<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import {
    type RulerTick,
    rulerClasses,
    rulerTickStyle,
} from "../../components/ruler.ts";

/**
 * A horizontal scale: a line with a numbered mark at each tick. It's
 * decorative (`aria-hidden`), as it repeats the value of a control. Marks
 * past its width are cut off.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
    /** The marks: `at` in rem from the left edge, and the text under it. */
    ticks: RulerTick[];
}

const { ticks, class: className, ...rest }: Props = $props();
</script>

<!-- biome-ignore format: Svelte renders whitespace between siblings as text, which Astro doesn't -->
<div class={rulerClasses(className as string)} aria-hidden="true" {...rest}
    >{#each ticks as tick (tick.at)}<span class="ruler__tick" style={rulerTickStyle(tick)} data-at={tick.at}>{tick.label}</span>{/each}</div
>
