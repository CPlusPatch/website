<script lang="ts">
import { onMount, type Snippet } from "svelte";
import {
    type Backdrop,
    type BenchGroup,
    firstPick,
    type Pick,
    parseHash,
    pickHash,
    pickId,
    pickPath,
} from "./bench.ts";
import BenchBar from "./bench-bar.svelte";
import BenchCompare from "./bench-compare.svelte";
import BenchInspector from "./bench-inspector.svelte";
import BenchList from "./bench-list.svelte";
import BenchStage from "./bench-stage.svelte";
import BenchToolbar from "./bench-toolbar.svelte";
import { COMPARE_MODES, type CompareMode } from "./compare.ts";
import { controlQuery } from "./controls.ts";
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
 */
type Props = {
    /** The component's title, for the bar. */
    title: string;
    /** Where the component sits in its category, for the bar. */
    position: string;
    previous?: { href: string; title: string };
    next?: { href: string; title: string };
    /** The bar's menus, which come from the page as an Astro slot. */
    actions?: Snippet;
    description?: string;
    sources: string[];
    /** Whether the component lives in this site, not the library. */
    site: boolean;
    tags: Tag[];
    groups: BenchGroup[];
};

const {
    title,
    position,
    previous,
    next,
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

let current = $state<Pick>(first);
let stage: BenchStage | undefined = $state();
let compareStrip: BenchCompare | undefined = $state();
// The inspector's controls and the toolbar need JS, so they wait for this.
let mounted = $state(false);
let backdrop = $state<Backdrop>("plain");
let outline = $state(false);
let compare = $state<CompareMode>("schemes");
let look = $state<Look>({ ...DEFAULT_LOOK });
// The stage frame's width, which the compare strip's copies follow.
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
// The page opened alone has the look too, as the stage has.
const alone = $derived.by(() => {
    const { path: page, query } = splitUrl(path);

    return frameUrl(page, params, query);
});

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
    compareStrip?.setStage(backdrop, outline);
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

    return () => {
        window.removeEventListener("hashchange", onHashChange);
    };
});
</script>

<div class="bench">
    <div class="bench__panel">
        <BenchBar {title} {position} {previous} {next} {actions} />
        <div class="bench__columns">
            <nav class="bench__list" aria-label="Stories">
                <BenchList
                    {groups}
                    current={id}
                    label={story?.title ?? `All ${group.title} stories`}
                    onpick={(pick) => {
                        location.hash = pickHash(pick);
                    }}
                />
            </nav>
            <div class="bench__stage" id="stage">
                <BenchToolbar
                    {mounted}
                    {width}
                    {rem}
                    {maxRem}
                    stage={backdrop}
                    {outline}
                    href={alone}
                    onwidth={(next) => stage?.setWidth(next)}
                    onstage={setStage}
                    onoutline={setOutline}
                />
                <div
                    class="bench__scroll"
                    style:--bench-stage-height={mounted && compare !== "off"
                        ? "70%"
                        : null}
                >
                    <BenchStage
                        bind:this={stage}
                        url={path}
                        {params}
                        title={id}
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
                        <BenchCompare
                            bind:this={compareStrip}
                            url={path}
                            {params}
                            title={id}
                            width={stageWidth}
                            mode={compare}
                            onmode={setCompare}
                        />
                    {/if}
                </div>
            </div>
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
                    oncontrols={(values) => {
                        if (!story) return;
                        location.hash = pickHash({
                            ...current,
                            query: controlQuery(story.controls, values),
                        });
                    }}
                    onlook={setLook}
                />
            </aside>
        </div>
    </div>
</div>

<style>
.bench {
    container: bench / inline-size;
    min-width: 0;
}

/* The viewport: the bar, then the columns, each scrolling on its own. */
.bench__panel {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100dvh;
    background-color: var(--color-bg);
}

.bench__columns {
    display: grid;
    grid-template-columns:
        minmax(12rem, 16rem)
        minmax(0, 1fr)
        minmax(14rem, 20rem);
    min-height: 0;
}

.bench__list,
.bench__scroll,
.bench__inspector {
    min-height: 0;
    overflow-y: auto;
}

/* The toolbar, then the stage and compare strip scrolling under it. */
.bench__stage {
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    border-inline: var(--border-width) solid var(--border-color);
}

.bench__scroll {
    flex: 1 1 auto;
    min-width: 0;
}

.bench__list {
    padding: var(--space-sm);
}

.bench__inspector {
    padding: var(--space-md);
}

/* Narrow: the page scrolls, with the list, the stage, then the inspector. */
@container bench (width < 52rem) {
    .bench__panel {
        display: block;
        height: auto;
    }

    .bench__columns {
        display: block;
    }

    .bench__stage {
        /* A frame this tall at least, as the column has no height to fill. */
        --bench-stage-min: 24rem;

        border-inline: 0;
        border-block: var(--border-width) solid var(--border-color);
    }

    .bench__list,
    .bench__scroll,
    .bench__inspector {
        overflow-y: visible;
    }

    .bench__stage {
        /* The page scrolls here, so the ruler doesn't stick; still relative, as the range is placed in it. */
        --bench-ruler-position: relative;
    }
}
</style>
