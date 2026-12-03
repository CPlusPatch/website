<script lang="ts">
import Tile from "@cpluspatch/ui/ui/tile/tile.svelte";
import TilePicker from "@cpluspatch/ui/ui/tile-picker/tile-picker.svelte";
import type { Preview } from "./bench.ts";
import PortView from "./port-view.svelte";
import type { PortName } from "./ports.ts";

/** A choice as tiles: each shows its preview, or a box sized by its place. */
type Props = {
    name: string;
    label: string;
    prop: string;
    values: string[];
    value: string;
    widget: "preview" | "sizes";
    preview?: Preview;
};

const { name, label, prop, values, value, widget, preview }: Props = $props();

// A <button> in a <label> is invalid, and an <a> with no href isn't focusable.
const STATIC_PROPS: Partial<Record<string, Record<string, unknown>>> = {
    button: { as: "a" },
};

// An <a> keeps a false boolean, as a <button> doesn't, so leave those off.
const previewProps = (
    { port, props }: Preview,
    option: string,
): Record<string, unknown> =>
    Object.fromEntries(
        Object.entries({
            ...props,
            ...STATIC_PROPS[port],
            size: "sm",
            [prop]: option,
        }).filter(([, v]) => v !== false),
    );

// Sizes read smallest first, but the values stay biggest first.
const shown = $derived(widget === "sizes" ? [...values].reverse() : values);

// 0.75 x 0.5rem smallest, 1.5 x 1rem biggest.
const boxStyle = (option: string) => {
    const grow =
        values.length > 1
            ? (values.length - 1 - values.indexOf(option)) / (values.length - 1)
            : 1;

    return `width: ${0.75 + 0.75 * grow}rem`;
};
</script>

<TilePicker {label} variant="joined" class="bench-tiles">
    {#each shown as option (option)}
        <Tile {name} value={option} label={option} checked={option === value}>
            {#if widget === "preview" && preview}
                <!-- inert: a click goes to the tile. -->
                <span inert>
                    <PortView
                        port={preview.port as PortName}
                        props={previewProps(preview, option)}
                        text="Aa"
                    />
                </span>
            {:else}
                <span class="bench-tiles__box" style={boxStyle(option)}></span>
            {/if}
        </Tile>
    {/each}
</TilePicker>

<style>
.bench-tiles__box {
    aspect-ratio: 3 / 2;
    border: 1.5px solid currentColor;
}
</style>
