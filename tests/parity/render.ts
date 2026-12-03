import AstroBadge from "@cpluspatch/ui/ui/badge/badge.astro";
import AstroBottomSheet from "@cpluspatch/ui/ui/bottom-sheet/bottom-sheet.astro";
import AstroBreadcrumbs from "@cpluspatch/ui/ui/breadcrumbs/breadcrumbs.astro";
import AstroButton from "@cpluspatch/ui/ui/button/button.astro";
import AstroCombobox from "@cpluspatch/ui/ui/combobox/combobox.astro";
import AstroControlRow from "@cpluspatch/ui/ui/control-row/control-row.astro";
import AstroDropdown from "@cpluspatch/ui/ui/dropdown/dropdown.astro";
import SvelteIcon from "@cpluspatch/ui/ui/icon/icon.svelte";
import AstroInput from "@cpluspatch/ui/ui/input/input.astro";
import AstroKbd from "@cpluspatch/ui/ui/kbd/kbd.astro";
import AstroOptionItem from "@cpluspatch/ui/ui/option-item/option-item.astro";
import AstroOptionList from "@cpluspatch/ui/ui/option-list/option-list.astro";
import AstroPopoverHeader from "@cpluspatch/ui/ui/popover-header/popover-header.astro";
import AstroPreviewFrame from "@cpluspatch/ui/ui/preview-frame/preview-frame.astro";
import AstroRuler from "@cpluspatch/ui/ui/ruler/ruler.astro";
import AstroSearchField from "@cpluspatch/ui/ui/search-field/search-field.astro";
import AstroSegmentedControl from "@cpluspatch/ui/ui/segmented-control/segmented-control.astro";
import AstroSelect from "@cpluspatch/ui/ui/select/select.astro";
import AstroSwatchPicker from "@cpluspatch/ui/ui/swatch-picker/swatch-picker.astro";
import AstroTabList from "@cpluspatch/ui/ui/tabs/tab-list.astro";
import AstroTabPanel from "@cpluspatch/ui/ui/tabs/tab-panel.astro";
import AstroTile from "@cpluspatch/ui/ui/tile/tile.astro";
import AstroTilePicker from "@cpluspatch/ui/ui/tile-picker/tile-picker.astro";
import AstroToggle from "@cpluspatch/ui/ui/toggle/toggle.astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import type { Component } from "svelte";
import { render } from "svelte/server";
import { isIconName } from "../../packages/ui/src/icons.ts";
import { PORTS } from "../../src/gallery/ports.ts";
import { groups } from "../../src/gallery/stories/index.ts";
import type { PortName, Story } from "../../src/gallery/story.ts";
import StoryNode from "../../src/gallery/story-node.astro";
import StorySlot from "../../src/gallery/story-slot.astro";
import WithChildren from "./with-children.svelte";

type Port = Component<Record<string, unknown>>;

/** One story rendered by its Astro component and by its Svelte port. */
export type RenderedCase = {
    /** `<group>/<story>`, as in the gallery manifest. */
    name: string;
    port: PortName;
    props: Record<string, unknown>;
    /** The default slot's HTML, which the port gets as children. */
    html: string;
    astro: string;
    svelte: string;
    /** Why the case can't be compared, if it can't. */
    skip?: string;
};

// Icon has no stories of its own: the segmented control draws it.
const PAIRS = new Map<Story["component"], Port>([
    [AstroBadge, PORTS.badge],
    [AstroBottomSheet, PORTS["bottom-sheet"]],
    [AstroBreadcrumbs, PORTS.breadcrumbs],
    [AstroButton, PORTS.button],
    [AstroCombobox, PORTS.combobox],
    [AstroControlRow, PORTS["control-row"]],
    [AstroDropdown, PORTS.dropdown],
    [AstroInput, PORTS.input],
    [AstroKbd, PORTS.kbd],
    [AstroOptionItem, PORTS["option-item"]],
    [AstroOptionList, PORTS["option-list"]],
    [AstroPopoverHeader, PORTS["popover-header"]],
    [AstroPreviewFrame, PORTS["preview-frame"]],
    [AstroRuler, PORTS.ruler],
    [AstroSearchField, PORTS["search-field"]],
    [AstroSegmentedControl, PORTS["segmented-control"]],
    [AstroSelect, PORTS.select],
    [AstroSwatchPicker, PORTS["swatch-picker"]],
    [AstroTabList, PORTS["tab-list"]],
    [AstroTabPanel, PORTS["tab-panel"]],
    [AstroTile, PORTS.tile],
    [AstroTilePicker, PORTS["tile-picker"]],
    [AstroToggle, PORTS.toggle],
]);

const PORT_NAMES = new Map(
    Object.entries(PORTS).map(([name, port]) => [port, name as PortName]),
);

/** `icon` values in a story's props that the Svelte icon can draw. */
const icons = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.flatMap(icons);
    if (typeof value !== "object" || value === null) return [];

    return Object.entries(value).flatMap(([key, child]) =>
        key === "icon" && typeof child === "string" ? [child] : icons(child),
    );
};

/** Each story with a port, nested ones too, named by its story path. */
const walk = (story: Story, path: string): [string, Story, Port][] => {
    const found = PAIRS.get(story.component);
    const nested = [
        ...(story.children ?? []),
        ...Object.values(story.slots ?? {}).flat(),
    ];

    return [
        ...(found ? [[path, story, found] as [string, Story, Port]] : []),
        ...nested.flatMap((child) => walk(child, `${path}/${child.name}`)),
    ];
};

export const renderCases = async (): Promise<RenderedCase[]> => {
    const container = await AstroContainer.create();
    const cases: RenderedCase[] = [];

    for (const group of groups) {
        for (const top of group.stories) {
            for (const [name, story, svelte] of walk(
                top,
                `${group.id}/${top.name}`,
            )) {
                const unsupported = icons(story.props).find(
                    (icon) =>
                        !icon.startsWith("lucide:") ||
                        !isIconName(icon.slice("lucide:".length)),
                );

                // The gallery always passes a default slot, even an empty one.
                const html = await container.renderToString(StorySlot, {
                    props: { story },
                });

                cases.push({
                    name,
                    port: PORT_NAMES.get(svelte) as PortName,
                    props: story.props,
                    html,
                    astro: await container.renderToString(StoryNode, {
                        props: { story },
                    }),
                    svelte: unsupported
                        ? ""
                        : render(WithChildren, {
                              props: {
                                  component: svelte,
                                  props: story.props,
                                  html,
                              },
                          }).body,
                    skip: unsupported
                        ? `uses ${unsupported}, which the Svelte icon doesn't draw`
                        : undefined,
                });
            }
        }
    }

    return cases;
};

/** For the test of the icon's guard. */
export const renderSvelteIcon = (name: string): string =>
    render(SvelteIcon, { props: { name: name as `lucide:x` } }).body;
