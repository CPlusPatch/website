/**
 * Binds a script to markup that already exists, and undoes it on request.
 *
 *     behaviour(".carousel", (root, signal) => {
 *         root.addEventListener("click", ..., { signal });
 *         return () => { ...undo what listeners can't... };
 *     });
 *
 * `init(root)` binds once and returns its cleanup. `initAll(scope)` binds
 * every match in `scope`. Options count only the first time a root is bound.
 */

export interface Behaviour<E extends HTMLElement, O> {
    selector: string;
    init: (root: E, options?: O) => () => void;
    initAll: (scope?: ParentNode, options?: O) => () => void;
}

export const behaviour = <E extends HTMLElement = HTMLElement, O = never>(
    selector: string,
    setup: (
        root: E,
        signal: AbortSignal,
        options?: O,
    ) => undefined | (() => void),
): Behaviour<E, O> => {
    const bound = new WeakMap<E, () => void>();

    const init = (root: E, options?: O) => {
        const existing = bound.get(root);
        if (existing) return existing;

        const controller = new AbortController();
        let teardown: undefined | (() => void);
        let done = false;
        const cleanup = () => {
            if (done) return;
            done = true;
            controller.abort();
            teardown?.();
            bound.delete(root);
        };
        // Set first, so a setup that calls init on its own root finds it bound
        bound.set(root, cleanup);
        try {
            teardown = setup(root, controller.signal, options);
        } catch (error) {
            cleanup();
            throw error;
        }
        return cleanup;
    };

    const initAll = (scope: ParentNode = document, options?: O) => {
        const roots = [...scope.querySelectorAll<E>(selector)];
        if (scope instanceof HTMLElement && scope.matches(selector)) {
            roots.unshift(scope as E);
        }
        const cleanups = roots.map((root) => init(root, options));
        return () => {
            for (const cleanup of cleanups) cleanup();
        };
    };

    return { selector, init, initAll };
};
