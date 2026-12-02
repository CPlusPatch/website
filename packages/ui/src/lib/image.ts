/**
 * An image: a URL, or a URL with its decoded size. The components never
 * resize or convert; a pre-built `srcset` is how to pass optimised sizes.
 */
export type ImageSource =
    | string
    | { src: string; width: number; height: number; srcset?: string };

export interface ImageAttributes {
    src: string;
    width?: number;
    height?: number;
    srcset?: string;
}

/** The attributes of an `<img>` for a source, leaving out what it lacks. */
export const imageAttributes = (source: ImageSource): ImageAttributes => {
    if (typeof source === "string") return { src: source };
    const { src, width, height, srcset } = source;
    return { src, width, height, ...(srcset ? { srcset } : {}) };
};

export const imageUrl = (source: ImageSource): string =>
    typeof source === "string" ? source : source.src;

/** As a CSS `aspect-ratio`, if the source knows its size. */
export const imageRatio = (source: ImageSource): string | undefined =>
    typeof source === "string"
        ? undefined
        : `${source.width} / ${source.height}`;
