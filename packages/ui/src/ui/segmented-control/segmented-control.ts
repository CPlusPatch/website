import { type ClassValue, cx } from "../../lib/classes.ts";

export type SegmentedSize = "sm" | "default";

export type SegmentedVariant = "solid" | "subtle";

export interface SegmentedOption {
    value: string;
    label: string;
    icon?: string;
    /** Shows the label beside the icon. Without it an icon stands alone, and the label is its title. */
    showLabel?: boolean;
    /** Can't be picked. The others still can. */
    disabled?: boolean;
}

export interface SegmentedControlOptions {
    size?: SegmentedSize;
    variant?: SegmentedVariant;
    /** Stretches to the container, the options sharing the width. */
    fill?: boolean;
    class?: ClassValue;
}

/** The classes of a <SegmentedControl>. */
export const segmentedClasses = ({
    size = "default",
    variant = "solid",
    fill = false,
    class: className,
}: SegmentedControlOptions = {}): string[] =>
    cx(
        "segmented-control",
        `segmented-control--size-${size}`,
        `segmented-control--${variant}`,
        fill && "segmented-control--fill",
        className,
    );

/** Which way the pick moved, or nothing when there was no earlier pick or it didn't move. */
export const pickDirection = (
    from: number,
    to: number,
): "forward" | "back" | undefined => {
    if (from < 0 || to < 0 || from === to) return undefined;

    return to > from ? "forward" : "back";
};
