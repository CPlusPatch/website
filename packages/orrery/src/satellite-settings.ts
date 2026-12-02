import { SATELLITE_GROUPS, type SatelliteGroup } from "@cpluspatch/sim";
import type { SavedStorage } from "./persistence.ts";

export const SATELLITES_KEY = "orrery:satellites:v1";

/** The saved groups that are on, or none if they're missing or bad. */
export const readSatellites = (storage: SavedStorage): SatelliteGroup[] => {
    try {
        const raw = storage.getItem(SATELLITES_KEY);
        if (raw === null) return [];

        const value: unknown = JSON.parse(raw);
        if (Array.isArray(value)) {
            // Drops unknown names, so a renamed group doesn't break the read.
            return SATELLITE_GROUPS.filter((group) => value.includes(group));
        }
    } catch {
        // Bad or missing saved data: use the default.
    }

    return [];
};

/** Saves the groups that are on. A storage that throws is ignored. */
export const writeSatellites = (
    storage: SavedStorage,
    groups: readonly SatelliteGroup[],
): void => {
    try {
        storage.setItem(SATELLITES_KEY, JSON.stringify(groups));
    } catch {
        // Private mode or a full quota: the switches still work for this visit.
    }
};
