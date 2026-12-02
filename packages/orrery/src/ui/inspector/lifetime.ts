import { dateText } from "@cpluspatch/render";
import type { Lifetime } from "@cpluspatch/sim";

export const lifetimeText = (lifetime: Lifetime | undefined): string | null => {
    const { from, to } = lifetime ?? {};

    if (from !== undefined && to !== undefined) {
        return `${dateText(from)} to ${dateText(to)}`;
    }
    if (from !== undefined) return `From ${dateText(from)}`;
    if (to !== undefined) return `Until ${dateText(to)}`;

    return null;
};
