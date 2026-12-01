/**
 * Every behaviour, and `initAll` to run them all. Prefer importing the ones
 * you use from `@cpluspatch/ui/<tier>/<name>/<name>.behaviour.ts`: `initAll` pulls every
 * behaviour into the page, which is for apps that render components from
 * anywhere (and for testing), not for pages that use two of them.
 *
 * Each `initX(root)` binds one element and returns a function that undoes it;
 * each `initXs(scope)` binds every match inside `scope` and returns one
 * function for all of them. Binding twice is a no-op. The JSDoc at the top of
 * each module says what markup it expects.
 */
import { initAudioPlayers } from "./blocks/audio-player/audio-player.behaviour.ts";
import { initCarousels } from "./blocks/carousel/carousel.behaviour.ts";
import { initCodes } from "./blocks/code/code.behaviour.ts";
import { initHeatmaps } from "./blocks/heatmap/heatmap.behaviour.ts";
import { initMarquees } from "./blocks/marquee/marquee.behaviour.ts";
import { initMediaPlayers } from "./blocks/media-player/media-player.behaviour.ts";
import { initInteractiveMessages } from "./blocks/message/interactive-message.behaviour.ts";
import { initStats } from "./blocks/stat/stat.behaviour.ts";
import { initSheets } from "./lib/sheet.behaviour.ts";
import { initDisplayMenus } from "./sections/display/display-menu.behaviour.ts";
import { initNavbars } from "./sections/navbar/navbar.behaviour.ts";
import { initSidebarNavs } from "./sections/sidebar/sidebar-nav.behaviour.ts";
import { initBottomSheets } from "./ui/bottom-sheet/bottom-sheet.behaviour.ts";
import { initComboboxes } from "./ui/combobox/combobox.behaviour.ts";
import { initDropdowns } from "./ui/dropdown/dropdown.behaviour.ts";
import { initKbds } from "./ui/kbd/kbd.behaviour.ts";
import { initPauseButtons } from "./ui/pause-button/pause-button.behaviour.ts";
import { initPreviewFrames } from "./ui/preview-frame/preview-frame.behaviour.ts";
import { initScrollCues } from "./ui/scroll-cue/scroll-cue.behaviour.ts";
import { initSearchFields } from "./ui/search-field/search-field.behaviour.ts";
import { initSegmentedControls } from "./ui/segmented-control/segmented-control.behaviour.ts";
import { initTabLists } from "./ui/tabs/tabs.behaviour.ts";

export {
    initAudioPlayer,
    initAudioPlayers,
} from "./blocks/audio-player/audio-player.behaviour.ts";
export {
    initCarousel,
    initCarousels,
} from "./blocks/carousel/carousel.behaviour.ts";
export { initCode, initCodes } from "./blocks/code/code.behaviour.ts";
export {
    initHeatmap,
    initHeatmaps,
} from "./blocks/heatmap/heatmap.behaviour.ts";
export {
    initMarquee,
    initMarquees,
} from "./blocks/marquee/marquee.behaviour.ts";
export {
    initMediaPlayer,
    initMediaPlayers,
} from "./blocks/media-player/media-player.behaviour.ts";
export type { InteractiveMessageOptions } from "./blocks/message/interactive-message.behaviour.ts";
export {
    defineDialogueActions,
    initInteractiveMessage,
    initInteractiveMessages,
} from "./blocks/message/interactive-message.behaviour.ts";
export type {
    DialogueAction,
    DialogueNode,
    DialogueOption,
} from "./blocks/message/interactive-message.ts";
export { initStat, initStats } from "./blocks/stat/stat.behaviour.ts";
export {
    initTerminal,
    initTerminals,
} from "./desktop/terminal/terminal.behaviour.ts";
export type {
    Program,
    TerminalOptions,
    TerminalResult,
} from "./desktop/terminal/terminal.ts";
export { CLEAR } from "./desktop/terminal/terminal.ts";
export {
    initWindowManager,
    initWindowManagers,
} from "./desktop/window-manager/window-manager.behaviour.ts";
export type { Behaviour } from "./lib/behaviour.ts";
export { behaviour } from "./lib/behaviour.ts";
export { initSheet, initSheets } from "./lib/sheet.behaviour.ts";
export {
    initDisplayMenu,
    initDisplayMenus,
} from "./sections/display/display-menu.behaviour.ts";
export { initNavbar, initNavbars } from "./sections/navbar/navbar.behaviour.ts";
export {
    initSidebarNav,
    initSidebarNavs,
} from "./sections/sidebar/sidebar-nav.behaviour.ts";
export {
    initBottomSheet,
    initBottomSheets,
    setSnap,
} from "./ui/bottom-sheet/bottom-sheet.behaviour.ts";
export {
    initCombobox,
    initComboboxes,
} from "./ui/combobox/combobox.behaviour.ts";
export {
    initDropdown,
    initDropdowns,
} from "./ui/dropdown/dropdown.behaviour.ts";
export { initKbd, initKbds } from "./ui/kbd/kbd.behaviour.ts";
export {
    initPauseButton,
    initPauseButtons,
    playWhileVisible,
    setPaused,
} from "./ui/pause-button/pause-button.behaviour.ts";
export {
    initPreviewFrame,
    initPreviewFrames,
} from "./ui/preview-frame/preview-frame.behaviour.ts";
export {
    initScrollCue,
    initScrollCues,
} from "./ui/scroll-cue/scroll-cue.behaviour.ts";
export {
    initSearchField,
    initSearchFields,
} from "./ui/search-field/search-field.behaviour.ts";
export {
    initSegmentedControl,
    initSegmentedControls,
} from "./ui/segmented-control/segmented-control.behaviour.ts";
export {
    initTabList,
    initTabLists,
} from "./ui/tabs/tabs.behaviour.ts";

/**
 * Binds every behaviour that needs nothing but markup, to what is inside
 * `scope`, and returns a function that undoes them all. Not the terminal,
 * which needs a `run` option: call `initTerminals(scope, { run })`. Nor the
 * window manager, which lays out a whole desktop: a page opts in with
 * `initWindowManager(desk)`.
 */
export const initAll = (scope: ParentNode = document): (() => void) => {
    const cleanups = [
        initAudioPlayers,
        initBottomSheets,
        initCarousels,
        initCodes,
        initComboboxes,
        initDisplayMenus,
        initDropdowns,
        initHeatmaps,
        initInteractiveMessages,
        initKbds,
        initMarquees,
        initMediaPlayers,
        initNavbars,
        initPauseButtons,
        initPreviewFrames,
        initScrollCues,
        initSearchFields,
        initSegmentedControls,
        initSheets,
        initSidebarNavs,
        initStats,
        initTabLists,
    ].map((init) => init(scope));
    return () => {
        for (const cleanup of cleanups) cleanup();
    };
};
