/**
 * Page-wide easter eggs. Browser only: call them from page scripts.
 *
 * @module
 */

import { reducedMotion } from "@cpluspatch/ui/lib/motion.ts";
import Uwuifier from "uwuifier";
import legoSound from "../data/lego/lego.mp3?url";
import { loadDestructor } from "./destructor.ts";

/** Elements whose text isn't words, and fields they type in. */
const SKIPPED = "script, style, template, textarea, input, svg, code, pre";

/**
 * Rewrites the page's text nodes and returns a function that undoes it. With
 * `live`, text added later is rewritten too. `rewrite` must be idempotent.
 */
const rewriteText = (rewrite: (text: string) => string, live = false) => {
    const originals = new Map<Text, string>();
    // Tells our writes from the page's own.
    const written = new Map<Text, string>();

    const visit = (text: Text) => {
        if (text.parentElement?.closest(SKIPPED) || !text.data.trim()) return;
        const value = text.data;
        const [, before, words, after] =
            value.match(/^(\s*)([\s\S]*?)(\s*)$/) ?? [];
        const next = before + rewrite(words ?? "") + after;
        if (next === value) return;
        if (!originals.has(text)) originals.set(text, value);
        written.set(text, next);
        text.data = next;
    };
    const visitAll = (root: Node) => {
        if (root.nodeType === Node.TEXT_NODE) return visit(root as Text);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            visit(node as Text);
        }
    };
    visitAll(document.body);

    const observer = live
        ? new MutationObserver((records) => {
              for (const record of records) {
                  if (record.type === "characterData") {
                      const text = record.target as Text;
                      // Our own writes come back as mutations too.
                      if (text.data === written.get(text)) continue;
                      // The page's new text is the original now.
                      originals.delete(text);
                      visit(text);
                  } else {
                      for (const node of record.addedNodes) visitAll(node);
                  }
              }
          })
        : undefined;
    observer?.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
    });

    return () => {
        observer?.disconnect();
        for (const [text, value] of originals) text.data = value;
    };
};

const uwuifier = new Uwuifier();

/** By length, so a word can be swapped for one about as long. */
const SWEARS: Record<number, string[]> = {
    3: ["ass", "tit", "cum"],
    4: ["shit", "fuck", "damn", "crap", "piss", "dick", "cock", "arse"],
    5: ["bitch", "prick", "balls", "shite", "frick"],
    6: ["bloody", "wanker", "bugger", "asshat", "fucker"],
    7: ["bastard", "jackass", "dumbass", "fuckwit", "shitass"],
    8: ["dickhead", "bullshit", "shithead", "fuckface", "assclown"],
    9: ["shitstorm", "fuckstick", "shitfaced", "douchebag"],
    10: ["cocksucker", "dickweasel", "shitbucket"],
    11: ["clusterfuck", "bullshitter", "fucknugget"],
    12: ["motherfucker"],
};
const lengths = Object.keys(SWEARS).map(Number);

/** A swear about as long as the word, the same one each time for a word. */
const swearFor = (word: string) => {
    const length = lengths.reduce((best, next) =>
        Math.abs(next - word.length) < Math.abs(best - word.length)
            ? next
            : best,
    );
    const choices = SWEARS[length] ?? [];
    let hash = 0;
    for (const char of word.toLowerCase()) {
        hash = (hash * 31 + (char.codePointAt(0) ?? 0)) | 0;
    }
    const picked = choices[Math.abs(hash) % choices.length] ?? "fuck";
    if (word.length > 1 && word === word.toUpperCase()) {
        return picked.toUpperCase();
    }
    if (word[0] !== word[0]?.toLowerCase()) {
        return picked[0]?.toUpperCase() + picked.slice(1);
    }
    return picked;
};

/**
 * Shakes the page's children and the top layer, which a shaking body would
 * leave still. With reduced motion, does nothing.
 */
export const shake = async () => {
    if (reducedMotion()) return;
    const steps = 24;
    const keyframes = Array.from({ length: steps + 1 }, (_, step) => {
        const strength = 1 - step / steps;
        const jolt = (max: number) => (Math.random() * 2 - 1) * max * strength;
        return {
            translate: `${jolt(24)}px ${jolt(24)}px`,
            rotate: `${jolt(3)}deg`,
        };
    });
    // A set, as an element can be both.
    const targets = new Set([
        ...document.body.children,
        ...document.querySelectorAll(":popover-open, dialog[open]"),
    ]);
    // Shaken sideways, the page would flash a horizontal scrollbar.
    const root = document.documentElement;
    const overflow = root.style.overflowX;
    root.style.overflowX = "clip";
    await Promise.all(
        [...targets].map(
            (target) => target.animate(keyframes, { duration: 900 }).finished,
        ),
    );
    root.style.overflowX = overflow;
};

/**
 * Breaks the page apart like a Lego model, with the sound of one falling.
 * With reduced motion, only the sound plays. Resolves once it has fallen.
 */
export const lego = async () => {
    // A blocked sound only loses the audio, so the error is ignored.
    new Audio(legoSound).play().catch(() => undefined);
    if (reducedMotion()) return;
    (await loadDestructor()).shatter();
};

/** Uwuifies every text on the page. Returns a function that undoes it. */
export const uwuify = () =>
    rewriteText((text) => uwuifier.uwuifySentence(text));

/**
 * Swaps every word on the page for a swear about as long. Returns an undo.
 */
export const swear = () =>
    rewriteText((text) => text.replace(/\p{L}+/gu, swearFor));

/**
 * Matches a whole word, not part of an address, path, handle or longer word.
 * "cpluspatch.com" stays as it is, and "Heaven" is not "He".
 */
const standalone = (words: string) =>
    new RegExp(String.raw`(?<![\w@./:#-])(?:${words})(?![\w@/-]|\.\w)`, "g");
const NAME = standalone("CPlusPatch");
const HE = standalone("he|He|HE");

/** The name and pronoun swapped: "Jesse" and "she" (see `jesse`). */
export const swapNames = (text: string) =>
    text
        .replace(NAME, "Jesse")
        .replace(HE, (he) =>
            he === "he" ? "she" : he === "HE" ? "SHE" : "She",
        );

/**
 * Applies the funny to the page's words and title, and to text added later.
 * Not addresses or links. Returns a function that undoes it.
 */
export const jesse = () => {
    const title = document.title;
    document.title = swapNames(title);
    const undo = rewriteText(swapNames, true);
    return () => {
        undo();
        document.title = title;
    };
};
