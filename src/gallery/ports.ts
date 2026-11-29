/**
 * The Svelte ports that render a controlled story live (see Story.port and
 * playground.svelte). Only Svelte imports, since a client island loads it.
 */

import Badge from "@cpluspatch/ui/svelte/ui/badge.svelte";
import Button from "@cpluspatch/ui/svelte/ui/button.svelte";
import Combobox from "@cpluspatch/ui/svelte/ui/combobox.svelte";
import ControlRow from "@cpluspatch/ui/svelte/ui/control-row.svelte";
import Dropdown from "@cpluspatch/ui/svelte/ui/dropdown.svelte";
import Input from "@cpluspatch/ui/svelte/ui/input.svelte";
import Kbd from "@cpluspatch/ui/svelte/ui/kbd.svelte";
import OptionItem from "@cpluspatch/ui/svelte/ui/option-item.svelte";
import OptionList from "@cpluspatch/ui/svelte/ui/option-list.svelte";
import PreviewFrame from "@cpluspatch/ui/svelte/ui/preview-frame.svelte";
import Ruler from "@cpluspatch/ui/svelte/ui/ruler.svelte";
import SearchField from "@cpluspatch/ui/svelte/ui/search-field.svelte";
import SegmentedControl from "@cpluspatch/ui/svelte/ui/segmented-control.svelte";
import Select from "@cpluspatch/ui/svelte/ui/select.svelte";
import SwatchPicker from "@cpluspatch/ui/svelte/ui/swatch-picker.svelte";
import TabList from "@cpluspatch/ui/svelte/ui/tab-list.svelte";
import TabPanel from "@cpluspatch/ui/svelte/ui/tab-panel.svelte";
import Tile from "@cpluspatch/ui/svelte/ui/tile.svelte";
import TilePicker from "@cpluspatch/ui/svelte/ui/tile-picker.svelte";
import Toggle from "@cpluspatch/ui/svelte/ui/toggle.svelte";
import type { Component } from "svelte";
import type { PortName } from "./story.ts";

// Each port types its own props, which don't fit a map of any component's.
const port = (component: unknown) =>
    component as Component<Record<string, unknown>>;

export const PORTS: Record<PortName, Component<Record<string, unknown>>> = {
    badge: port(Badge),
    button: port(Button),
    combobox: port(Combobox),
    "control-row": port(ControlRow),
    dropdown: port(Dropdown),
    input: port(Input),
    kbd: port(Kbd),
    "option-item": port(OptionItem),
    "option-list": port(OptionList),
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
};
