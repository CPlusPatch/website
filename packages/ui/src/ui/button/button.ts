import { type ClassValue, cx } from "../../lib/classes.ts";
import type { Tone } from "../../lib/tone.ts";

export type ButtonVariant = "solid" | "outline" | "ghost" | "link";

/** `neutral` is for chrome that shouldn't compete with content. */
export type ButtonTone = Tone | "neutral";

/** `icon-sm` is compact, for rows; `icon-lg` stands alone. */
export type ButtonSize =
    | "sm"
    | "default"
    | "lg"
    | "icon"
    | "icon-sm"
    | "icon-lg";

export interface ButtonOptions {
    variant?: ButtonVariant;
    tone?: ButtonTone;
    size?: ButtonSize;
    class?: ClassValue;
}

/** The classes of a `<Button>`. */
export const buttonClasses = ({
    variant = "solid",
    tone = "primary",
    size = "default",
    class: className,
}: ButtonOptions = {}): string[] =>
    cx(
        "button",
        `button--${variant}`,
        `tone-${tone}`,
        `button--size-${size}`,
        className,
    );

/** Whether a `<Button>` renders as a link: asked to, or it has an `href`. */
export const isAnchor = (as?: "button" | "a", href?: unknown): boolean =>
    as === "a" || (as === undefined && Boolean(href));
