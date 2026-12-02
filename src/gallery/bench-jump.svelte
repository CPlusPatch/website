<script lang="ts">
import Combobox from "@cpluspatch/ui/ui/combobox/combobox.svelte";
import type { ComboboxOption } from "@cpluspatch/ui/ui/combobox/combobox.ts";

/** The bar's jump field. Ctrl+K focuses it. */
type Props = {
    /** Every component, in gallery order. */
    options: ComboboxOption[];
    current: string;
};

const { options, current }: Props = $props();

const go = (id: string) => {
    if (id !== current) location.assign(`/gallery/${id}/`);
};
</script>

<div class="bench-jump">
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

<style>
.bench-jump {
    width: 14rem;
    max-width: 100%;
}
</style>
