import { type ClassValue, cx } from "../../lib/classes.ts";

/** `feed` is unframed, divided by a rule; `boxed` frames a single post. */
export type PostVariant = "boxed" | "feed";

export interface PostOptions {
    variant?: PostVariant;
    /** The post a page is about: larger text and the author above the body. */
    featured?: boolean;
    context?: boolean;
    class?: ClassValue;
}

export const postClasses = ({
    variant = "feed",
    featured = false,
    context = false,
    class: className,
}: PostOptions = {}): string[] =>
    cx(
        "post",
        `post--${variant}`,
        featured && "post--featured",
        context && "post--context",
        className,
    );

export interface PostActionOptions {
    pressed?: boolean;
    filled?: boolean;
    end?: boolean;
    class?: ClassValue;
}

export const postActionClasses = ({
    pressed = false,
    filled = false,
    end = false,
    class: className,
}: PostActionOptions = {}): string[] =>
    cx(
        "post-action",
        pressed && "post-action--pressed",
        filled && "post-action--filled",
        end && "post-action--end",
        className,
    );

const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en");

/**
 * A count beside an action: "1.2K", or "1,204" with `compact: false`.
 * Zero or a non-count gives "".
 */
export const formatCount = (
    count: number | undefined,
    { compact: short = true }: { compact?: boolean } = {},
): string => {
    if (count === undefined || !Number.isFinite(count) || count <= 0) return "";
    return (short ? compact : full).format(Math.floor(count));
};
