import type { Scenario } from "@cpluspatch/sim";
import { eridani, gargantua, kerbol, tauCeti } from "./fiction.ts";
import { solarSystem } from "./solar-system.ts";

export const builtInScenarios: readonly Scenario[] = [
    solarSystem,
    gargantua,
    tauCeti,
    eridani,
    kerbol,
];
