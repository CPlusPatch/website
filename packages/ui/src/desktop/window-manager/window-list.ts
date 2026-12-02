/**
 * The window manager's list of open windows, one button each.
 *
 * @module
 */

import { type Managed, wheelDelta } from "./window-manager.ts";

export type WindowListDeps = {
    managed: ReadonlyMap<string, Managed>;
    top: () => string | undefined;
    minimise: (id: string) => void;
    show: (id: string, visible: boolean) => void;
    dropStaleHash: () => void;
};

export type WindowListView = {
    opened: readonly string[];
    minimised: ReadonlySet<string>;
    active: string | undefined;
};

export type WindowList = {
    render: (view: WindowListView) => void;
};

export const bindWindowList = (
    list: HTMLElement,
    deps: WindowListDeps,
    signal: AbortSignal,
): WindowList => {
    const listWasHidden = list.hidden;
    const items = new Map<
        string,
        { button: HTMLElement; state: HTMLElement }
    >();

    const makeItem = (id: string) => {
        const win = deps.managed.get(id);
        if (!win) return;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "bar taskbar__item";
        button.dataset.window = id;

        const icon = win.el.querySelector(".window__icon")?.cloneNode(true);
        if (icon instanceof SVGElement) {
            icon.setAttribute("class", "taskbar__icon");
            icon.setAttribute("aria-hidden", "true");
            button.append(icon);
        }

        const label = document.createElement("span");
        label.className = "bar__fill bar__fill--truncate taskbar__label";
        label.textContent = win.title?.textContent?.trim() ?? id;
        // The full title, for when a crowded bar leaves only the icon.
        button.title = label.textContent;

        const state = document.createElement("span");
        state.className = "taskbar__state";
        state.textContent = " (minimised)";
        state.hidden = true;
        button.append(label, state);

        items.set(id, { button, state });
        const li = document.createElement("li");
        li.append(button);
        list.append(li);
    };

    const keepInView = (button: HTMLElement) => {
        if (list.scrollWidth > list.clientWidth) {
            button.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
    };

    const render = ({ opened, minimised, active }: WindowListView) => {
        for (const [id, item] of items) {
            if (opened.includes(id)) continue;

            item.button.closest("li")?.remove();
            items.delete(id);
        }

        let arrived: HTMLElement | undefined;
        for (const id of opened) {
            if (!items.has(id)) makeItem(id);

            const item = items.get(id);
            if (!item) continue;

            const hidden = minimised.has(id);
            item.button.classList.toggle("taskbar__item--minimised", hidden);
            item.state.hidden = !hidden;
            if (id === active) {
                if (item.button.getAttribute("aria-current") !== "true") {
                    arrived = item.button;
                }
                item.button.setAttribute("aria-current", "true");
            } else item.button.removeAttribute("aria-current");
        }

        // An empty list would be announced as one, so it's hidden.
        list.hidden = items.size === 0;

        if (arrived) keepInView(arrived);
    };

    list.addEventListener(
        "click",
        (event) => {
            if (!(event.target instanceof Element)) return;

            const id =
                event.target.closest<HTMLElement>("button")?.dataset.window;
            if (!id || !items.has(id)) return;

            const visible = event.detail === 0;
            if (id === deps.top()) {
                deps.minimise(id);
                items.get(id)?.button.focus({ preventScroll: true });
            } else {
                deps.show(id, visible);
                deps.dropStaleHash();
            }
        },
        { signal },
    );

    // The browser only scrolls a focused button in once it's fully hidden, so
    // this also catches one under an edge fade.
    list.addEventListener(
        "focusin",
        (event) => {
            if (!(event.target instanceof HTMLElement)) return;
            if (list.scrollWidth <= list.clientWidth) return;

            event.target.scrollIntoView({
                block: "nearest",
                inline: "nearest",
            });
        },
        { signal },
    );

    list.addEventListener(
        "wheel",
        (event) => {
            const delta = wheelDelta(event, list);
            if (delta === 0) return;

            list.scrollLeft += delta;
            event.preventDefault();
        },
        { signal },
    );

    // A narrower list can push the top window's button out of view.
    const listObserver = new ResizeObserver(() => {
        const current = list.querySelector<HTMLElement>("[aria-current]");
        if (current) keepInView(current);
    });
    listObserver.observe(list);

    signal.addEventListener(
        "abort",
        () => {
            listObserver.disconnect();

            for (const { button } of items.values()) {
                button.closest("li")?.remove();
            }
            items.clear();
            list.hidden = listWasHidden;
        },
        { once: true },
    );

    return { render };
};
