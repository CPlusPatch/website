import type { offsetText } from "@cpluspatch/render";

export type LiveOffset = NonNullable<ReturnType<typeof offsetText>>;

/** The accessible name and description of the Go live button. */
export const goLiveName = (
    flag: boolean,
    offset: LiveOffset | null,
    phone: boolean,
): { label: string; description: string } => {
    // The long form goes in the description, so voice control gets the name.
    const text =
        offset && `${phone ? offset.short : offset.full} ${offset.word}`;
    const label = flag ? "Now, go live" : text ? `Go live, ${text}` : "Go live";
    const description = offset
        ? `The clock is ${offset.spoken} ${offset.word}`
        : "";

    return { label, description };
};
