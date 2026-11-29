<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import { type BenchGroup, type Pick, pickId, pickPath } from "./bench.ts";

/**
 * One group of the bench's story list: its title, how many stories it shows,
 * a link to all of them on the stage, then one row per story. Each link
 * targets the stage frame, so it works without JS.
 */
type Props = {
    /** The group, with the stories to show. */
    group: BenchGroup;
    /** How many stories the group has in all, when `group` is filtered. */
    total?: number;
    /** The current item's id (pickId). */
    current: string;
    onpick: (pick: Pick) => void;
};

const {
    group,
    total = group.stories.length,
    current,
    onpick,
}: Props = $props();

const all: Pick = $derived({ group: group.id, story: null, query: "" });

const go = (event: MouseEvent, pick: Pick) => {
    // Leave a new tab or window to the link.
    if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }

    event.preventDefault();
    onpick(pick);
};
</script>

<div class="bench-section">
    <div class="bench-section__header">
        <h2 class="bench-section__title">{group.title}</h2>
        <span class="bench-section__count">
            {group.stories.length < total
                ? `${group.stories.length} of ${total}`
                : total}
        </span>
        <Button
            class="bench-section__all"
            href={pickPath(all)}
            target="stage"
            variant="ghost"
            tone="neutral"
            size="icon-sm"
            aria-label={`All ${group.title} stories`}
            title={`All ${group.title} stories`}
            aria-current={pickId(all) === current ? "true" : undefined}
            onclick={(event: MouseEvent) => go(event, all)}
        >
            <Icon name="lucide:layout-grid" aria-hidden="true" />
        </Button>
    </div>
    <ul>
        {#each group.stories as story (story.name)}
            {@const pick = { group: group.id, story: story.name, query: "" }}
            <li>
                <a
                    class="bench-section__link"
                    href={pickPath(pick)}
                    target="stage"
                    aria-current={pickId(pick) === current ? "true" : undefined}
                    onclick={(event) => go(event, pick)}
                >
                    {story.title}
                </a>
            </li>
        {/each}
    </ul>
</div>

<style>
.bench-section__header {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding-inline-start: var(--space-sm);
    margin-block-end: var(--space-xs);
}

.bench-section__title {
    min-width: 0;
    margin: 0;
    font-family: var(--font-base);
    font-size: var(--font-size-sm);
    font-weight: 600;
    line-height: 1.3;
    color: var(--color-text);
    overflow-wrap: anywhere;
}

.bench-section__count {
    font-size: var(--font-size-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--color-text-muted);
}

ul {
    margin: 0;
    padding: 0;
    list-style: none;
}

.bench-section__link {
    display: block;
    padding: var(--space-xs) var(--space-sm) var(--space-xs) var(--space-md);
    color: var(--color-text-muted);
    text-decoration: none;
    overflow-wrap: anywhere;
    border-inline-start: 2px solid transparent;
    /* WCAG 2.2's minimum target size, as the rows touch. */
    min-height: 1.5rem;

    /* Also replaces the global link hover's highlighter fill. */
    @media (hover: hover) {
        &:hover {
            color: var(--color-text);
            background-color: transparent;
            border-inline-start-color: var(--color-border-strong);
        }
    }

    &:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: -2px;
    }

    /* After :hover, so the current item keeps its fill under the pointer. */
    &[aria-current] {
        color: var(--color-text);
        font-weight: 500;
        background-color: var(--color-bg-alt);
        border-inline-start-color: var(--color-primary);
    }

    @media (pointer: coarse) {
        min-height: var(--control-height-sm);
    }

    /* Forced colours paint every link's spare border, which would mark them all. */
    @media (forced-colors: active) {
        forced-color-adjust: none;
        color: LinkText;
        border-inline-start-color: transparent;

        @media (hover: hover) {
            &:hover {
                color: LinkText;
                border-inline-start-color: CanvasText;
            }
        }

        &[aria-current] {
            background: Highlight;
            color: HighlightText;
        }
    }
}

/* The link to all the stories, pushed to the end of the row. */
.bench-section :global(.bench-section__all) {
    flex-shrink: 0;
    margin-inline-start: auto;
}

/*
 * The current pick looks like a pressed ghost button (button.css), which a
 * link can't be: aria-pressed isn't valid on one. Unlayered, so it also
 * outranks the button's hover.
 */
.bench-section :global(.bench-section__all[aria-current]) {
    --button-fg: var(--button-color-hover);
    --button-bg: color-mix(in oklab, var(--button-color) 18%, transparent);
    box-shadow: inset 0 -2px 0 var(--button-color);

    @media (forced-colors: active) {
        background: Highlight;
        color: HighlightText;
    }
}
</style>
