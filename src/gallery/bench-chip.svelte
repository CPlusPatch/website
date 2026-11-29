<script lang="ts">
/**
 * The small label in the top-left corner of a compare pane, over its frame.
 * It takes the pane's theme and scheme, so it reads in the pane's own
 * colours. It's the first child of a tall flex column, and sticks to the
 * top of the scrolling column while that is in view. The frame's title
 * names the pane, so this is hidden from assistive technology.
 */
type Props = {
    label: string;
    /** The pane's URL params, where its theme and scheme are. */
    params?: Record<string, string>;
};

const { label, params = {} }: Props = $props();

// Unset, the frame follows the system, not the bench page's sun/moon pick.
const scheme = $derived(
    params.scheme === "light" || params.scheme === "dark"
        ? params.scheme
        : "light dark",
);
</script>

<div class="bench-chip" aria-hidden="true">
    <span
        class="bench-chip__label text-meta"
        data-theme-preview={params.theme ?? "default"}
        style:color-scheme={scheme}
    >
        {label}
    </span>
</div>

<style>
/*
 * Zero tall, as a sticky box stays inside its parent: it can't take room
 * from the frame, and its label hangs over the frame's top.
 * The stage sets the top to clear its sticky ruler.
 */
.bench-chip {
    position: sticky;
    inset-block-start: var(--bench-chip-top, 0px);
    z-index: 1;
    flex: none;
    height: 0;
    pointer-events: none;
}

/* Flat and flush in the corner, so it hides only a few pixels of the page. */
.bench-chip__label {
    display: block;
    width: fit-content;
    padding: calc(var(--space-xs) / 2) var(--space-sm);
    color: var(--color-text);
    white-space: nowrap;
    /* Text clears 4.5:1 here in every theme; not on Solarized's dark surface-raised. */
    background-color: var(--color-surface);
}
</style>
