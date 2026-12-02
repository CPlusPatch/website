import { add, type State } from "@cpluspatch/orbit";
import { type Track, tracksByBody } from "./propagate/index.ts";
import type { Body, Scenario } from "./scenario.ts";
import { isOrbiting } from "./scenario.ts";

/**
 * The state of every body relative to the root at `t`, given
 * `sortByDepth(scenario)`. Without `tracks`, `order`'s presets must be filled.
 */
export const worldStates = (
    _scenario: Scenario,
    order: Body[],
    t: number,
    tracks: ReadonlyMap<string, Track> = tracksByBody(order),
): Map<string, State> => {
    const byId = new Map(order.map((body) => [body.id, body]));
    const states = new Map<string, State>();

    for (const body of order) {
        if (!isOrbiting(body)) {
            states.set(body.id, {
                r: { x: 0, y: 0, z: 0 },
                v: { x: 0, y: 0, z: 0 },
            });

            continue;
        }

        const parent = byId.get(body.orbit.parent);
        const parentState = states.get(body.orbit.parent);

        if (!parent || !parentState) {
            throw new Error(
                `${body.id} comes before its parent ${body.orbit.parent} in the order`,
            );
        }

        const track = tracks.get(body.id);

        if (!track) {
            throw new Error(`No track for ${body.id}`);
        }

        const local = track.stateAt(t);

        states.set(body.id, {
            r: add(parentState.r, local.r),
            v: add(parentState.v, local.v),
        });
    }

    return states;
};
