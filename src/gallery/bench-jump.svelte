<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Combobox from "@cpluspatch/ui/ui/combobox/combobox.svelte";
import type { ComboboxOption } from "@cpluspatch/ui/ui/combobox/combobox.ts";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import { tick } from "svelte";

/**
 * The bar's jump field. Ctrl+K focuses it. Compact, a search button opens
 * the field over the whole bar.
 */
type Props = {
    /** Every component, in gallery order. */
    options: ComboboxOption[];
    current: string;
    compact?: boolean;
};

const { options, current, compact = false }: Props = $props();
const fieldId = $props.id();

let open = $state(false);
let host: HTMLElement | undefined = $state();

const show = async () => {
    open = true;
    await tick();
    host?.querySelector("input")?.focus();
};

const close = async (refocus: boolean) => {
    open = false;
    if (!refocus) return;

    await tick();
    host?.querySelector("button")?.focus();
};

const go = (id: string) => {
    if (id !== current) location.assign(`/gallery/${id}/`);
    else if (compact) close(true);
};

// Read before the combobox's own Escape, which closes its list first.
const closeOnEscape = (event: KeyboardEvent) => {
    if (!open || event.key !== "Escape") return;

    const input = event.target as HTMLInputElement;
    if (input.getAttribute("aria-expanded") === "false") close(true);
};

// Only the field's input has focus while it's open, since the button is gone.
const leave = (event: FocusEvent) => {
    if (!open || !(event.target as Element).matches("input")) return;
    if (host?.contains(event.relatedTarget as Node | null)) return;

    close(false);
};
</script>

<div
    bind:this={host}
    class="bench-jump"
    class:bench-jump--compact={compact}
    class:bench-jump--open={open}
    onkeydowncapture={closeOnEscape}
    onfocusout={leave}
>
    {#if compact && !open}
        <Button
            variant="ghost"
            tone="neutral"
            size="icon"
            aria-label="Jump to component"
            title="Jump to component"
            aria-expanded={open}
            aria-controls={fieldId}
            onclick={show}
        >
            <Icon name="lucide:search" aria-hidden="true" />
        </Button>
    {/if}
    <div class="bench-jump__field" id={fieldId}>
        <Combobox
            name="gallery-jump"
            label="Jump to component"
            placeholder="Jump to component…"
            shortcut="k"
            {options}
            value=""
            onchange={go}
        />
    </div>
</div>

<style>
.bench-jump {
    width: 14rem;
    max-width: 100%;

    &.bench-jump--compact {
        width: auto;
    }
}

.bench-jump--compact .bench-jump__field {
    display: none;
}

/* Over the bar, which is its containing block. */
.bench-jump--compact.bench-jump--open .bench-jump__field {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    padding: var(--space-xs) var(--space-sm);
    background-color: var(--color-surface);
}

.bench-jump--compact.bench-jump--open .bench-jump__field > :global(*) {
    flex: 1;
    min-width: 0;
}
</style>
