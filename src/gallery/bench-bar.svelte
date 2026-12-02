<script lang="ts">
import Breadcrumbs from "@cpluspatch/ui/ui/breadcrumbs/breadcrumbs.svelte";
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import type { ComboboxOption } from "@cpluspatch/ui/ui/combobox/combobox.ts";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import type { Snippet } from "svelte";
import BenchJump from "./bench-jump.svelte";

/**
 * The bench's top bar, the page's only one. Wide, it spans the bench's
 * three columns.
 */
type Props = {
    title: string;
    /** The component's category, which the title's link goes back to. */
    category: { id: string; title: string };
    /** Where the component sits in its category: the 1-based number and the count. */
    position: { index: number; total: number };
    /** The component before this one in gallery order, if any. It can be in another category. */
    previous?: { href: string; title: string };
    /** The component after this one in gallery order, if any. It can be in another category. */
    next?: { href: string; title: string };
    /** Every component, for the jump field (see BenchJump). */
    jump: ComboboxOption[];
    current: string;
    /** Whether the bar is narrow: Jump becomes a button before the pager. */
    compact?: boolean;
    /** The page's colour switch, from the page. */
    actions?: Snippet;
};

const {
    title,
    category,
    position,
    previous,
    next,
    jump,
    current,
    compact = false,
    actions,
}: Props = $props();
</script>

<div class="bench-bar">
    <div class="bench-bar__rail">
        <Button
            class="bench-bar__home"
            href="/gallery/"
            variant="ghost"
            tone="neutral"
            size="icon"
            aria-label="Component gallery"
        >
            <Icon name="lucide:layout-grid" aria-hidden="true" />
        </Button>
        <Breadcrumbs
            class="bench-bar__crumb"
            items={[
                { label: category.title, href: `/gallery/#${category.id}` },
                { label: title },
            ]}
            currentTag="h1"
            label="Breadcrumb"
        />
    </div>
    <div class="bench-bar__stage">
        {#if compact}
            <div class="bench-bar__jump bench-bar__jump--compact">
                <BenchJump options={jump} {current} compact />
            </div>
        {/if}
        <!-- A missing link leaves a gap, so the other one stays put. -->
        <div class="bench-bar__pager bar">
            {#if previous}
                <Button
                    href={previous.href}
                    rel="prev"
                    variant="ghost"
                    tone="neutral"
                    size="icon"
                    aria-label={`Previous: ${previous.title}`}
                >
                    <Icon name="lucide:chevron-left" aria-hidden="true" />
                </Button>
            {:else}
                <span class="bench-bar__gap"></span>
            {/if}
            <!-- The short form is for a narrow bar, so the full one is what is read out. -->
            <p class="bench-bar__position text-meta">
                <span class="bench-bar__position-full"
                    >{position.index}
                    of {position.total}</span
                >
                <span class="bench-bar__position-short" aria-hidden="true"
                    >{position.index}/{position.total}</span
                >
            </p>
            {#if next}
                <Button
                    href={next.href}
                    rel="next"
                    variant="ghost"
                    tone="neutral"
                    size="icon"
                    aria-label={`Next: ${next.title}`}
                >
                    <Icon name="lucide:chevron-right" aria-hidden="true" />
                </Button>
            {:else}
                <span class="bench-bar__gap"></span>
            {/if}
        </div>
        <span class="bench-bar__spacer"></span>
    </div>
    <div class="bench-bar__side">
        {#if !compact}
            <div class="bench-bar__jump">
                <BenchJump options={jump} {current} />
            </div>
        {/if}
        {@render actions?.()}
    </div>
</div>

<style>
/* Pager and Jump stay put, and the divider meets the stage's border. */
.bench-bar {
    position: relative;
    display: grid;
    grid-template-columns: var(--bench-columns);
    width: 100%;
    min-height: var(--header-height);
    box-sizing: border-box;
    background-color: var(--color-surface);
    border-bottom: var(--border-width) solid var(--border-color);
}

/* Padding sits in the cells, to line up with the list's and the inspector's. */
.bench-bar__rail,
.bench-bar__stage,
.bench-bar__side {
    display: flex;
    align-items: center;
    gap: var(--space-xs) var(--space-md);
    min-width: 0;
    padding-block: var(--space-xs);
}

.bench-bar__rail {
    gap: var(--space-xs);
    padding-inline: var(--space-sm);
}

.bench-bar__stage {
    padding-inline: var(--space-sm);
    border-inline-start: var(--border-width) solid var(--border-color);
}

.bench-bar__side {
    justify-content: space-between;
    padding-inline: var(--space-md);
}

.bench-bar__jump {
    flex: 1;
    min-width: 0;

    &.bench-bar__jump--compact {
        @container bench (width < 52rem) {
            flex: none;
            margin-inline-start: auto;
        }
    }
}

.bench-bar__side .bench-bar__jump > :global(.bench-jump) {
    width: 100%;
}

.bench-bar :global(.bench-bar__crumb) {
    min-width: 0;
}

.bench-bar__spacer {
    flex: 1;
}

.bench-bar__pager {
    --bar-gap: var(--space-xs);
}

/* Wide enough for "10 of 22", so the arrows don't move between components. */
.bench-bar__position {
    min-width: 8ch;
    margin: 0;
    text-align: center;
    font-family: var(--font-mono);
    white-space: nowrap;
}

/* Shown from the narrow bar on, where "2 of 16" is too long. */
.bench-bar__position-short {
    display: none;
}

/* The width of an icon button, so a missing link keeps the row steady. */
.bench-bar__gap {
    width: var(--control-height-md);
}

@container bench (width < 52rem) {
    .bench-bar {
        display: flex;
        align-items: center;
        gap: var(--space-xs);
        padding: var(--space-xs) var(--space-sm);
    }

    .bench-bar__rail,
    .bench-bar__stage {
        display: contents;
    }

    /* Only the title shows. */
    .bench-bar :global(.breadcrumbs__item:not(:last-child)),
    .bench-bar :global(.breadcrumbs__item:last-child::before) {
        display: none;
    }

    /* Hidden, not removed: the page's colour radios keep working through :has(). */
    .bench-bar__spacer,
    .bench-bar__side {
        display: none;
    }

    .bench-bar__pager {
        margin-inline-start: auto;
    }

    .bench-bar__jump--compact + .bench-bar__pager {
        margin-inline-start: 0;
    }

    .bench-bar__position {
        min-width: 5ch;
    }

    /* Visually hidden, not display: none, so a screen reader still reads "1 of 22". */
    .bench-bar__position-full {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    .bench-bar__position-short {
        display: inline;
    }
}
</style>
