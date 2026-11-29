<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import { onDestroy } from "svelte";

/**
 * The line under the stage: which pick it shows, the control values that
 * aren't the story's own, and a button that copies the bench's link. The
 * button needs JS, so it waits for `mounted`; the id is there without it.
 * It says what happened in words, including when the copy fails.
 */
type Props = {
    /** The pick's id: `<group>/<story>`, or the group's for all its stories. */
    id: string;
    /** The values that differ from the story's own (changedValues). */
    changes?: { key: string; value: string }[];
    /** Whether the page has its script, which the button needs. */
    mounted?: boolean;
};

const { id, changes = [], mounted = false }: Props = $props();

const COPIED_MS = 1500;
// A failure tells the reader what to do instead, so it stays long enough to read.
const FAILED_MS = 5000;
const COPIED = "Copied";

let status = $state("");
let failed = $state(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const copy = async () => {
    clearTimeout(timer);
    try {
        await navigator.clipboard.writeText(location.href);
        status = COPIED;
        failed = false;
    } catch {
        // Writing needs a secure page and, in some browsers, a permission.
        status = "Couldn't copy. Copy the address bar instead.";
        failed = true;
    }
    timer = setTimeout(
        () => {
            status = "";
            failed = false;
        },
        failed ? FAILED_MS : COPIED_MS,
    );
};

onDestroy(() => clearTimeout(timer));
</script>

<div class="bench-footer">
    <div class="bench-footer__pick">
        <p class="bench-footer__id" title={id}>{id}</p>
        {#if changes.length > 0}
            <!-- Scrolls sideways when the chips don't fit, so the keyboard needs to reach it. -->
            <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
            <ul
                class="bench-footer__changes"
                aria-label="Changed values"
                tabindex={0}
            >
                {#each changes as change (change.key)}
                    <li
                        class="bench-footer__chip"
                        title={`${change.key}=${change.value}`}
                    >
                        {change.key}={change.value}
                    </li>
                {/each}
            </ul>
        {/if}
    </div>
    {#if mounted}
        <div class="bench-footer__actions">
            <span
                class="bench-footer__status"
                class:bench-footer__status--failed={failed}
                role="status"
                >{status}</span
            >
            <Button size="sm" variant="ghost" tone="neutral" onclick={copy}>
                <Icon
                    name={status === COPIED ? "lucide:check" : "lucide:link"}
                    aria-hidden="true"
                />
                Copy link
            </Button>
        </div>
    {/if}
</div>

<style>
/* Never shrunk by the stage column, as the toolbar isn't. */
.bench-footer {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-xs) var(--space-md);
    width: 100%;
    min-width: 0;
    padding: var(--space-sm);
    box-sizing: border-box;
    background-color: var(--color-surface);
    border-block-start: var(--border-width) solid var(--border-color);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
}

.bench-footer__pick {
    display: flex;
    align-items: center;
    flex: 1 1 auto;
    gap: var(--space-xs) var(--space-sm);
    min-width: 0;
}

/* Cut with an ellipsis, and first: its shrink factor outweighs the chips'. The full id is its title and the frame's. */
.bench-footer__id {
    flex: 0 100 auto;
    min-width: 8ch;
    margin: 0;
    overflow: hidden;
    color: var(--color-text-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.bench-footer__changes {
    display: flex;
    flex: 0 1 auto;
    gap: var(--space-xs);
    min-width: 0;
    margin: 0;
    padding: 0;
    list-style: none;
    overflow-x: auto;
    scrollbar-width: thin;
}

/* A box of their own, so the highlight isn't the only sign they differ. */
.bench-footer__chip {
    padding: calc(var(--space-xs) / 2) var(--space-sm);
    /* Primary text on the tint misses 4.5:1 in a few themes, so the tint and the border carry the highlight. */
    color: var(--color-text);
    background-color: var(--pick-fill);
    border: var(--border-width) solid var(--color-primary);
    border-radius: var(--radius);
    white-space: nowrap;
    flex: none;
}

.bench-footer__actions {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--space-sm);
    font-family: var(--font-base);
}

.bench-footer__status {
    color: var(--color-text-muted);
}

.bench-footer__status--failed {
    color: var(--color-destructive);
}
</style>
