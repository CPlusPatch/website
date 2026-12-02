/**
 * <PauseButton> behaviour. Root `[data-pause-target]` is the button; its value
 * is the ancestor's selector. The ancestor gets `data-paused`.
 */

import { behaviour } from "../../lib/behaviour.ts";
import { reducedMotion } from "../../lib/motion.ts";

/** Presses or releases a <PauseButton> and pauses its target to match. */
export const setPaused = (button: HTMLElement, paused: boolean) => {
    button.setAttribute("aria-pressed", String(paused));
    button
        .closest(button.dataset.pauseTarget ?? "")
        ?.toggleAttribute("data-paused", paused);
};

const pauseButton = behaviour("[data-pause-target]", (button, signal) => {
    button.addEventListener(
        "click",
        () => setPaused(button, button.getAttribute("aria-pressed") !== "true"),
        { signal },
    );
});

export const initPauseButton = pauseButton.init;
export const initPauseButtons = pauseButton.initAll;

/**
 * Calls `tick` every `interval` ms while `root` is on screen and not paused.
 * Sets `data-running`. Under reduced motion it presses the button first.
 */
export const playWhileVisible = (
    root: HTMLElement,
    control: HTMLElement | null,
    interval: number,
    tick: () => void,
    { pauseForReducedMotion = true } = {},
): (() => void) => {
    let visible = false;
    let timer = 0;
    const play = () => {
        const playing = visible && !root.hasAttribute("data-paused");
        root.toggleAttribute("data-running", playing);
        if (playing && !timer) {
            timer = window.setInterval(tick, interval);
        } else if (!playing && timer) {
            clearInterval(timer);
            timer = 0;
        }
        // Script animations already under way stop and go with it
        for (const animation of root.getAnimations({ subtree: true })) {
            if (animation.playState === "finished") continue;
            if (playing) animation.play();
            else animation.pause();
        }
    };

    const button = control?.querySelector<HTMLElement>("[data-pause-target]");
    if (control) control.hidden = false;
    if (button && pauseForReducedMotion && reducedMotion()) {
        setPaused(button, true);
    }

    const mutations = new MutationObserver(play);
    mutations.observe(root, { attributeFilter: ["data-paused"] });
    const intersections = new IntersectionObserver(([entry]) => {
        if (!entry) return;

        visible = entry.isIntersecting;
        play();
    });
    intersections.observe(root);

    return () => {
        mutations.disconnect();
        intersections.disconnect();
        clearInterval(timer);
        timer = 0;
        root.removeAttribute("data-running");
        if (control) control.hidden = true;
    };
};
