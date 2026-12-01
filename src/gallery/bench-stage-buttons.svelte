<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Dropdown from "@cpluspatch/ui/ui/dropdown/dropdown.svelte";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import type { Backdrop } from "./bench.ts";
import BenchBackdrops from "./bench-backdrops.svelte";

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
</script>

<div class="bench-stage-buttons bar">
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
        <BenchBackdrops {name} {stage} {onstage} />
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
    --bar-gap: var(--space-xs);
}

/* A narrow menu, with the rows nearly to its edge. */
.bench-stage-buttons :global(.dropdown__panel) {
    width: 10rem;
    padding: var(--space-xs);
}
</style>
