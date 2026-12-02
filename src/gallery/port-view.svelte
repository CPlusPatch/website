<script lang="ts">
import Icon from "@cpluspatch/ui/ui/icon/icon.svelte";
import { PORTS } from "./ports.ts";
import type { PortName } from "./story.ts";

/** A story's Svelte port, with its props, icon and text as content. */
type Props = {
    port: PortName;
    props: Record<string, unknown>;
    icon?: string;
    /** Not `slot`, which Astro reads as a named slot. */
    text?: string;
};

const { port, props, icon, text }: Props = $props();

const Port = $derived(PORTS[port]);
</script>

<Port {...props}>
    {#if icon}
        <Icon name={icon as `lucide:x`} aria-hidden="true" />
    {/if}
    {#if text}
        {text}
    {/if}
</Port>
