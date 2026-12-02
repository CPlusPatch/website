<script lang="ts">
import {
    type BenchGroup,
    type BenchStory,
    fixedProps,
    previewOf,
} from "./bench.ts";
import BenchControls from "./bench-controls.svelte";
import BenchTags from "./bench-tags.svelte";
import type { ControlValues } from "./controls.ts";

/** The inspector's Props tab: a story's controls and a note on the rest. */
type Props = {
    group: BenchGroup;
    story?: BenchStory;
    values: ControlValues;
    /** Whether JS has run, which the controls need. */
    mounted: boolean;
    onchange: (values: ControlValues) => void;
};

const { group, story, values, mounted, onchange }: Props = $props();

const count = $derived(
    `${group.stories.length} ${group.stories.length === 1 ? "story" : "stories"}`,
);
const fixed = $derived(story ? fixedProps(story) : []);
// en-GB has no Oxford comma: "a, b and c".
const LIST = new Intl.ListFormat("en-GB", {
    style: "long",
    type: "conjunction",
});
// The full stop is a part, as template whitespace would space it.
const parts = $derived([
    ...LIST.formatToParts(fixed),
    { type: "literal", value: "." },
]);
</script>

<div class="bench-props stack">
    {#if !story}
        <p class="bench-props__meta text-meta cluster">
            {count}
            <BenchTags tags={group.tags} />
        </p>
        <p class="bench-props__note">
            Controls appear when one story is on stage.
        </p>
    {:else if story.controls.length === 0}
        <p class="bench-props__note">
            The {story.title} story has no controls.
        </p>
    {:else}
        {#if mounted}
            <BenchControls
                controls={story.controls}
                {values}
                preview={previewOf(story, values)}
                {onchange}
            />
        {/if}
        {#if fixed.length > 0}
            <p class="bench-props__note bench-props__note--small">
                The story fixes
                {#each parts as part, i (i)}
                    {#if part.type === "element"}
                        <code>{part.value}</code>
                    {:else}
                        {part.value}
                    {/if}
                {/each}
            </p>
        {/if}
    {/if}
</div>

<style>
.bench-props {
    --stack-gap: var(--space-sm);

    min-width: 0;

    p {
        margin: 0;
    }
}

.bench-props__meta {
    --cluster-gap: var(--space-xs) var(--space-sm);
}

.bench-props__note {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);

    code {
        overflow-wrap: anywhere;
    }

    &.bench-props__note--small {
        font-size: var(--font-size-xs);
    }
}
</style>
