/* The actions the front page's chat runs (see `chat` in data/home.ts). */

import { defineDialogueActions } from "@cpluspatch/ui/blocks/message/interactive-message.behaviour.ts";
import type { DialogueAction } from "@cpluspatch/ui/blocks/message/interactive-message.ts";
import { shake, swear, uwuify } from "../../lib/page-effects.ts";

/**
 * Opens the Shorts easter egg, closing the chat. The chat reopens after
 * unless the reader has. The window anchors to its own button.
 */
const doomscroll: DialogueAction = ({ root }) =>
    new Promise<void>((done) => {
        const shorts = document.querySelector<HTMLElement>("#doomscroll");
        if (!shorts) return done();
        const closed = (event: Event) => {
            if ((event as ToggleEvent).newState !== "closed") return;
            shorts.removeEventListener("toggle", closed);
            const chat = root.closest<HTMLElement>("[popover]");
            if (chat && !chat.matches(":popover-open")) {
                const button = document.querySelector<HTMLElement>(
                    `[popovertarget="${chat.id}"]:not([popovertargetaction="hide"])`,
                );
                if (button) button.click();
                else chat.showPopover();
            }
            done();
        };
        shorts.addEventListener("toggle", closed);
        shorts.showPopover();
    });

defineDialogueActions({ shake, uwuify, swear, doomscroll });
