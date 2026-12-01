<script lang="ts">
import type { Snap } from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet.ts";
import type { ComboboxOption } from "@cpluspatch/ui/ui/combobox/combobox.ts";
import { onMount, type Snippet } from "svelte";
import {
    type Backdrop,
    type BenchGroup,
    changedValues,
    firstPick,
    type Pick,
    parseHash,
    pickHash,
    pickId,
    pickPath,
} from "./bench.ts";
import BenchBar from "./bench-bar.svelte";
import BenchFooter from "./bench-footer.svelte";
import BenchInspector from "./bench-inspector.svelte";
import BenchList from "./bench-list.svelte";
import BenchPane from "./bench-pane.svelte";
import BenchSheet from "./bench-sheet.svelte";
import BenchStage from "./bench-stage.svelte";
import BenchToolbar from "./bench-toolbar.svelte";
import {
    COMPARE_MODES,
    type CompareMode,
    copies,
    stageCopy,
} from "./compare.ts";
import { type ControlValues, controlQuery } from "./controls.ts";
import { DEFAULT_LOOK, type Look, lookParams, parseLook } from "./look.ts";
import { frameUrl, splitUrl } from "./play-frame.ts";
import type { Tag } from "./story.ts";

/**
 * A component's stories as a workbench: the story list, a stage (one page of
 * stories in a frame) and an inspector. Without JS the list's links load
 * into the frame. With it, the pick is the URL hash (`#<group>/<story>`,
 * `#<group>/<story>?<query>` for a controlled story with values set, or
 * `#<group>` for all of a group's stories), and each pick is one history
 * entry. This owns the page-wide wiring (hash, history, the look the
 * frames show); the parts only take props.
 *
 * Below 52rem, with JS, the list and the inspector move into a bottom sheet
 * (BenchSheet) and the toolbar's controls into menus. The stacked layout
 * the CSS has for that width is what shows without JS.
 */
type Props = {
    /** The component's title, for the bar. */
    title: string;
    /** The component's category, for the bar. */
    category: { id: string; title: string };
    /** Where the component sits in its category, for the bar. */
    position: { index: number; total: number };
    previous?: { href: string; title: string };
    next?: { href: string; title: string };
    /** Every component, for the bar's jump field. */
    jump: ComboboxOption[];
    /** The id of the component whose page this is. */
    componentId: string;
    /** The bar's Components menu, which comes from the page as an Astro slot. */
    menu?: Snippet;
    /** The bar's colour switch, from the page too. */
    actions?: Snippet;
    /** Only so the page's two named slots type-check: Astro types more than one child by this. */
    children?: Snippet;
    description?: string;
    sources: string[];
    /** Whether the component lives in this site, not the library. */
    site: boolean;
    tags: Tag[];
    groups: BenchGroup[];
};

const NARROW_REM = 52;

const {
    title,
    category,
    position,
    previous,
    next,
    jump,
    componentId,
    menu,
    actions,
    description,
    sources,
    site,
    tags,
    groups,
}: Props = $props();

// Island props never change, so the first pick is read once.
// svelte-ignore state_referenced_locally
const first = firstPick(groups);

const isNarrow = (width: number) =>
    width <
    NARROW_REM *
        Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

let root: HTMLElement | undefined = $state();
// Whether the bench is narrower than NARROW_REM, which JS sets; see the stacked CSS below for no-JS.
let narrow = $state(false);
// The sheet's height, so the stage can end where the sheet starts.
let sheetSnap = $state<Snap>("peek");
let current = $state<Pick>(first);
let stage: BenchStage | undefined = $state();
let panes: (BenchPane | undefined)[] = $state([]);
// The inspector's controls and the toolbar need JS, so they wait for this.
let mounted = $state(false);
let backdrop = $state<Backdrop>("plain");
let outline = $state(false);
let compare = $state<CompareMode>("off");
let look = $state<Look>({ ...DEFAULT_LOOK });
// The stage frame's width, which the compare panes follow.
let stageWidth = $state<number | null>(null);
// The same, as the toolbar says it: the preview frame's width in rem, and "fill" at the container's.
let width = $state<number | "fill" | null>(null);
let rem = $state<number | null>(null);
// The widest the frame goes, in rem: a named width past it can't be set.
let maxRem = $state<number | null>(null);

const group = $derived(
    groups.find((g) => g.id === current.group) ?? (groups[0] as BenchGroup),
);
const id = $derived(pickId(current));
const story = $derived(group.stories.find((s) => s.name === current.story));
const path = $derived(pickPath(current, story));
// The look reaches the frames as URL params, and not the bench page.
const params = $derived(lookParams(look, compare));
// The stage is one of the compare panes, and takes its own params over the look's.
const stagePane = $derived(stageCopy(compare, look));
const stageParams = $derived({ ...params, ...stagePane?.params });
const panesShown = $derived(copies(compare, look));
const pathParts = $derived(splitUrl(path));
// The page opened alone has the look too, as the stage has.
const alone = $derived(frameUrl(pathParts.path, stageParams, pathParts.query));

const fromHash = () => parseHash(groups, location.hash) ?? first;

// The frame reads these keys itself before it paints (story-page.astro).
const readSetting = (key: string) => {
    try {
        return sessionStorage.getItem(key);
    } catch {
        return null;
    }
};

const saveSetting = (key: string, value: string | null) => {
    try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, value);
    } catch {
        // Storage can be blocked (private mode).
    }
};

const applyStage = () => {
    stage?.setStage(backdrop, outline);
    for (const pane of panes) pane?.setStage(backdrop, outline);
};

const setStage = (next: Backdrop) => {
    backdrop = next;
    saveSetting("gallery-stage", next);
    applyStage();
};

const setOutline = (next: boolean) => {
    outline = next;
    saveSetting("gallery-outline", next ? "true" : null);
    applyStage();
};

const setCompare = (next: CompareMode) => {
    compare = next;
    saveSetting("gallery-compare", next);
};

const setLook = (next: Look) => {
    look = next;
    saveSetting("gallery-look", JSON.stringify(next));
};

// A story link in a frame, as its hash. True if it's one of this page's.
const followHash = (hash: string) => {
    if (!parseHash(groups, hash)) return false;
    location.hash = hash;
    return true;
};

const pick = (next: Pick) => {
    location.hash = pickHash(next);
};

const oncontrols = (values: ControlValues) => {
    if (!story) return;
    location.hash = pickHash({
        ...current,
        query: controlQuery(story.controls, values),
    });
};

onMount(() => {
    current = fromHash();
    const saved = readSetting("gallery-stage");
    if (saved === "dots" || saved === "surface") backdrop = saved;
    outline = readSetting("gallery-outline") === "true";
    const savedCompare = COMPARE_MODES.find(
        (mode) => mode.value === readSetting("gallery-compare"),
    );
    if (savedCompare) compare = savedCompare.value;
    const savedLook = readSetting("gallery-look");
    if (savedLook) look = parseLook(savedLook);
    mounted = true;

    const onHashChange = () => {
        current = fromHash();
    };
    window.addEventListener("hashchange", onHashChange);

    // The same width the CSS container query uses, in rem of the root font size.
    const observer = new ResizeObserver(([entry]) => {
        if (!entry) return;
        const next = isNarrow(entry.contentRect.width);
        // The sheet remounts at its peek.
        if (next !== narrow) sheetSnap = "peek";
        narrow = next;
    });
    if (root) observer.observe(root);

    return () => {
        window.removeEventListener("hashchange", onHashChange);
        observer.disconnect();
    };
});
</script>

<div class="bench" bind:this={root}>
    <div
        class="bench__panel"
        class:bench__panel--sheet={narrow}
        class:bench__panel--half={narrow && sheetSnap === "half"}
    >
        <BenchBar
            {title}
            {category}
            {position}
            {previous}
            {next}
            {jump}
            current={componentId}
            {menu}
            {actions}
        />
        <div class="bench__columns">
            {#if !narrow}
                <nav class="bench__list" aria-label="Stories">
                    <BenchList
                        {groups}
                        current={id}
                        label={story?.title ?? `All ${group.title} stories`}
                        onpick={pick}
                    />
                </nav>
            {/if}
            <div class="bench__stage" id="stage">
                <BenchToolbar
                    {mounted}
                    compact={narrow}
                    {width}
                    {rem}
                    {maxRem}
                    {compare}
                    stage={backdrop}
                    {outline}
                    href={alone}
                    onwidth={(next) => stage?.setWidth(next)}
                    oncompare={setCompare}
                    onstage={setStage}
                    onoutline={setOutline}
                />
                <div
                    class="bench__scroll"
                    style:--bench-stage-height={mounted && compare !== "off"
                        ? "50cqh"
                        : null}
                >
                    <BenchStage
                        bind:this={stage}
                        url={path}
                        params={stageParams}
                        title={id}
                        label={mounted ? stagePane?.label : undefined}
                        onhashlink={followHash}
                        onwidth={(px) => {
                            stageWidth = px;
                        }}
                        onresize={(next, nextRem, nextMax) => {
                            width = next;
                            rem = nextRem;
                            maxRem = nextMax;
                        }}
                    />
                    {#if mounted}
                        <!-- Keyed on the path too: a new page needs a new frame, since a new src on a loaded one would add a history entry. -->
                        {#each panesShown as pane, index (`${pane.label}${pathParts.path}`)}
                            <BenchPane
                                bind:this={panes[index]}
                                url={path}
                                {params}
                                {pane}
                                title={id}
                                width={stageWidth}
                            />
                        {/each}
                    {/if}
                </div>
                {#if !narrow}
                    <BenchFooter
                        {id}
                        changes={changedValues(story, current.query)}
                        {mounted}
                    />
                {/if}
            </div>
            {#if !narrow}
                <aside class="bench__inspector" aria-label="Inspector">
                    <BenchInspector
                        {title}
                        {description}
                        {sources}
                        {site}
                        {tags}
                        {group}
                        {current}
                        {mounted}
                        {look}
                        {compare}
                        {oncontrols}
                        onlook={setLook}
                    />
                </aside>
            {/if}
        </div>
        {#if narrow}
            <BenchSheet
                {title}
                {description}
                {sources}
                {site}
                {tags}
                {groups}
                {group}
                {current}
                {mounted}
                {look}
                {compare}
                bind:snap={sheetSnap}
                onpick={pick}
                {oncontrols}
                onlook={setLook}
            />
        {/if}
    </div>
</div>

<style>
.bench {
    container: bench / inline-size;
    min-width: 0;
    /* The wide columns, which the bar shares so its divider meets the stage's border. */
    --bench-columns: minmax(12rem, 16rem) minmax(0, 1fr) minmax(14rem, 20rem);
}

/* The viewport: the bar, then the columns, each scrolling on its own. */
.bench__panel {
    display: grid;
    /* minmax(0, 1fr), so the bar's min-content can't widen the page on small phones. */
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    height: 100dvh;
    background-color: var(--color-bg);
}

.bench__columns {
    display: grid;
    grid-template-columns: var(--bench-columns);
    min-height: 0;
}

.bench__list,
.bench__scroll,
.bench__inspector {
    min-height: 0;
    overflow-y: auto;
}

/* The toolbar, then the stage and the compare panes scrolling under it. */
.bench__stage {
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    border-inline: var(--border-width) solid var(--border-color);
}

/* A size container, so the stage's frame and each pane can be half its height (50cqh), with the ruler on top. */
.bench__scroll {
    flex: 1 1 auto;
    min-width: 0;
    container-type: size;
}

.bench__list {
    padding: var(--space-sm);
}

.bench__inspector {
    padding: var(--space-md);
}

/* The sheet is fixed over the bottom and its parent (this) holds its peek height, so the stage ends above it. */
.bench__panel--sheet {
    box-sizing: border-box;
    padding-block-end: var(--bottom-sheet-peek, 0px);
    /* The sheet's own timing, closing first. */
    transition: padding-block-end 250ms cubic-bezier(0.2, 0, 0, 1);
}

/* At half the sheet covers half the page, so the stage ends where it starts. At full it covers the page on purpose. */
.bench__panel--half {
    padding-block-end: calc(var(--bottom-sheet-viewport, 100dvh) / 2);
    transition-duration: 400ms;
}

@media (prefers-reduced-motion: reduce) {
    .bench__panel--sheet {
        transition: none;
    }
}

.bench__panel--sheet .bench__columns {
    grid-template-columns: minmax(0, 1fr);
}

.bench__panel--sheet .bench__stage {
    border-inline: 0;
}

/* The toolbar's width menu sets the width here, so the ruler and the drag edge (and the room kept for it) go. */
.bench__panel--sheet :global(.preview-frame) {
    padding-inline-end: 0;
}

.bench__panel--sheet :global(.preview-frame__ruler),
.bench__panel--sheet :global(.preview-frame__edge) {
    display: none;
}

/* Narrow without JS: the page scrolls, with the list, the stage, then the inspector. */
@container bench (width < 52rem) {
    .bench__panel:not(.bench__panel--sheet) {
        display: block;
        height: auto;
    }

    .bench__panel:not(.bench__panel--sheet) .bench__columns {
        display: block;
    }

    .bench__panel:not(.bench__panel--sheet) .bench__stage {
        /* A frame this tall at least, as the column has no height to fill. */
        --bench-stage-min: 24rem;

        border-inline: 0;
        border-block: var(--border-width) solid var(--border-color);
        /* The page scrolls here, so the ruler doesn't stick; still relative, as the range is placed in it. */
        --bench-ruler-position: relative;
    }

    .bench__panel:not(.bench__panel--sheet) .bench__list,
    .bench__panel:not(.bench__panel--sheet) .bench__scroll,
    .bench__panel:not(.bench__panel--sheet) .bench__inspector {
        overflow-y: visible;
    }

    /* Its height is its content's here. */
    .bench__panel:not(.bench__panel--sheet) .bench__scroll {
        container-type: normal;
    }
}
</style>
