import { expect, test } from "vitest";
import { commands } from "vitest/browser";

type Box = {
    label: string;
    x: number;
    y: number;
    width: number;
    height: number;
};

// Case name to the reason its layout legitimately differs.
const SKIP = new Map<string, string>();

const IGNORED = new Set(["SCRIPT", "STYLE", "TEMPLATE"]);

const cases = await commands.layoutCases();

// Every element and every non-blank text node, in document order, relative to `root`.
const measure = (root: HTMLElement): Box[] => {
    const origin = root.getBoundingClientRect();
    const range = document.createRange();
    const boxes: Box[] = [];
    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    );

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        let label: string;
        let rect: DOMRect;

        if (node instanceof Element) {
            if (IGNORED.has(node.tagName)) continue;

            label = `<${node.localName}${node.getAttribute("class") ? ` class="${node.getAttribute("class")}"` : ""}>`;
            rect = node.getBoundingClientRect();
        } else {
            if (!node.textContent?.trim()) continue;

            label = JSON.stringify(node.textContent.trim());
            range.selectNodeContents(node);
            rect = range.getBoundingClientRect();
        }

        boxes.push({
            label,
            x: rect.x - origin.x,
            y: rect.y - origin.y,
            width: rect.width,
            height: rect.height,
        });
    }

    return boxes;
};

const measureHtml = (html: string): Box[] => {
    const root = document.createElement("div");
    root.style.width = "40rem";
    root.innerHTML = html;
    document.body.append(root);

    try {
        return measure(root);
    } finally {
        root.remove();
    }
};

const show = ({ x, y, width, height }: Box) =>
    `x=${x} y=${y} w=${width} h=${height}`;

test.each(cases.filter(({ name }) => !SKIP.has(name)))(
    "$name lays out the same in Astro and Svelte",
    ({ astro, svelte }) => {
        const expected = measureHtml(astro);
        const actual = measureHtml(svelte);

        expect(actual.length, "number of boxes").toBe(expected.length);

        for (const [i, box] of expected.entries()) {
            const other = actual[i] as Box;
            const same = (["x", "y", "width", "height"] as const).every(
                (key) => Math.abs(box[key] - other[key]) <= 0.5,
            );

            expect(
                same,
                `${box.label} (box ${i}): Astro ${show(box)}, Svelte ${show(other)}`,
            ).toBe(true);
        }
    },
);
