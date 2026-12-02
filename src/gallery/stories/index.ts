import type { StoryGroup } from "../story.ts";
import { accordion } from "./accordion.ts";
import { alerts } from "./alerts.ts";
import { attachments } from "./attachments.ts";
import { audioPlayer } from "./audio-player.ts";
import { avatars } from "./avatars.ts";
import { badges, badges88x31 } from "./badges.ts";
import { bench } from "./bench/index.ts";
import { blueprintFrame } from "./blueprint-frame.ts";
import { bottomSheet } from "./bottom-sheet.ts";
import { breadcrumbs } from "./breadcrumbs.ts";
import { buttons } from "./buttons.ts";
import { cardGrid } from "./card-grid.ts";
import { cards } from "./cards.ts";
import { carousel } from "./carousel.ts";
import { code } from "./code.ts";
import { contactMethod } from "./contact-method.ts";
import { cornerWindows } from "./corner-windows.ts";
import { destructor } from "./destructor.ts";
import { dialogs } from "./dialogs.ts";
import { dropdowns } from "./dropdowns.ts";
import { figures } from "./figures.ts";
import { forms } from "./forms.ts";
import { galleryIndex } from "./gallery-index.ts";
import { heatmap } from "./heatmap.ts";
import { iconList } from "./icon-list.ts";
import { inbox } from "./inbox.ts";
import { kbd } from "./kbd.ts";
import { layout } from "./layout.ts";
import { logos } from "./logos.ts";
import { masonry } from "./masonry.ts";
import { mediaGrids } from "./media-grid.ts";
import { mediaPlayer } from "./media-player.ts";
import { messages } from "./messages.ts";
import { optionList } from "./option-list.ts";
import { popoverHeader } from "./popover-header.ts";
import { postStories } from "./posts.ts";
import { previewFrame } from "./preview-frame.ts";
import { progress } from "./progress.ts";
import { projects } from "./projects.ts";
import { quotes } from "./quotes.ts";
import { radio } from "./radio.ts";
import { ruler } from "./ruler.ts";
import { scrollCue } from "./scroll-cue.ts";
import { sections } from "./sections.ts";
import { shorts } from "./shorts.ts";
import { stats } from "./stats.ts";
import { status } from "./status.ts";
import { statusBoard } from "./status-board.ts";
import { tabsGroup } from "./tabs.ts";
import { taskbar } from "./taskbar.ts";
import { terminal } from "./terminal.ts";
import { windows } from "./windows.ts";

/** Every group. Within a category, groups keep this order. */
export const groups: StoryGroup[] = [
    ...buttons,
    ...badges,
    ...kbd,
    ...breadcrumbs,
    ...layout,
    ...status,
    ...avatars,
    ...alerts,
    ...cards,
    ...dropdowns,
    ...popoverHeader,
    ...cornerWindows,
    ...dialogs,
    ...windows,
    ...taskbar,
    ...progress,
    ...tabsGroup,
    ...previewFrame,
    ...bottomSheet,
    ...optionList,
    ...ruler,
    ...scrollCue,
    ...forms,
    ...attachments,
    ...quotes,
    ...stats,
    ...heatmap,
    ...iconList,
    ...masonry,
    ...accordion,
    ...code,
    ...messages,
    ...postStories,
    ...logos,
    ...badges88x31,
    ...carousel,
    ...blueprintFrame,
    ...cardGrid,
    ...contactMethod,
    ...figures,
    ...mediaGrids,
    ...audioPlayer,
    ...mediaPlayer,
    ...radio,
    ...shorts,
    ...terminal,
    ...destructor,
    ...statusBoard,
    ...projects,
    ...inbox,
    ...sections,
    ...bench,
    ...galleryIndex,
];
