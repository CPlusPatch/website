/**
 * @module
 * Autosave of the scenario, and loading a share link from the address bar.
 */

import { cue } from "./audio/cues.ts";
import {
    decodeDocument,
    hashPayload,
    type SavedStorage,
    startTime,
    writeSaved,
} from "./persistence.ts";
import type { Scene } from "./state/scene.ts";
import type { Notices } from "./ui/notices.ts";

const SAVE_DELAY_MS = 500;

export type Page = {
    hash: () => string;
    stripHash: () => void;
    hidden: () => boolean;
    window: EventTarget;
    document: EventTarget;
};

export type Session = {
    saveSoon: () => void;
    saveNow: () => void;
    loadHash: () => Promise<void>;
    destroy: () => void;
};

export const createSession = (options: {
    scene: Scene;
    storage: SavedStorage;
    notices: Pick<Notices, "show">;
    page: Page;
    rebuild: () => void;
    update: (change: { added: string[]; removed: string[] }) => void;
}): Session => {
    const { scene, storage, notices, page, rebuild, update } = options;

    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    const saveNow = () => {
        clearTimeout(saveTimer);
        saveTimer = undefined;
        writeSaved(storage, {
            ...scene.doc,
            scenario: { ...scene.scenario, time: scene.clock.t },
        });
    };
    const saveSoon = () => {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveNow, SAVE_DELAY_MS);
    };

    // A running clock emits nothing, so its time is saved when the page goes.
    const onVisibility = () => {
        if (page.hidden()) saveNow();
    };

    // Each load takes an id, so a late decode can tell it's stale.
    let loadId = 0;
    let destroyed = false;

    let lastGood = scene.doc;
    let restoring = false;

    // A scenario that can't be drawn goes back to the last good one.
    const rebuildOrRestore = (): boolean => {
        try {
            rebuild();
            lastGood = scene.doc;

            return true;
        } catch {
            // A failed restore would only fail again, and its notice is already
            // shown.
            if (restoring) return false;

            notices.show("destructive", "The model can't be drawn.");

            const focused = scene.focused;
            restoring = true;
            try {
                scene.load(lastGood, scene.clock.t);
            } finally {
                restoring = false;
            }
            if (scene.scenario.bodies.some((body) => body.id === focused)) {
                scene.focus(focused);
            }

            return false;
        }
    };

    const off = scene.on((event) => {
        if (event.type === "scenario") {
            // Any new scenario, even an Import or Reset, cancels a pending
            // link.
            loadId++;

            if (!rebuildOrRestore()) return;
        }

        if (event.type === "bodies") {
            try {
                update({ added: event.added, removed: event.removed });
                lastGood = scene.doc;
            } catch {
                if (!rebuildOrRestore()) return;
            }
        }

        // A burn or an edit is kept if a later rebuild fails.
        if (event.type === "body") lastGood = scene.doc;

        // Focus and selection aren't saved.
        if (event.type !== "selection" && event.type !== "focus") saveSoon();
    });

    const loadHash = async () => {
        const payload = hashPayload(page.hash());
        if (payload === null) return;

        page.stripHash();

        const id = ++loadId;
        const result = await decodeDocument(payload);
        if (destroyed || id !== loadId) return;

        if (!result.ok) {
            notices.show(
                "destructive",
                "The shared link isn't a valid scenario, so nothing changed.",
            );
            return;
        }

        cue("load");
        scene.load(result.doc, startTime(result.doc.scenario));
        saveNow();
    };
    const onHashChange = () => {
        // A decode failure is handled in `loadHash`, so this is a throw while
        // loading.
        loadHash().catch(() => {
            notices.show("destructive", "The shared link couldn't be opened.");
        });
    };

    page.window.addEventListener("hashchange", onHashChange);
    page.window.addEventListener("pagehide", saveNow);
    page.document.addEventListener("visibilitychange", onVisibility);

    return {
        saveSoon,
        saveNow,
        loadHash,
        destroy: () => {
            destroyed = true;
            if (saveTimer !== undefined) saveNow();
            page.window.removeEventListener("hashchange", onHashChange);
            page.window.removeEventListener("pagehide", saveNow);
            page.document.removeEventListener("visibilitychange", onVisibility);
            off();
        },
    };
};
