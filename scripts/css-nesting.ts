/**
 * Checks CSS nesting: `block` and `block__part` are top-level rules, and a
 * block's modifiers and states nest inside it. Usage: `css-nesting.ts [dir...]`.
 * @module
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";

type Rule = { selectors: string[]; line: number; parent?: string[] };

/** Splits a selector list on the commas outside parentheses. */
export const splitList = (list: string): string[] => {
    const out = [""];
    let depth = 0;

    for (const c of list) {
        if (c === "(") depth++;
        if (c === ")") depth--;
        if (c === "," && depth === 0) out.push("");
        else out[out.length - 1] += c;
    }

    return out.map((s) => s.trim());
};

const rules = (css: string): Rule[] => {
    const out: Rule[] = [];
    const stack: (string[] | null)[] = [];
    let start = 0;

    for (let i = 0; i < css.length; i++) {
        if (css[i] === ";" || css[i] === "}") start = i + 1;
        if (css[i] === "}") stack.pop();
        if (css[i] !== "{") continue;

        const prelude = css.slice(start, i).trim();
        const isRule = !/^(@|from\b|to\b|\d)/.test(prelude);
        const selectors = splitList(
            prelude.replace(/:global\(([^()]*)\)/g, "$1"),
        );
        const line = css.slice(0, i).split("\n").length;
        if (isRule)
            out.push({
                selectors,
                line,
                parent: stack.findLast((s) => s !== null) ?? undefined,
            });
        stack.push(isRule ? selectors : null);
        start = i + 1;
    }

    return out;
};

// A bare block. `.x--m .x__y` and `.x__a .x__y` mean more than `.x__y`, so they may nest.
const BLOCK = /^\.((?:(?!--|__)[\w-])+)$/;

/** The nesting problems in a stylesheet, as `line: message`. */
export const problems = (css: string): string[] => {
    const all = rules(css);
    const topLevel = new Set(
        all.filter((r) => !r.parent).flatMap((r) => r.selectors),
    );
    const found: string[] = [];

    for (const { selectors, line, parent } of all) {
        for (const sel of selectors) {
            // `.x__item:hover > &` styles the parent, so it isn't a nested part.
            const part = sel.includes("&")
                ? undefined
                : sel.match(/^\.([\w-]+__[\w-]+)/)?.[1];
            const parentBlocks = parent?.map((p) => p.match(BLOCK)?.[1]);
            if (
                part &&
                parentBlocks?.every((b) => b && part.startsWith(`${b}__`))
            ) {
                found.push(
                    `${line}: ${sel} is nested in ${parent?.join(", ")}; make it a top-level rule`,
                );
            }

            const base = sel.match(
                /^\.((?:(?!--)[\w-])+)(?=(--[\w-]+)?(::?[\w-]+(\(.*\))?)?$)(?!$)/,
            )?.[1];
            if (!parent && base && topLevel.has(`.${base}`)) {
                found.push(
                    `${line}: ${sel} belongs inside .${base} as &${sel.startsWith(`.${base}--`) ? sel : sel.slice(base.length + 1)}`,
                );
            }
        }
    }

    return found;
};

/** The CSS of a file, with everything outside `<style>` and comments blanked so lines keep their numbers. */
export const stylesOf = (path: string, text: string): string => {
    const blank = (s: string) => s.replace(/[^\n]/g, " ");
    const css = path.endsWith(".css")
        ? text
        : text.replace(
              /([\s\S]*?)(<style[^>]*>[\s\S]*?<\/style>|$)/g,
              (_, outside: string, style: string) =>
                  blank(outside) + style.replace(/<\/?style[^>]*>/g, blank),
          );

    return css.replace(/\/\*[\s\S]*?\*\//g, blank);
};

if (import.meta.main) {
    let count = 0;

    for (const root of Deno.args.length ? Deno.args : ["src", "packages"]) {
        const files = readdirSync(root, {
            recursive: true,
            encoding: "utf8",
        }).filter(
            (f) =>
                /\.(css|astro|svelte)$/.test(f) &&
                !/(^|\/)(node_modules|dist|\.astro)(\/|$)/.test(f),
        );

        for (const file of files) {
            const path = join(root, file);
            for (const p of problems(
                stylesOf(path, Deno.readTextFileSync(path)),
            )) {
                console.log(`${path}:${p}`);
                count++;
            }
        }
    }

    if (count) {
        console.error(`${count} CSS nesting problems`);
        Deno.exit(1);
    }
}
