/**
 * <Navbar>: mirrors the menu checkbox as aria-expanded, which CSS can't.
 * Root `.navbar`, with `[data-navbar-toggle]` (the checkbox) and
 * `[data-navbar-menu]` (given an id if it has none).
 */
import { behaviour } from "../../lib/behaviour.ts";

let nextId = 0;

const navbar = behaviour(".navbar", (root, signal) => {
    const toggle = root.querySelector<HTMLInputElement>("[data-navbar-toggle]");
    const menu = root.querySelector<HTMLElement>("[data-navbar-menu]");
    if (!toggle || !menu) return;

    const hadId = menu.id !== "";
    menu.id ||= `navbar-menu-${nextId++}`;
    toggle.setAttribute("aria-controls", menu.id);

    const sync = () =>
        toggle.setAttribute("aria-expanded", String(toggle.checked));
    toggle.addEventListener("change", sync, { signal });
    sync();

    return () => {
        toggle.removeAttribute("aria-controls");
        toggle.removeAttribute("aria-expanded");
        if (!hadId) menu.removeAttribute("id");
    };
});

export const initNavbar = navbar.init;
export const initNavbars = navbar.initAll;
