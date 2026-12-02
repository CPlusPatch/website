import { assertEquals } from "@std/assert";
import { problems, splitList, stylesOf } from "./css-nesting.ts";

Deno.test("a part nested in its plain block is a problem", () => {
    const css = ".card {\n    .card__title { color: red; }\n}";

    assertEquals(problems(css), [
        "2: .card__title is nested in .card; make it a top-level rule",
    ]);
});

Deno.test("a part under a modifier, state or another block may nest", () => {
    const css = `.card {
    &.card--wide .card__title { color: red; }
    &:hover .card__title { color: blue; }
}
.card--wide { .card__title { color: green; } }
.toolbar { .card__title { color: gray; } }`;

    assertEquals(problems(css), [
        "5: .card--wide belongs inside .card as &.card--wide",
    ]);
});

Deno.test("a top-level modifier or state of a block with a rule belongs inside it", () => {
    const css =
        ".card {}\n.card:hover {}\n.card--wide:hover {}\n.card__title::after {}";

    assertEquals(problems(css), [
        "2: .card:hover belongs inside .card as &:hover",
        "3: .card--wide:hover belongs inside .card as &.card--wide:hover",
    ]);
});

Deno.test("selector lists split only on commas outside parentheses", () => {
    assertEquals(splitList(".a:is(.b, .c), .d"), [".a:is(.b, .c)", ".d"]);
});

Deno.test("only <style> content and no comments are read from a component", () => {
    const css = stylesOf(
        "x.astro",
        '---\nconst a = "{";\n---\n<style>\n/* .x { */\n.x {}\n</style>',
    );

    assertEquals(css.trim(), ".x {}");
    assertEquals(css.split("\n").length, 7);
});

Deno.test("a nested selector that ends in & styles its parent, so it may nest", () => {
    const css = ".x__bar {\n    .x__item:hover > & { color: red; }\n}";

    assertEquals(problems(css), []);
});

Deno.test("a part nested in another part keeps its context, so it may nest", () => {
    const css = ".x__grip {\n    .x__flag { inset: 0; }\n}";

    assertEquals(problems(css), []);
});
