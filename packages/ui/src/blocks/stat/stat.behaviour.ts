/**
 * <Stat>: counts up on first full view, unless inline or reduced motion.
 * Root `.stat`. `.stat__count` takes `data-value`, `data-decimals` and
 * `data-locale`.
 */

import { behaviour } from "../../lib/behaviour.ts";
import { reducedMotion } from "../../lib/motion.ts";

const DURATION = 1500;

const easeOut = (t: number) => 1 - (1 - t) ** 4;

const formatter = (el: HTMLElement) =>
    new Intl.NumberFormat(el.dataset.locale, {
        minimumFractionDigits: Number(el.dataset.decimals),
        maximumFractionDigits: Number(el.dataset.decimals),
    });

const stat = behaviour(".stat", (root) => {
    // An inline number sits in a sentence, so it mustn't change under the
    // reader (or read "0k" until it scrolls in)
    if (reducedMotion() || root.classList.contains("stat--inline")) return;
    const el = root.querySelector<HTMLElement>(".stat__count");
    if (!el) return;

    const value = Number(el.dataset.value);
    const format = formatter(el);
    let frame = 0;

    const count = () => {
        // Setting the text node's data avoids a whole-stat relayout every frame
        const text = el.firstChild as Text;
        let start: number | undefined;
        const step = (now: number) => {
            start ??= now;
            const t = Math.min((now - start) / DURATION, 1);
            text.data = format.format(value * easeOut(t));
            frame = t < 1 ? requestAnimationFrame(step) : 0;
        };
        frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                observer.disconnect();
                count();
            }
        },
        { threshold: 1 },
    );

    // Zero it now, or stats already on screen would flash their final number
    el.textContent = format.format(0);
    observer.observe(el);

    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        el.textContent = format.format(value);
    };
});

export const initStat = stat.init;
export const initStats = stat.initAll;
