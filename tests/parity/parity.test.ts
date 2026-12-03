import { ELEMENT_NODE, type Node, parse, TEXT_NODE } from "ultrahtml";
import { describe, expect, test } from "vitest";
import { renderCases, renderSvelteIcon } from "./render.ts";

type Tree = {
    name: string;
    attributes: Record<string, string>;
    children: (Tree | string)[];
};

// Scoping hashes, which only one side emits.
const ASTRO_HASH = /^data-astro-cid-[a-z0-9]+$/;
const SVELTE_HASH = /^svelte-[a-z0-9]+$/;

const isBlank = (child: Tree | string | undefined): boolean => child === " ";

const normalise = (nodes: Node[]): (Tree | string)[] => {
    const out: (Tree | string)[] = [];

    for (const node of nodes) {
        if (node.type === TEXT_NODE) {
            const text = node.value.replace(/\s+/g, " ");
            if (text !== "") out.push(text);
            continue;
        }

        if (node.type !== ELEMENT_NODE) continue;

        const attributes: Record<string, string> = {};

        for (const [key, value] of Object.entries(node.attributes)) {
            if (ASTRO_HASH.test(key)) continue;

            attributes[key] =
                key === "class"
                    ? value
                          .split(/\s+/)
                          .filter(
                              (name) => name !== "" && !SVELTE_HASH.test(name),
                          )
                          .join(" ")
                    : value;
        }

        out.push({
            name: node.name,
            attributes,
            children: normalise(node.children),
        });
    }

    // Whitespace at the start or end of a child list isn't rendered.
    while (out.length > 0 && isBlank(out[0])) out.shift();
    while (out.length > 0 && isBlank(out[out.length - 1])) out.pop();

    return out;
};

// Whitespace beside a Svelte {#if} or {#each}, found by its hydration
// markers. It's formatting, like Astro's, which Astro drops.
const SVELTE_BLOCK_EDGE = /\s+(?=<!--\[)|(?<=<!--\]-->)\s+/g;

// Astro's dev server adds a behaviour <script>. Svelte runs it in an $effect.
const ASTRO_SCRIPT =
    /<script type="module" src="[^"]*\?astro&type=script[^"]*"><\/script>/g;

// Stripped first: ultrahtml drops text that sits before a comment.
const stripComments = (html: string): string =>
    html
        .replace(ASTRO_SCRIPT, "")
        .replace(SVELTE_BLOCK_EDGE, "")
        .replace(/<!--[\s\S]*?-->/g, "");

const tree = (html: string): (Tree | string)[] =>
    normalise(parse(stripComments(html)).children);

const cases = await renderCases();

describe("Svelte ports render the same HTML as the Astro components", () => {
    test("some story has a Svelte port", () => {
        expect(cases).not.toHaveLength(0);
    });

    for (const { name, astro, svelte, skip } of cases) {
        test(name, (context) => {
            if (skip) context.skip(skip);

            expect(tree(svelte), `Astro:  ${astro}\nSvelte: ${svelte}`).toEqual(
                tree(astro),
            );
        });
    }
});

test.each(["lucide:no-such-icon", "mdi:home"])(
    "the Svelte icon throws a built-in icon error on %s",
    (name) => {
        expect(() => renderSvelteIcon(name)).toThrow(
            new RegExp(`${name}.*built-in|built-in.*${name}`),
        );
    },
);
