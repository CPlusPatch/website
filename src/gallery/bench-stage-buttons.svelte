<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Dropdown from "@cpluspatch/ui/ui/dropdown/dropdown.svelte";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import OptionItem from "@cpluspatch/ui/ui/option-item/option-item.svelte";
import OptionList from "@cpluspatch/ui/ui/option-list/option-list.svelte";
import type { Backdrop } from "./bench.ts";

/**
 * The stage's own settings as icon buttons: what the stories stand on (a
 * menu), outlines on every box in them (a toggle) and the page opened alone
 * (a link). The bench keeps the settings and applies them in the frame.
 */
type Props = {
    stage: Backdrop;
    outline: boolean;
    /** The pick's page with the look, for Open alone. */
    href: string;
    onstage: (stage: Backdrop) => void;
    onoutline: (outline: boolean) => void;
    /** Prefix of the control names and ids. Unique in a page. */
    name: string;
};

const { stage, outline, href, onstage, onoutline, name }: Props = $props();

const BACKDROPS: { value: Backdrop; label: string }[] = [
    { value: "plain", label: "Plain" },
    { value: "dots", label: "Dots" },
    { value: "surface", label: "Surface" },
];
</script>

<div class="bench-stage-buttons">
    <Dropdown
        id={`${name}-backdrop-menu`}
        label="Backdrop"
        icon="lucide:grip"
        hideLabel
        triggerTitle="Backdrop"
        align="end"
        variant="ghost"
        tone="neutral"
        size="sm"
    >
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
                        class="bench-stage-buttons__swatch bench-stage-buttons__swatch--{backdrop.value}"
                    ></span>
                </OptionItem>
            {/each}
        </OptionList>
    </Dropdown>
    <Button
        variant="ghost"
        tone="neutral"
        size="icon-sm"
        aria-pressed={outline}
        aria-label="Outline boxes"
        title="Outline boxes"
        onclick={() => onoutline(!outline)}
    >
        <Icon name="lucide:square-dashed" aria-hidden="true" />
    </Button>
    <Button
        {href}
        variant="ghost"
        tone="neutral"
        size="icon-sm"
        aria-label="Open alone"
        title="Open alone"
    >
        <Icon name="lucide:external-link" aria-hidden="true" />
    </Button>
</div>

<style>
.bench-stage-buttons {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
}

/* A narrow menu, with the rows nearly to its edge. */
.bench-stage-buttons :global(.dropdown__panel) {
    width: 10rem;
    padding: var(--space-xs);
}

/* Each backdrop as a small square of what the stories stand on. */
.bench-stage-buttons__swatch {
    display: block;
    box-sizing: border-box;
    width: 1.25rem;
    height: 1.25rem;
    border: var(--border-width) solid var(--color-border-strong);
}

.bench-stage-buttons__swatch--plain {
    background-color: var(--color-bg);
}

/* The stage's dots (story-page.astro) at half their pitch, so a few fit. */
.bench-stage-buttons__swatch--dots {
    background-color: var(--color-bg);
    background-image: radial-gradient(
        color-mix(in oklab, var(--color-text) 16%, transparent) 1px,
        transparent 1px
    );
    background-size: 6px 6px;
}

/* A square of the page on it, as --color-bg and --color-surface are too close to tell apart alone. */
.bench-stage-buttons__swatch--surface {
    background:
        linear-gradient(var(--color-bg), var(--color-bg)) center / 0.5rem 0.5rem
        no-repeat,
        var(--color-surface);
}
</style>
