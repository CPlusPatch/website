import type { State } from "@cpluspatch/orbit";
import type { Body, Scenario, Snapshot, System } from "@cpluspatch/sim";
import type { Clock } from "./clock.ts";

/** What a `SceneSource` tells its listeners. The view reads the first three. */
export type SceneEvent =
    | { type: "focus"; id: string }
    | { type: "selection"; id: string | null }
    | { type: "body"; id: string }
    | { type: "clock" }
    | { type: "bodies"; added: string[]; removed: string[] }
    | { type: "scenario" };

/** What the view draws. Orrery's `Scene` fits it. */
export type SceneSource = {
    readonly scenario: Scenario;
    /** The bodies with every parent before its children. */
    readonly order: Body[];
    readonly system: System;
    readonly clock: Clock;
    readonly focused: string;
    readonly selected: string | null;
    snapshot(): Snapshot;
    states(): Map<string, State>;
    on(fn: (event: SceneEvent) => void): () => void;
};
