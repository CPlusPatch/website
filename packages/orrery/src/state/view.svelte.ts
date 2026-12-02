import type { Scene } from "./scene.ts";

export class ViewState {
    clock: { paused: boolean; rate: number; sets: number };

    #scene: Scene;
    #off: () => void;

    constructor(scene: Scene) {
        this.#scene = scene;
        this.clock = $state({
            paused: scene.clock.paused,
            rate: scene.clock.rate,
            sets: 0,
        });

        // The clock isn't held by the scene, so its flags are copied on the
        // events.
        this.#off = scene.on((event) => {
            if (event.type === "clock" || event.type === "scenario") {
                this.clock.paused = scene.clock.paused;
                this.clock.rate = scene.clock.rate;
                this.clock.sets += 1;
            }
        });
    }

    get focus(): string {
        return this.#scene.focused;
    }

    get selected(): string | null {
        return this.#scene.selected;
    }

    setFocus(id: string): void {
        this.#scene.focus(id);
    }

    select(id: string | null): void {
        this.#scene.select(id);
    }

    /** The clock's time in seconds since J2000. Not reactive. */
    now(): number {
        return this.#scene.clock.t;
    }

    setClock(change: { t?: number; rate?: number; paused?: boolean }): void {
        this.#scene.setClock(change);
    }

    destroy(): void {
        this.#off();
    }
}
