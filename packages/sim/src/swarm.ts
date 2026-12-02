/**
 * The satellite snapshot as a swarm of points, propagated in bulk. No DOM.
 *
 * @module
 */

import { DAY } from "@cpluspatch/orbit";
import {
    type Catalogue,
    SATELLITE_GROUPS,
    type SatelliteGroup,
} from "./catalogue.ts";
import { type OrbitClass, orbitClass } from "./orbit-class.ts";
import { type Cloud, type CloudHost, prepareCloud } from "./propagate/cloud.ts";

/** Seconds either side of the snapshot's epoch the swarm is drawn. */
export const SNAPSHOT_WINDOW = 365 * DAY;

export type Swarm = Cloud & {
    /** Indices into `SATELLITE_GROUPS`. */
    groups: Uint8Array;
    classes: OrbitClass[];
    names: string[];
    /** Metres. Altitudes are measured from it. */
    radius: number;
};

/**
 * Prepares `catalogue` for `host`, whose radius and rotation set the orbit
 * classes. Without gravity the satellites don't precess.
 */
export const prepareSwarm = (catalogue: Catalogue, host: CloudHost): Swarm => {
    const cloud = prepareCloud(catalogue, host);
    const classes: OrbitClass[] = [];

    for (let k = 0; k < cloud.count; k++) {
        classes.push(
            orbitClass(
                {
                    a: cloud.a[k] as number,
                    e: cloud.e[k] as number,
                    epoch: cloud.t0[k] as number,
                },
                host,
            ),
        );
    }

    return {
        ...cloud,
        groups: catalogue.groups,
        classes,
        names: catalogue.names,
        radius: host.radius,
    };
};

/**
 * Seconds `t` lies outside the window around `epoch`: positive after,
 * negative before, 0 inside.
 */
export const snapshotGap = (t: number, epoch: number): number => {
    const offset = t - epoch;
    if (offset > SNAPSHOT_WINDOW) return offset - SNAPSHOT_WINDOW;
    if (offset < -SNAPSHOT_WINDOW) return offset + SNAPSHOT_WINDOW;

    return 0;
};

export const inSnapshotWindow = (swarm: Swarm, t: number): boolean =>
    snapshotGap(t, swarm.epoch) === 0;

export const selectShown = (
    swarm: Swarm,
    groups: ReadonlySet<SatelliteGroup>,
): Uint32Array => {
    const on = SATELLITE_GROUPS.map((group) => groups.has(group));
    const shown = new Uint32Array(swarm.count);
    let count = 0;
    for (let k = 0; k < swarm.count; k++) {
        if (on[swarm.groups[k] ?? 0]) shown[count++] = k;
    }

    return shown.slice(0, count);
};

/** What the info panel shows. Altitudes are in km, the period in s. */
export type SatelliteFacts = {
    name: string;
    group: SatelliteGroup;
    orbitClass: OrbitClass;
    altitudeKm: number;
    perigeeKm: number;
    apogeeKm: number;
    periodS: number;
    /** Radians, to the equator. */
    inclination: number;
};

export const satelliteFacts = (
    swarm: Swarm,
    k: number,
    t: number,
): SatelliteFacts => {
    const a = swarm.a[k] as number;
    const e = swarm.e[k] as number;
    const at = new Float32Array(3);
    swarm.positionsAt(t, Uint32Array.of(k), at);

    return {
        name: swarm.names[k] as string,
        group: SATELLITE_GROUPS[swarm.groups[k] as number] as SatelliteGroup,
        orbitClass: swarm.classes[k] as OrbitClass,
        altitudeKm: Math.hypot(...at) - swarm.radius / 1000,
        perigeeKm: (a * (1 - e) - swarm.radius) / 1000,
        apogeeKm: (a * (1 + e) - swarm.radius) / 1000,
        periodS: (2 * Math.PI) / (swarm.n[k] as number),
        inclination: swarm.i[k] as number,
    };
};
