/**
 * The page's one physics simulation, shared by the gravity gun and the
 * terminal's `lego` command. Browser only.
 *
 * @module
 */

import type { Destructor } from "@cpluspatch/destructor";

let simulation: Promise<Destructor> | undefined;
let running = false;

/** Whether the simulation exists yet, rather than still loading or not asked for. */
export const isDestructorRunning = (): boolean => running;

/** Starts the simulation on first use. Uses the gravity gun's ground, if any. */
export const loadDestructor = (): Promise<Destructor> =>
    (simulation ??= import("@cpluspatch/destructor").then(({ Destructor }) => {
        const root = document.querySelector<HTMLElement>(".destructor");
        const trigger = root?.querySelector<HTMLElement>(
            ".destructor__trigger",
        );
        const ground = root?.dataset.ground
            ? document.querySelector(root.dataset.ground)
            : null;
        const created = new Destructor({ trigger, ground });
        running = true;
        return created;
    }));
