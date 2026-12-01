<script lang="ts">
import OptionItem from "@cpluspatch/ui/ui/option-item/option-item.svelte";
import OptionList from "@cpluspatch/ui/ui/option-list/option-list.svelte";
import type { Backdrop } from "./bench.ts";

/**
 * What the stories stand on, as radio rows with a swatch of each, for a
 * panel. The bench keeps the pick and applies it in the frame.
 */
type Props = {
    stage: Backdrop;
    onstage: (stage: Backdrop) => void;
    /** Prefix of the radio name. Unique in a page. */
    name: string;
};

const { stage, onstage, name }: Props = $props();

const BACKDROPS: { value: Backdrop; label: string }[] = [
    { value: "plain", label: "Plain" },
    { value: "dots", label: "Dots" },
    { value: "surface", label: "Surface" },
];
</script>

<OptionList
    label="Backdrop"
    onchange={(event) =>
        onstage((event.target as HTMLInputElement).value as Backdrop)}
>
    {#each BACKDROPS as backdrop (backdrop.value)}
        <OptionItem
            name={`${name}-backdrop`}
            value={backdrop.value}
            label={backdrop.label}
            checked={backdrop.value === stage}
        >
            <span
                class="bench-backdrops__swatch bench-backdrops__swatch--{backdrop.value}"
            ></span>
        </OptionItem>
    {/each}
</OptionList>

<style>
/* Each backdrop as a small square of what the stories stand on. */
.bench-backdrops__swatch {
    display: block;
    box-sizing: border-box;
    width: 1.25rem;
    height: 1.25rem;
    border: var(--border-width) solid var(--color-border-strong);
}

.bench-backdrops__swatch--plain {
    background-color: var(--color-bg);
}

/* The stage's dots (story-page.astro) at half their pitch, so a few fit. */
.bench-backdrops__swatch--dots {
    background-color: var(--color-bg);
    background-image: radial-gradient(
        color-mix(in oklab, var(--color-text) 16%, transparent) 1px,
        transparent 1px
    );
    background-size: 6px 6px;
}

/* A square of the page on it, as --color-bg and --color-surface are too close to tell apart alone. */
.bench-backdrops__swatch--surface {
    background:
        linear-gradient(var(--color-bg), var(--color-bg)) center / 0.5rem 0.5rem
        no-repeat,
        var(--color-surface);
}
</style>
