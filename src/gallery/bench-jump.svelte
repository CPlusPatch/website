<script lang="ts">
import Combobox from "@cpluspatch/ui/ui/combobox/combobox.svelte";
import type { ComboboxOption } from "@cpluspatch/ui/ui/combobox/combobox.ts";

/**
 * The bar's field for going to another component: type a name and press
 * Enter, or press Ctrl+K from anywhere. Picking one loads its page.
 */
type Props = {
    /** Every component, in gallery order. The value is its page's id. */
    options: ComboboxOption[];
    /** The id of the component whose page this is. */
    current: string;
};

const { options, current }: Props = $props();

const go = (id: string) => {
    if (id !== current) location.assign(`/gallery/${id}/`);
};

// So typing after Ctrl+K replaces the current component's id.
const selectText = (event: FocusEvent) => {
    if (event.target instanceof HTMLInputElement) event.target.select();
};
</script>

<div class="bench-jump" onfocusin={selectText}>
    <Combobox
        name="gallery-jump"
        label="Jump to component"
        placeholder="Jump to component…"
        shortcut="k"
        {options}
        value={current}
        onchange={go}
    />
</div>

<style>
.bench-jump {
    width: 14rem;
    max-width: 100%;
}
</style>
