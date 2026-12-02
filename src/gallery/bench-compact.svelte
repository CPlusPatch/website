<script lang="ts">
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Dropdown from "@cpluspatch/ui/ui/dropdown/dropdown.svelte";
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import OptionItem from "@cpluspatch/ui/ui/option-item/option-item.svelte";
import OptionList from "@cpluspatch/ui/ui/option-list/option-list.svelte";
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.svelte";
import Toggle from "@cpluspatch/ui/ui/toggle/toggle.svelte";
import { onDestroy, onMount } from "svelte";
import type { Backdrop } from "./bench.ts";
import BenchBackdrops from "./bench-backdrops.svelte";
import { COMPARE_MODES, type CompareMode } from "./compare.ts";
import { COPIED, CopyLink } from "./copy-link.svelte.ts";
import { type PageScheme, pageScheme, setPageScheme } from "./page-scheme.ts";
import {
    checkedWidth,
    pickedWidth,
    widthLabel,
    widthOptions,
} from "./widths.ts";

/**
 * The toolbar on a narrow bench: the width and the compare mode as menus, and
 * the rest behind a More menu. It has the same settings as the wide toolbar's
 * controls (see BenchToolbar), in less room.
 */
type Props = {
    width: number | "fill" | null;
    /** The stage frame's width in rem. */
    rem: number | null;
    /** The widest the frame goes in rem, or null before it's known. */
    maxRem: number | null;
    compare: CompareMode;
    stage: Backdrop;
    outline: boolean;
    /** The pick's page with the look, for Open alone. */
    href: string;
    onwidth: (width: number | "fill") => void;
    oncompare: (mode: CompareMode) => void;
    onstage: (stage: Backdrop) => void;
    onoutline: (outline: boolean) => void;
    /** Prefix of the control names and ids. Unique in a page. */
    name: string;
};

const {
    width,
    rem,
    maxRem,
    compare,
    stage,
    outline,
    href,
    onwidth,
    oncompare,
    onstage,
    onoutline,
    name,
}: Props = $props();

// A width wider than the stage can't be picked, and a disabled row can't be shown, so it's left out.
const widths = $derived(
    widthOptions(maxRem).filter((option) => !option.disabled),
);
const compareLabel = $derived(
    COMPARE_MODES.find((mode) => mode.value === compare)?.label ?? "Compare",
);

const link = new CopyLink();
// Read on the client only; the server has no page to ask.
let scheme: PageScheme = $state("light");
const readScheme = () => {
    scheme = pageScheme();
};

onMount(readScheme);
onDestroy(link.destroy);

// A pick is the whole task, so the menu closes on it.
const close = (event: Event) =>
    (event.currentTarget as HTMLElement)
        .closest<HTMLElement>("[popover]")
        ?.hidePopover();
</script>

<div class="bench-compact">
    <Dropdown
        id={`${name}-width-menu`}
        label={widthLabel(width, rem)}
        triggerLabel={`Width: ${widthLabel(width, rem)}`}
        size="sm"
    >
        <OptionList
            label="Stage width"
            onchange={(event) => {
                onwidth(pickedWidth((event.target as HTMLInputElement).value));
                close(event);
            }}
        >
            {#each widths as option (option.value)}
                <OptionItem
                    name={`${name}-width`}
                    value={option.value}
                    label={option.label}
                    checked={option.value === checkedWidth(width)}
                />
            {/each}
        </OptionList>
    </Dropdown>
    <!-- A lone "Off" wouldn't say what is off. -->
    <Dropdown
        id={`${name}-compare-menu`}
        label={compare === "off" ? "Compare" : compareLabel}
        triggerLabel={`Compare: ${compareLabel}`}
        size="sm"
    >
        <OptionList
            label="Compare"
            onchange={(event) => {
                oncompare(
                    (event.target as HTMLInputElement).value as CompareMode,
                );
                close(event);
            }}
        >
            {#each COMPARE_MODES as mode (mode.value)}
                <OptionItem
                    name={`${name}-compare`}
                    value={mode.value}
                    label={mode.label}
                    checked={mode.value === compare}
                />
            {/each}
        </OptionList>
    </Dropdown>
    <Dropdown
        class="bench-compact__more"
        id={`${name}-more-menu`}
        label="More"
        icon="lucide:ellipsis"
        hideLabel
        align="end"
        variant="ghost"
        size="sm"
        ontogglecapture={readScheme}
    >
        <div class="bench-compact__panel">
            <BenchBackdrops {name} {stage} {onstage} />
            <Toggle
                label="Outline boxes"
                checked={outline}
                onchange={(event) =>
                    onoutline((event.target as HTMLInputElement).checked)}
            >
                Outline boxes
            </Toggle>
            <div class="bench-compact__actions">
                <Button
                    class="bench-compact__action"
                    {href}
                    variant="ghost"
                    tone="neutral"
                    size="sm"
                >
                    <Icon name="lucide:external-link" aria-hidden="true" />
                    Open alone
                </Button>
                <Button
                    class="bench-compact__action"
                    variant="ghost"
                    tone="neutral"
                    size="sm"
                    onclick={link.copy}
                >
                    <Icon
                        name={link.status === COPIED
                            ? "lucide:check"
                            : "lucide:link"}
                        aria-hidden="true"
                    />
                    Copy link
                </Button>
                <p
                    class="bench-compact__status text-meta"
                    class:bench-compact__status--failed={link.failed}
                    role="status"
                >
                    {link.status}
                </p>
            </div>
            <div
                class="bench-compact__scheme"
                onchange={(event) => {
                    scheme = (event.target as HTMLInputElement)
                        .value as PageScheme;
                    setPageScheme(scheme);
                }}
            >
                <span class="bench-compact__heading" aria-hidden="true"
                    >Page colours</span
                >
                <SegmentedControl
                    name={`${name}-page-scheme`}
                    label="Page colours"
                    size="sm"
                    variant="subtle"
                    value={scheme}
                    options={[
                        {
                            value: "light",
                            label: "Light",
                            icon: "lucide:sun",
                            showLabel: true,
                        },
                        {
                            value: "dark",
                            label: "Dark",
                            icon: "lucide:moon",
                            showLabel: true,
                        },
                    ]}
                />
            </div>
        </div>
    </Dropdown>
</div>

<style>
/* The menus in one row, with the More menu at the end. */
.bench-compact {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    width: 100%;
    min-width: 0;

    /* Narrow, with the rows nearly to its edge. */
    :global(.dropdown__panel) {
        width: min(14rem, 100vw - 2 * var(--space-md));
        padding: var(--space-xs);
    }

    :global(.bench-compact__more) {
        margin-inline-start: auto;
    }
}

.bench-compact__panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
}

/* Lines up with the rows of the lists above it. */
.bench-compact__panel > :global(.toggle) {
    padding-inline: var(--space-sm);
}

/* As the option rows above them: their type, colour and height. */
.bench-compact__panel :global(.bench-compact__action) {
    justify-content: flex-start;
    min-height: 2rem;
    font: var(--type-ui);
    font-weight: 400;
    color: var(--color-text);
    border-radius: calc(var(--radius) - var(--space-xs));
}

.bench-compact__actions {
    display: flex;
    flex-direction: column;
    align-items: stretch;
}

.bench-compact__status {
    margin: 0;
    padding-inline: var(--space-sm);
    color: var(--color-text-muted);
}

.bench-compact__status--failed {
    color: var(--color-destructive);
}

.bench-compact__scheme {
    display: flex;
    flex-direction: column;
    align-items: start;
    padding-inline: var(--space-sm);
    padding-block-end: var(--space-xs);
}

/* As an option list's label above its rows. */
.bench-compact__heading {
    padding-block: var(--space-xs);
    font: var(--type-meta);
    color: var(--color-text-muted);
}
</style>
