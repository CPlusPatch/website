/** The Svelte ports that render a controlled story live. See Story.svelte. */

import Badge from "@cpluspatch/ui/ui/badge/badge.svelte";
import BottomSheet from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet.svelte";
import Breadcrumbs from "@cpluspatch/ui/ui/breadcrumbs/breadcrumbs.svelte";
import Button from "@cpluspatch/ui/ui/button/button.svelte";
import Combobox from "@cpluspatch/ui/ui/combobox/combobox.svelte";
import ControlRow from "@cpluspatch/ui/ui/control-row/control-row.svelte";
import Dropdown from "@cpluspatch/ui/ui/dropdown/dropdown.svelte";
import Input from "@cpluspatch/ui/ui/input/input.svelte";
import Kbd from "@cpluspatch/ui/ui/kbd/kbd.svelte";
import OptionItem from "@cpluspatch/ui/ui/option-item/option-item.svelte";
import OptionList from "@cpluspatch/ui/ui/option-list/option-list.svelte";
import PopoverHeader from "@cpluspatch/ui/ui/popover-header/popover-header.svelte";
import PreviewFrame from "@cpluspatch/ui/ui/preview-frame/preview-frame.svelte";
import Ruler from "@cpluspatch/ui/ui/ruler/ruler.svelte";
import SearchField from "@cpluspatch/ui/ui/search-field/search-field.svelte";
import SegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.svelte";
import Select from "@cpluspatch/ui/ui/select/select.svelte";
import SwatchPicker from "@cpluspatch/ui/ui/swatch-picker/swatch-picker.svelte";
import TabList from "@cpluspatch/ui/ui/tabs/tab-list.svelte";
import TabPanel from "@cpluspatch/ui/ui/tabs/tab-panel.svelte";
import Tile from "@cpluspatch/ui/ui/tile/tile.svelte";
import TilePicker from "@cpluspatch/ui/ui/tile-picker/tile-picker.svelte";
import Toggle from "@cpluspatch/ui/ui/toggle/toggle.svelte";
import type { Component } from "svelte";

// Each port types its own props, which don't fit a map of any component's.
const port = (component: unknown) =>
    component as Component<Record<string, unknown>>;

export const PORTS = {
    badge: port(Badge),
    "bottom-sheet": port(BottomSheet),
    breadcrumbs: port(Breadcrumbs),
    button: port(Button),
    combobox: port(Combobox),
    "control-row": port(ControlRow),
    dropdown: port(Dropdown),
    input: port(Input),
    kbd: port(Kbd),
    "option-item": port(OptionItem),
    "option-list": port(OptionList),
    "popover-header": port(PopoverHeader),
    "preview-frame": port(PreviewFrame),
    ruler: port(Ruler),
    "search-field": port(SearchField),
    "segmented-control": port(SegmentedControl),
    select: port(Select),
    "swatch-picker": port(SwatchPicker),
    "tab-list": port(TabList),
    "tab-panel": port(TabPanel),
    tile: port(Tile),
    "tile-picker": port(TilePicker),
    toggle: port(Toggle),
} satisfies Record<string, Component<Record<string, unknown>>>;

export type PortName = keyof typeof PORTS;

const NAMES = new Map<unknown, PortName>(
    Object.entries(PORTS).map(([name, component]) => [
        component,
        name as PortName,
    ]),
);

/** The name PORTS keeps a story's Svelte port under. */
export const portName = (component: unknown): PortName => {
    const name = NAMES.get(component);
    if (!name) throw new Error("The story's svelte component isn't in PORTS");

    return name;
};
