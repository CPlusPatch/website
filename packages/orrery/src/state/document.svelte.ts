import type { Burn, ElementsResult } from "@cpluspatch/orbit";
import { colorOf } from "@cpluspatch/render";
import type { Body, Command, Document, System } from "@cpluspatch/sim";
import { previewBurn } from "../burning.ts";
import type { Scene } from "./scene.ts";

export class DocumentStore {
    #scene: Scene;

    constructor(scene: Scene) {
        this.#scene = scene;
    }

    get doc(): Document {
        return this.#scene.doc;
    }

    get system(): System {
        return this.#scene.system;
    }

    get presentBodies(): readonly Body[] {
        return this.#scene.presentBodies;
    }

    get loads(): number {
        return this.#scene.loads;
    }

    get canUndo(): boolean {
        return this.#scene.canUndo;
    }

    get canRedo(): boolean {
        return this.#scene.canRedo;
    }

    /** The colour of `body`, from the system's bodies (presets filled in). */
    colorOf(body: Body, parent: Body | undefined): string {
        const system = this.system;
        const expanded = (b: Body): Body =>
            system.index.has(b.id) ? system.body(b.id) : b;

        return colorOf(expanded(body), parent && expanded(parent));
    }

    /** Runs a command on one body. A rejected command changes nothing. */
    dispatch(
        cmd: Extract<
            Command,
            {
                type:
                    | "set-orbit"
                    | "schedule-burn"
                    | "update-body"
                    | "add-body"
                    | "remove-body"
                    | "remove-event";
            }
        >,
    ): { ok: true } | { ok: false; errors: string[] } {
        return this.#scene.dispatch(cmd);
    }

    previewBurn(id: string, t: number, dv: Burn): ElementsResult {
        return previewBurn(this.doc.scenario, this.system, id, t, dv);
    }

    /** Restores the document before the last edit. Returns it, or `null`. */
    undo(): string | null {
        return this.#scene.undo();
    }

    /** Applies the edit the last undo took back. Returns it, or `null`. */
    redo(): string | null {
        return this.#scene.redo();
    }

    load(doc: Document, t: number): void {
        this.#scene.load(doc, t);
    }
}
