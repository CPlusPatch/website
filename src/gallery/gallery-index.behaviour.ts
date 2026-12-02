/**
 * The gallery index's filter and rail marking. Root: `.gallery-index`, holding
 * the rail, tiles (`[data-search]`) and `.gallery-category` sections.
 */
import { behaviour } from "@cpluspatch/ui/lib/behaviour.ts";
import {
    componentUnit,
    filterStatus,
    matches,
    queryWords,
} from "./gallery-index.ts";

// Events that start a scroll of the reader's own, unlike a link's jump.
const READER_SCROLLS = ["wheel", "touchmove", "keydown"] as const;

const setCount = (counter: Element | null, n: number) => {
    const number = counter?.querySelector("[data-n]");
    const unit = counter?.querySelector("[data-unit]");
    if (!number || !unit) return;

    number.textContent = String(n);
    unit.textContent = componentUnit(n);
};

const galleryIndex = behaviour(".gallery-index", (root, signal) => {
    const rail = root.querySelector<HTMLElement>(".gallery-rail");
    const input = rail?.querySelector("input");
    const status = rail?.querySelector('[role="status"]');
    const empty = root.querySelector<HTMLElement>(".gallery-index__empty");
    const tiles = [...root.querySelectorAll<HTMLElement>("[data-search]")];
    const sections = [
        ...root.querySelectorAll<HTMLElement>(".gallery-category"),
    ];
    if (!rail || !input || !status || !empty) return;

    const linkOf = (section: Element) =>
        rail.querySelector<HTMLElement>(`[data-category="${section.id}"]`) ??
        null;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const apply = () => {
        const words = queryWords(input.value);
        let shown = 0;
        for (const tile of tiles) {
            tile.hidden = !matches(tile.dataset.search ?? "", words);
            if (!tile.hidden) shown++;
        }
        for (const section of sections) {
            const left = section.querySelectorAll(
                "[data-search]:not([hidden])",
            ).length;
            section.hidden = left === 0;
            setCount(section.querySelector(".gallery-category__count"), left);
            const link = linkOf(section);
            setCount(link?.querySelector(".gallery-rail__count") ?? null, left);
            link?.toggleAttribute("data-empty", left === 0);
        }
        empty.hidden = shown > 0;
        if (shown === 0) {
            for (const link of rail.querySelectorAll("[aria-current]")) {
                link.removeAttribute("aria-current");
            }
        }
        // Said once typing stops, not at every key.
        clearTimeout(timer);
        timer = setTimeout(() => {
            status.textContent = filterStatus(shown, tiles.length, words);
        }, 400);
    };
    // Escape clears the field and fires this too (SearchField).
    input.addEventListener("input", apply, { signal });
    // A value the browser kept from before going back
    if (input.value) apply();

    // The category in view is the first one in a band near the top.
    const mark = (section: Element) => {
        for (const link of rail.querySelectorAll("[data-category]")) {
            if (link === linkOf(section)) {
                link.setAttribute("aria-current", "true");
            } else {
                link.removeAttribute("aria-current");
            }
        }
    };
    const inBand = new Set<Element>();
    /*
     * A clicked category stays marked until the reader scrolls on their own:
     * the last ones can't reach the band, as the page ends first.
     */
    let locked = false;
    const observer = new IntersectionObserver(
        (entries) => {
            for (const { target, isIntersecting } of entries) {
                if (isIntersecting) inBand.add(target);
                else inBand.delete(target);
            }
            const first = sections.find((section) => inBand.has(section));
            if (first && !locked) mark(first);
        },
        { rootMargin: "-25% 0px -65% 0px" },
    );
    for (const section of sections) observer.observe(section);
    rail.addEventListener(
        "click",
        (event) => {
            const link = (event.target as Element).closest<HTMLElement>(
                "[data-category]",
            );
            const section = sections.find(
                (s) => s.id === link?.dataset.category,
            );
            if (!section) return;

            mark(section);
            locked = true;
            const unlock = () => {
                locked = false;
                for (const type of READER_SCROLLS) {
                    removeEventListener(type, unlock);
                }
            };
            for (const type of READER_SCROLLS) {
                addEventListener(type, unlock, { passive: true, signal });
            }
        },
        { signal },
    );

    return () => {
        observer.disconnect();
        clearTimeout(timer);
    };
});

export const initGalleryIndex = galleryIndex.init;
export const initGalleryIndexes = galleryIndex.initAll;
