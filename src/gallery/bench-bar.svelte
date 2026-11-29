<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import type { ComboboxOption } from "@cpluspatch/ui/ui/combobox/combobox.ts";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import type { Snippet } from "svelte";
import BenchJump from "./bench-jump.svelte";

/**
 * The bar across the top of the bench, and the page's only one. On the wide
 * layout it has the bench's three columns: the way back to the gallery and
 * the component with its category and menu over the list, the pager over
 * the stage, and the jump field and the page's colour switch over the
 * inspector.
 */
type Props = {
    /** The component's title, which is the page's heading. */
    title: string;
    /** The component's category, which the title's link goes back to. */
    category: { id: string; title: string };
    /** Where the component sits in its category, like "2 of 16". */
    position: string;
    /** The component before this one in gallery order, if any. It can be in another category. */
    previous?: { href: string; title: string };
    /** The component after this one in gallery order, if any. It can be in another category. */
    next?: { href: string; title: string };
    /** Every component, for the jump field (see BenchJump). */
    jump: ComboboxOption[];
    /** The id of the component whose page this is. */
    current: string;
    /** The Components menu, from the page, shown after the title. */
    menu?: Snippet;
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
    menu,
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
        <!-- Not a nav landmark: it holds the page's heading, and the home link and pager are the navigation. -->
        <div class="bench-bar__crumb">
            <a class="bench-bar__category" href={`/gallery/#${category.id}`}
                >{category.title}</a
            >
            <span class="bench-bar__separator" aria-hidden="true">/</span>
            <h1 class="bench-bar__title" {title}>{title}</h1>
            {@render menu?.()}
        </div>
    </div>
    <div class="bench-bar__stage">
        <!-- A missing link leaves a gap, so the other one stays put. -->
        <div class="bench-bar__pager">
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
            <p class="bench-bar__position text-meta">{position}</p>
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
        <div class="bench-bar__jump">
            <BenchJump options={jump} {current} />
        </div>
        {@render actions?.()}
    </div>
</div>

<style>
/* The wide bar has the bench's columns, so the pager and Jump stay put and the divider meets the stage's border. */
.bench-bar {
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
    flex: 0 1 14rem;
    min-width: 0;
}

.bench-bar__crumb {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    min-width: 0;
}

.bench-bar__category {
    display: inline-flex;
    align-items: center;
    min-height: var(--control-height-sm);
    font: var(--type-ui);
    /* The site's link colour is the primary; this is a quiet breadcrumb. */
    color: var(--color-text-muted);
    text-decoration: none;
    white-space: nowrap;

    /* The site's a:hover fills the link with the primary, which fails contrast here. */
    &:hover {
        color: var(--color-text);
        background-color: transparent;
        text-decoration: underline;
    }
}

.bench-bar__separator {
    color: var(--color-text-muted);
}

/* The only part that gives way, so the menu button stays in the cell. */
.bench-bar__title {
    min-width: 0;
    margin: 0;
    font: var(--type-body-strong);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.bench-bar__spacer {
    flex: 1;
}

.bench-bar__pager {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
}

.bench-bar__position {
    margin: 0;
    font-family: var(--font-mono);
    white-space: nowrap;
}

/* The width of an icon button, so a missing link keeps the row steady. */
.bench-bar__gap {
    width: var(--control-height-md);
}

/* Narrow: the columns stack, so the bar is a wrapping row of its parts. */
@container bench (width < 52rem) {
    .bench-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-xs) var(--space-md);
        padding: var(--space-xs) var(--space-md);
    }

    .bench-bar__rail,
    .bench-bar__stage,
    .bench-bar__side {
        display: contents;
    }
}
</style>
