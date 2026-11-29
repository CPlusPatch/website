import { type ClassValue, cx } from "../../lib/classes.ts";
import type { PreviewWidth } from "../../lib/preview-width.ts";
import type { RulerTick } from "../ruler/ruler.ts";

export type { PreviewWidth } from "../../lib/preview-width.ts";

export interface PreviewFrameOptions {
    class?: ClassValue;
}

/** The classes of a <PreviewFrame>. */
export const previewFrameClasses = ({
    class: className,
}: PreviewFrameOptions = {}): string[] => cx("preview-frame", className);

/** A <PreviewFrame>'s snap widths as ruler ticks, labelled with the rem number. */
export const previewFrameTicks = (widths: PreviewWidth[]): RulerTick[] =>
    widths.map(({ rem }) => ({ at: rem, label: String(rem) }));
