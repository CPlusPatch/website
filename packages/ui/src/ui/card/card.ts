import { type ClassValue, cx } from "../../lib/classes.ts";
import type { Tone } from "../../lib/tone.ts";

export interface CardOptions {
    tone?: Tone;
    rule?: boolean;
    class?: ClassValue;
}

/** The classes of a <Card>. */
export const cardClasses = ({
    tone = "primary",
    rule = false,
    class: className,
}: CardOptions = {}): string[] =>
    cx("card", "panel", rule && "card--rule", `tone-${tone}`, className);
