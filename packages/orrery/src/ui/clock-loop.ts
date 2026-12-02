import { unixMsToJ2000s } from "@cpluspatch/orbit";
import { advanceClock } from "@cpluspatch/render";
import type { Departure, Scene } from "../state/scene.ts";

export type ClockLoop = {
    stop: () => void;
    settling: () => boolean;
};

/**
 * Advances the clock of `scene` every frame. `onDeparture` runs when the time
 * leaves the focused or selected body's lifetime.
 */
export const startClockLoop = (
    scene: Scene,
    onDeparture: (departure: Departure) => void,
): ClockLoop => {
    let frame = 0;
    let lastFrame = performance.now();
    let lastNowT = unixMsToJ2000s(Date.now());
    let settling = false;

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);

        const dt = Math.min((now - lastFrame) / 1000, 0.1);
        lastFrame = now;

        const nowT = unixMsToJ2000s(Date.now());
        advanceClock(scene.clock, dt, lastNowT, nowT);
        lastNowT = nowT;

        // The departure is one message, so the focus and selection events stay
        // quiet.
        settling = true;
        let departure: Departure | null;
        try {
            departure = scene.settlePresence();
        } finally {
            settling = false;
        }
        if (departure !== null) onDeparture(departure);
    };
    frame = requestAnimationFrame(tick);

    return {
        stop: () => cancelAnimationFrame(frame),
        settling: () => settling,
    };
};
