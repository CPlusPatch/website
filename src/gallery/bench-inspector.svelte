<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import TabList from "@cpluspatch/ui/ui/tabs/tab-list.svelte";
import TabPanel from "@cpluspatch/ui/ui/tabs/tab-panel.svelte";
import { type BenchGroup, CODE_NOTE, inspect, type Pick } from "./bench.ts";
import BenchAbout from "./bench-about.svelte";
import BenchCode from "./bench-code.svelte";
import BenchLook from "./bench-look.svelte";
import BenchProps from "./bench-props.svelte";
import type { CompareMode } from "./compare.ts";
import type { ControlValues } from "./controls.ts";
import { isDefaultLook, type Look } from "./look.ts";
import { resetLook } from "./reset-look.ts";
import type { Tag } from "./story.ts";

/** The bench's inspector: the component, then tabs for what's on the stage, and its code. */
type Props = {
    /** The component's title. */
    title: string;
    description?: string;
    sources: string[];
    /** Whether the component lives in this site, not the library. */
    site: boolean;
    tags: Tag[];
    group: BenchGroup;
    current: Pick;
    /** Whether JS has run, which the controls and the look need. */
    mounted: boolean;
    look: Look;
    /** The compare mode, which sets the look's Mode while it compares schemes. */
    compare: CompareMode;
    /** The controls' values after a pick. */
    oncontrols: (values: ControlValues) => void;
    onlook: (look: Look) => void;
};

const {
    title,
    description,
    sources,
    site,
    tags,
    group,
    current,
    mounted,
    look,
    compare,
    oncontrols,
    onlook,
}: Props = $props();

const tabs = $derived([
    { value: "props", label: "Props" },
    { value: "look", label: "Look", changed: !isDefaultLook(look) },
    { value: "code", label: "Code" },
]);

// Radio names are per instance, as a story page holds several inspectors.
const uid = $props.id();

// Not saved: it's back on Props after a reload.
let tab = $state("props");
let lookPanel: HTMLElement | undefined = $state();

const { story, values, source, storyTags } = $derived(
    inspect(group, current, tags),
);
</script>

<div class="bench-inspector stack">
    <BenchAbout {title} {description} {sources} {site} {tags} {storyTags} />

    <div class="bench-inspector__tabs stack">
        <TabList
            id="bench-inspector"
            label="Inspector"
            items={tabs}
            bind:value={tab}
        >
            {#if tab === "look" && !isDefaultLook(look)}
                <Button
                    type="button"
                    variant="ghost"
                    tone="secondary"
                    size="sm"
                    class="bench-inspector__reset"
                    onclick={() => resetLook(onlook, lookPanel)}
                >
                    Reset look
                </Button>
            {/if}
        </TabList>
        <TabPanel
            tabs="bench-inspector"
            value="props"
            selected={tab === "props"}
        >
            <BenchProps
                {group}
                {story}
                {values}
                {mounted}
                onchange={oncontrols}
            />
        </TabPanel>
        <TabPanel tabs="bench-inspector" value="look" selected={tab === "look"}>
            {#if mounted}
                <div class="bench-inspector__look stack" bind:this={lookPanel}>
                    <BenchLook
                        name={`bench-look-${uid}`}
                        {look}
                        {compare}
                        onchange={onlook}
                    />
                </div>
            {/if}
        </TabPanel>
        <TabPanel tabs="bench-inspector" value="code" selected={tab === "code"}>
            {#if source}
                <BenchCode {source} />
            {:else}
                <p class="bench-inspector__note">{CODE_NOTE}</p>
            {/if}
        </TabPanel>
    </div>
</div>

<style>
.bench-inspector {
    min-width: 0;
    font-size: var(--font-size-sm);
}

.bench-inspector__tabs {
    --stack-gap: var(--space-sm);

    min-width: 0;
}

/* Pulls the label, not the button's padding, onto the column's end edge. */
.bench-inspector__tabs :global(.bench-inspector__reset) {
    margin-inline-end: calc((var(--space-sm) + var(--border-width)) * -1);
}

.bench-inspector__look {
    min-width: 0;
}

.bench-inspector__note {
    margin: 0;
    color: var(--color-text-muted);
}
</style>
