/**
 * Writes the mouse position to --pointer-x and --pointer-y on each
 * [data-pointer] element, once per frame. Mouse only.
 *
 * Not on :root, which would restyle the whole page on every move.
 *
 * @module
 */

const OFFSCREEN = -9999;

const targets = [...document.querySelectorAll<HTMLElement>("[data-pointer]")];
let x = OFFSCREEN;
let y = OFFSCREEN;
let raf = 0;

const schedule = () => {
    if (!raf) raf = requestAnimationFrame(flush);
};

function flush() {
    raf = 0;
    for (const el of targets) {
        el.style.setProperty("--pointer-x", String(x));
        el.style.setProperty("--pointer-y", String(y));
    }
}

if (targets.length) {
    addEventListener(
        "pointermove",
        (e) => {
            if (e.pointerType !== "mouse") return;
            x = Math.trunc(e.clientX);
            y = Math.trunc(e.clientY);
            schedule();
        },
        { passive: true },
    );

    document.documentElement.addEventListener("mouseleave", () => {
        x = y = OFFSCREEN;
        schedule();
    });
}
