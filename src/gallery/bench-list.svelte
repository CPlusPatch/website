<script lang="ts">
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import SearchField from "@cpluspatch/ui/ui/search-field/search-field.svelte";
import { type BenchGroup, filterGroups, type Pick } from "./bench.ts";
import BenchSection from "./bench-section.svelte";

/** The story list: a plain list, or a <details> on narrow benches. */
type Props = {
    groups: BenchGroup[];
    /** The current item's id (pickId). */
    current: string;
    label?: string;
    filter?: string;
    /** Draws only the plain list, with no shortcut on the filter. */
    sheet?: boolean;
    onpick: (pick: Pick) => void;
};

const {
    groups,
    current,
    label = "",
    filter = "",
    sheet = false,
    onpick,
}: Props = $props();

// svelte-ignore state_referenced_locally
let query = $state(filter);
let open = $state(false);

const shown = $derived(filterGroups(groups, query));
const totals = $derived(
    new Map(groups.map((group) => [group.id, group.stories.length])),
);

const pick = (next: Pick) => {
    open = false;
    onpick(next);
};
</script>

{#snippet list()}
    <div class="bench-list__search">
        <SearchField
            label="Filter stories"
            shortcut={sheet ? undefined : "/"}
            bind:value={query}
        />
        <!-- Always there, so a screen reader hears the text arrive. -->
        <p class="bench-list__none" role="status">
            {shown.length === 0 ? "No stories match." : ""}
        </p>
    </div>
    {#each shown as group (group.id)}
        <BenchSection
            {group}
            total={totals.get(group.id)}
            {current}
            onpick={pick}
        />
    {/each}
    {#if shown.length > 0}
        <p class="bench-list__note">
            The grid icon shows all of a section's stories at once.
        </p>
    {/if}
{/snippet}

{#if sheet}
    <div class="bench-list stack">
        {@render list()}
    </div>
{:else}
    <div class="bench-list bench-list--wide stack">
        {@render list()}
    </div>

    <details class="bench-list bench-list--narrow" bind:open>
        <summary>
            <span class="bench-list__heading">
                <Icon
                    name="lucide:chevron-down"
                    class="bench-list__chevron"
                    aria-hidden="true"
                />
                Stories
            </span>
            <span class="bench-list__current">{label}</span>
        </summary>
        <div class="bench-list__folded stack">
            {@render list()}
        </div>
    </details>
{/if}

<style>
.bench-list {
    min-width: 0;
    font-size: var(--font-size-sm);

    &.bench-list--wide {
        min-height: 100%;
    }

    &.bench-list--narrow {
        display: none;
        background-color: var(--color-surface);
        border: var(--border-width) solid var(--border-color);
        border-radius: var(--radius);

        summary {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: var(--space-sm);
            padding: var(--space-xs) var(--space-sm);
            cursor: pointer;

            :global(.bench-list__chevron) {
                flex-shrink: 0;
                transition: rotate var(--transition);
            }
        }

        .bench-list__current {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--color-text-muted);
        }

        &[open] summary :global(.bench-list__chevron) {
            rotate: 180deg;
        }

        .bench-list__folded {
            max-height: 50vh;
            padding: var(--space-sm);
            overflow-y: auto;
            border-top: var(--border-width) solid var(--border-color);
        }
    }

    &.bench-list--wide {
        @container bench (width < 52rem) {
            display: none;
        }
    }

    &.bench-list--narrow {
        @container bench (width < 52rem) {
            display: block;
        }
    }
}

.bench-list--wide .bench-list__search {
    position: sticky;
    /* Into the column's padding, so rows don't show above it. */
    top: calc(-1 * var(--space-sm));
    z-index: 1;
    margin-block-start: calc(-1 * var(--space-sm));
    padding-block: var(--space-sm) var(--space-xs);
    background-color: var(--color-surface);
}

.bench-list__none {
    margin: 0;
    padding-inline: var(--space-sm);
    color: var(--color-text-muted);

    &:not(:empty) {
        margin-block-start: var(--space-sm);
    }
}

.bench-list__note {
    margin: auto 0 0;
    padding-inline: var(--space-sm);
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
}

.bench-list__heading {
    display: inline-flex;
    align-items: center;
    gap: var(--space-xs);
}
</style>
