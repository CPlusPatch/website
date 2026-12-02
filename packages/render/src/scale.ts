import { AU } from "@cpluspatch/orbit";
import { type AUnit, aUnit } from "./units.ts";

const AU_KM = AU / 1000;
const COUNT = new Intl.NumberFormat("en", { maximumFractionDigits: 20 });

/** The km one CSS pixel spans at `distanceKm` from the camera. */
export const kmPerPx = (
    distanceKm: number,
    fovRad: number,
    heightPx: number,
): number => (2 * distanceKm * Math.tan(fovRad / 2)) / heightPx;

const kmLabel = (km: number): string => {
    if (km >= 1e9) return `${COUNT.format(km / 1e9)} billion km`;
    if (km >= 1e7) return `${COUNT.format(km / 1e6)} million km`;

    return `${COUNT.format(km)} km`;
};

/**
 * A scale bar about `targetPx` long: its length and label, like `"6,000 km"`.
 * Its length is the largest 1, 2 or 5 times a power of ten that is at least
 * 0.6 of the target. Without a `chosen` unit, km shows under 0.1 AU.
 */
export const scaleBar = (
    kmPerPixel: number,
    targetPx: number,
    chosen: AUnit | null,
): { px: number; label: string } => {
    const target = kmPerPixel * targetPx;
    const unit = chosen ?? aUnit(target * 1000);
    const value = unit === "km" ? target : target / AU_KM;
    const power = 10 ** Math.floor(Math.log10(value));
    const nice = [1, 2, 5, 10].find((m) => m * power >= value * 0.6);
    const length = (nice ?? 10) * power;

    return {
        px: (unit === "km" ? length : length * AU_KM) / kmPerPixel,
        label: unit === "km" ? kmLabel(length) : `${COUNT.format(length)} AU`,
    };
};
