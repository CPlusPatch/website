<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type TabItem, tabId, tabListClasses, tabPanelId } from "./tab-list.ts";
import { initTabList } from "./tabs.behaviour.ts";

export type { TabItem };

/**
 * A bar of tabs that choose which panel shows. The children are actions at
 * the right end of the bar, outside the tablist. Bind `value` and pass
 * `selected={value === "x"}` to each <TabPanel>, which can be anywhere in
 * the page. `onchange` is called with the new value when a tab is picked.
 *
 * Without JS the tabs stay hidden, so only the selected panel shows.
 */
interface Props
    extends Omit<HTMLAttributes<HTMLDivElement>, "id" | "onchange"> {
    /** Prefix of the tab and panel ids. Unique in the page. */
    id: string;
    /** Accessible name of the tablist. */
    label: string;
    items: TabItem[];
    /** The selected tab. Defaults to the first. */
    value?: string;
    onchange?: (value: string) => void;
    children?: Snippet;
}

let {
    id,
    label,
    items,
    value = $bindable(items[0]?.value),
    onchange,
    class: className,
    children,
    ...rest
}: Props = $props();

let root: HTMLDivElement | undefined = $state();

// Reads `items` too, since the behaviour takes its tabs from the DOM when it binds.
$effect(() => {
    if (!root || !items) return;

    const controller = new AbortController();
    root.addEventListener(
        "tabchange",
        (event) => {
            value = (event as CustomEvent<{ value: string }>).detail.value;
            onchange?.(value);
        },
        { signal: controller.signal },
    );
    const cleanup = initTabList(root);

    return () => {
        controller.abort();
        cleanup();
    };
});
</script>

<!-- biome-ignore format: Svelte renders whitespace between siblings as text, which Astro doesn't -->
<div bind:this={root} class={tabListClasses(className as string)} {...rest}
    ><div class="tab-list__tabs" role="tablist" aria-label={label}
        >{#each items as item (item.value)}<button
                type="button"
                role="tab"
                class="tab-list__tab"
                id={tabId(id, item.value)}
                data-value={item.value}
                aria-controls={tabPanelId(id, item.value)}
                aria-selected={item.value === value ? "true" : "false"}
                tabindex={item.value === value ? 0 : -1}
                >{item.label}{#if item.changed}<span class="tab-list__dot" aria-hidden="true"></span
                    ><span class="visually-hidden">{" (changed)"}</span>{/if}</button
            >{/each}</div
    >{#if children}<div class="tab-list__actions">{@render children()}</div>{/if}</div
>
