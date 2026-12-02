<script lang="ts">
import BottomSheet from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet.svelte";
import type { Snap } from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet.ts";
import BottomSheetBody from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet-body.svelte";
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import TabList from "@cpluspatch/ui/ui/tabs/tab-list.svelte";
import TabPanel from "@cpluspatch/ui/ui/tabs/tab-panel.svelte";
import {
    type BenchGroup,
    CODE_NOTE,
    inspect,
    type Pick,
    pickId,
} from "./bench.ts";
import BenchAbout from "./bench-about.svelte";
import BenchCode from "./bench-code.svelte";
import BenchList from "./bench-list.svelte";
import BenchLook from "./bench-look.svelte";
import BenchProps from "./bench-props.svelte";
import type { CompareMode } from "./compare.ts";
import type { ControlValues } from "./controls.ts";
import { isDefaultLook, type Look } from "./look.ts";
import { resetLook } from "./reset-look.ts";
import type { Tag } from "./story.ts";

/**
 * The bench's story list and inspector on a narrow bench: a bottom sheet
 * with a tab for each of Stories, Props, Look and Code. It peeks as the row
 * of tabs, and a tab opens it to half.
 */
type Props = {
    /** The component's title. */
    title: string;
    description?: string;
    sources: string[];
    /** Whether the component lives in this site, not the library. */
    site: boolean;
    tags: Tag[];
    groups: BenchGroup[];
    group: BenchGroup;
    current: Pick;
    /** Whether JS has run, which the controls and the look need. */
    mounted: boolean;
    look: Look;
    /** The compare mode, which sets the look's Mode while it compares schemes. */
    compare: CompareMode;
    onpick: (pick: Pick) => void;
    /** The controls' values after a pick. */
    oncontrols: (values: ControlValues) => void;
    onlook: (look: Look) => void;
    /** The sheet's height: bindable, so the bench can end the stage where the sheet starts. */
    snap?: Snap;
};

let {
    title,
    description,
    sources,
    site,
    tags,
    groups,
    group,
    current,
    mounted,
    look,
    compare,
    onpick,
    oncontrols,
    onlook,
    snap = $bindable("peek"),
}: Props = $props();

const ID = "bench-sheet";

const tabs = $derived([
    { value: "stories", label: "Stories" },
    { value: "props", label: "Props" },
    { value: "look", label: "Look", changed: !isDefaultLook(look) },
    { value: "code", label: "Code" },
]);

// The tab starts fresh when the bench crosses 52rem and the sheet remounts (deliberate).
let tab = $state("props");
let lookPanel: HTMLElement | undefined = $state();

const { story, values, source, storyTags } = $derived(
    inspect(group, current, tags),
);

const openFromPeek = () => {
    if (snap === "peek") snap = "half";
};

// The selected tab fires no change, so a press on any tab opens the sheet.
const pressTab = (event: MouseEvent) => {
    if ((event.target as Element).closest('[role="tab"]')) openFromPeek();
};

const pick = (next: Pick) => {
    snap = "peek";
    onpick(next);
};
</script>

<BottomSheet bind:snap label="Resize inspector">
    <TabList
        class="bench-sheet__tabs"
        id={ID}
        label="Inspector"
        items={tabs}
        bind:value={tab}
        onchange={openFromPeek}
        onclick={pressTab}
    />
    <!-- Not a tab stop: the tab panel inside it is one already. -->
    <BottomSheetBody tabindex={-1}>
        <TabPanel
            class="bench-sheet__panel stack"
            tabs={ID}
            value="stories"
            selected={tab === "stories"}
        >
            <BenchAbout
                {title}
                {description}
                {sources}
                {site}
                {tags}
                {storyTags}
            />
            <nav aria-label="Stories">
                <BenchList
                    sheet
                    {groups}
                    current={pickId(current)}
                    onpick={pick}
                />
            </nav>
        </TabPanel>
        <TabPanel
            class="bench-sheet__panel"
            tabs={ID}
            value="props"
            selected={tab === "props"}
        >
            <BenchProps
                {group}
                {story}
                {values}
                {mounted}
                onchange={oncontrols}
            />
        </TabPanel>
        <TabPanel
            class="bench-sheet__panel stack"
            tabs={ID}
            value="look"
            selected={tab === "look"}
        >
            {#if mounted}
                {#if !isDefaultLook(look)}
                    <div class="bench-sheet__reset">
                        <Button
                            type="button"
                            variant="ghost"
                            tone="secondary"
                            size="sm"
                            onclick={() => resetLook(onlook, lookPanel)}
                        >
                            Reset look
                        </Button>
                    </div>
                {/if}
                <div class="bench-sheet__look stack" bind:this={lookPanel}>
                    <BenchLook
                        name="bench-sheet-look"
                        {look}
                        {compare}
                        onchange={onlook}
                    />
                </div>
            {/if}
        </TabPanel>
        <TabPanel
            class="bench-sheet__panel"
            tabs={ID}
            value="code"
            selected={tab === "code"}
        >
            {#if source}
                <BenchCode {source} />
            {:else}
                <p class="bench-sheet__note">{CODE_NOTE}</p>
            {/if}
        </TabPanel>
    </BottomSheetBody>
</BottomSheet>

<style>
/* On the panels' edge. */
:global(.bench-sheet__tabs) {
    padding-inline: var(--space-md);
}

/* Four equal touch targets across the row. */
:global(.bench-sheet__tabs .tab-list__tabs) {
    flex: 1;
}

:global(.bench-sheet__tabs .tab-list__tab) {
    flex: 1 1 0;
    justify-content: center;
    min-height: 2.75rem;
    padding-inline: var(--space-sm);
}

/* The toolkit's first-tab nudge lines its label up with a panel, which centred tabs don't need. */
:global(.bench-sheet__tabs .tab-list__tab:first-child:focus-visible) {
    outline-offset: -2px;
}

/* Padding on the panels, not the body, so a focus ring on the body stays inside it. */
:global(.bench-sheet__panel) {
    --stack-gap: var(--space-md);

    min-width: 0;
    padding: var(--space-md);
    font-size: var(--font-size-sm);
}

.bench-sheet__reset {
    display: flex;
    justify-content: flex-end;
}

.bench-sheet__look {
    min-width: 0;
}

.bench-sheet__note {
    margin: 0;
    color: var(--color-text-muted);
}
</style>
