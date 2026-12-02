<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import {
    type BreadcrumbItem,
    type BreadcrumbTag,
    breadcrumbClasses,
    breadcrumbsClasses,
} from "./breadcrumbs.ts";

/** A trail of links ending in the current page, which is never a link. */
type Props = HTMLAttributes<HTMLElement> & {
    items: BreadcrumbItem[];
    currentTag?: BreadcrumbTag;
    label?: string;
};

const {
    items,
    currentTag = "span",
    label = "Breadcrumb",
    class: className,
    ...rest
}: Props = $props();
</script>

<nav class={[breadcrumbsClasses(), className]} aria-label={label} {...rest}>
    <ol class="breadcrumbs__list">
        {#each items as item, i (`${i}:${item.label}`)}
            <li class="breadcrumbs__item">
                {#if i < items.length - 1 && item.href}
                    <a class={breadcrumbClasses(false)} href={item.href}
                        >{item.label}</a
                    >
                {:else}
                    <svelte:element
                        this={currentTag}
                        class={breadcrumbClasses(true)}
                        aria-current="page"
                        title={item.label}
                        >{item.label}</svelte:element
                    >
                {/if}
            </li>
        {/each}
    </ol>
</nav>
