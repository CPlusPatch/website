/**
 * <ScrollCue>: sets `data-offscreen` on the cue while it's out of view, so
 * its CSS can pause the nudge. Root: `.scroll-cue`.
 */

import { behaviour } from "../../lib/behaviour.ts";
import { markOffscreen } from "../../lib/motion.ts";

const scrollCue = behaviour(".scroll-cue", (root) => markOffscreen([root]));

export const initScrollCue = scrollCue.init;
export const initScrollCues = scrollCue.initAll;
