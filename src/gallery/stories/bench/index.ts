import type { StoryGroup } from "../../story.ts";
import { chrome } from "./chrome.ts";
import { inspectorGroups } from "./inspector.ts";
import { stage } from "./stage.ts";

/** The bench's own components, in gallery order. */
export const bench: StoryGroup[] = [...chrome, ...stage, ...inspectorGroups];
