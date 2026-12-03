# Adding a component

## Where it goes

| Folder                      | What goes there                                          |
| --------------------------- | -------------------------------------------------------- |
| `packages/ui/src/ui/`       | Small standalone components                              |
| `packages/ui/src/blocks/`   | Bigger components built from those                       |
| `packages/ui/src/sections/` | Page-level parts, like the navbar                        |
| `packages/ui/src/desktop/`  | The desktop: windows, taskbar, launcher, terminal        |
| `src/components/`           | Anything tied to this site: its content, data or media   |
| `src/components/page/`      | Sections of one page. Their content lives in `src/data/` |

Each component has one folder named after it, holding all its files. Library components are imported as `@cpluspatch/ui/<tier>/<name>/<name>.astro`, and must not import from the site's `src/`. They get what the site supplies through props and slots.

A folder can also hold a group of components that belong together:

```text
blocks/message/
├── message.astro                      the main component
├── message.css
├── message-bubble.astro               parts it's built from
├── message-bubble.css
├── message-group.astro
├── message-typing.astro
├── interactive-message.astro          a bigger component built on it
├── interactive-message.ts
└── interactive-message.behaviour.ts
```

## Files

Copy a similar component and start from there. Each part has its own file:

| File                                                | Contents                                                                                                 |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `packages/ui/src/<tier>/<name>/<name>.css`          | Plain CSS in `@layer ui.components`, with BEM classes laid out as in [CSS](#css)                         |
| `packages/ui/src/<tier>/<name>/<name>.ts`           | Everything pure: class lists (`buttonClasses`), ids, types, constants, state maths like `nextTabIndex`   |
| `packages/ui/src/<tier>/<name>/<name>.behaviour.ts` | Only binds the DOM, written with `behaviour(selector, setup)`. It imports what it needs from `<name>.ts` |
| `packages/ui/src/<tier>/<name>/<name>.astro`        | Thin markup over the above                                                                               |
| `packages/ui/src/<tier>/<name>/<name>.svelte`       | The Svelte port, if there is one                                                                         |

`packages/ui/src/lib/` only holds helpers shared across components.

Add the CSS to `packages/ui/src/components.css`, after any component it styles the parts of. The site imports that stylesheet once (`src/styles/index.css`), so components don't import it.

A behaviour binds one root element, is safe to call twice, registers its listeners on the `signal` it's given and returns a cleanup. Its JSDoc names the root selector and the `data-*` hooks the markup renders. Add it to `initAll()` in `behaviours.ts`. Anything the site supplies, like the terminal's commands, is an option and never an import.

A Svelte port of a component with a behaviour renders the same markup and calls the behaviour's `init` in an `$effect` (see `dropdown.svelte`). It doesn't re-implement the behaviour.

Rules every component follows:

- Use the variables from `packages/ui/src/styles/` for sizes, fonts and colors, so it works in every theme.
- For an accent color, take a `tone` prop, add the `tone-*` class and use `var(--tone)`.
- It works without JavaScript. A control that needs JS stays hidden until the script runs.
- Animations stop under `prefers-reduced-motion: reduce`.

## CSS

The block (`.card`) and each part (`.card__title`) are top-level rules, so a part's selector stays one class and is easy to override. States, modifiers (`&.card--wide`), pseudo-elements, classless tags and `@media` or `@container` nest inside them. `deno run css:check` enforces this for every `.css`, `.astro` and `.svelte` file, and `check` runs it.

```css
.card {
    padding: var(--space-md);

    &.card--wide {
        grid-column: 1 / -1;
    }

    &[aria-busy="true"] .card__title {
        color: transparent;
    }
}

.card__title {
    font: var(--type-label);

    @media (max-width: 30rem) {
        font-size: var(--font-size-sm);
    }
}
```

Biome's `noDescendingSpecificity` is off, since it flags a part's rule that follows its block's state rules, as `.card__title` does above.

## Layout

A component never sizes or places itself. It fills the box it's given, and the parent places it with a layout class. The classes are in `packages/ui/src/styles/layout.css`, in `@layer ui.layout`. They're plain CSS, so any framework can use them. See [Every Layout](https://every-layout.dev) for the ideas behind them.

Each class reads its own properties, set in a `style` attribute or a rule. They don't inherit, so a layout inside another one keeps its own defaults.

| Class          | What it does                                                                                                                                                                                     | Properties (default)                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `.stack`       | Children in a column                                                                                                                                                                             | `--stack-gap` (`--space-md`)                                              |
| `.cluster`     | Children in a row that wraps, centered on the cross axis                                                                                                                                         | `--cluster-gap` (`--space-sm`), `--cluster-justify` (`flex-start`)        |
| `.bar`         | One row that never wraps. Children keep their size, and `.bar__fill` takes the rest. Add `.bar__fill--truncate` to the `.bar__fill` element to cut its text with an ellipsis instead of wrapping | `--bar-gap` (`--space-sm`)                                                |
| `.grid`        | As many equal columns as fit                                                                                                                                                                     | `--grid-gap` (`--space-md`), `--grid-min` (`16rem`, the narrowest column) |
| `.reel`        | One row that scrolls sideways and snaps to each child, with the same fade as `.scroll-fade`                                                                                                      | `--reel-gap` (`--space-sm`), `--scroll-fade`                              |
| `.scroll-fade` | Scrolls sideways and fades the edge that hides content. Add `.scroll-fade--block` to scroll up and down, and `.scroll-fade--end` to fade the end edge only. The modifiers need the base class    | `--scroll-fade` (`--space-md`, `0` turns it off)                          |

A reel or a `.scroll-fade` element needs a focusable child, or `tabindex="0"` and an accessible name on itself, so keyboard users can scroll it.

## Icons, images and code

Only the `.astro` files import `astro` or `astro-icon`. These three have plain contracts so other frameworks can fill them:

| Need             | How                                                                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Icon             | `<Icon>` from `ui/icon/icon.astro`. `lucide:` names come from `ICONS` in `packages/ui/src/icons.ts`, other names fall through to `astro-icon`. A test fails on a `lucide:` name that isn't in `ICONS`. |
| Image            | Props take `ImageMetadata` or an `ImageSource` (a URL or `{ src, width, height, srcset? }`). `ui/image/image.astro` picks between them; `lib/image.ts` has the same logic for other frameworks.        |
| Highlighted code | `blocks/code/code.astro` renders the HTML in its slot. With an empty slot it uses Astro's `<Code>` (Shiki), themed from `blocks/code/code-theme.ts`.                                                   |

## Slots

List each named slot in the component's doc comment. Check whether one is empty with `Astro.slots.render("name")` and `.trim()`: `Astro.slots.has` is true even for an empty slot.

## Gallery stories

Every component needs a story file, `<name>.stories.ts`, that exports its `groups`. It sits beside the component, in `packages/ui` or `src/`. Story files aren't shipped in the package. Add each group id to `ORDER` in `src/gallery/components.ts`, which sets the gallery order. The build fails on an id that is missing from `ORDER`, listed twice or without a group.

A story file in `packages/ui` imports site files through the `@site/*` alias for `src/*`. One in `src/` uses relative paths.

```ts
import Badge from "@cpluspatch/ui/ui/badge/badge.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

export const groups: StoryGroup[] = [
    {
        id: "badge",
        title: "Badges",
        category: "primitives",
        stories: [
            story("default", Badge, {}, { slot: "New" }),
            story("outline", Badge, { variant: "outline" }, { slot: "New" }),
        ],
    },
];
```

Add a story for each state worth looking at, not each combination of props. The build fails on a story name that isn't lowercase words joined by hyphens, or isn't unique in its group.

- A story's title is the name as a sentence (`disabled-member` is "Disabled member"). The bench's story list and the story pages show it. Set `title` in the fourth argument when that doesn't say what the story shows, like `{ title: "Large with icon" }`.
- Put the group's own component in its first story: the gallery reads the group's source file from it.
- To let the bench change a story's props live, add `controls` and `svelte: <Port>`, the Svelte port itself, imported from its `.svelte` file. The port must be in `PORTS` (`src/gallery/ports.ts`). Each key of `controls` has a kind:
    - a list of strings to choose from: `variant: VARIANTS`
    - a list with a widget that draws it, `{ values: TONES, widget: "swatches" }`. `swatches` draws a colour swatch per tone, so every value must be a tone. `preview` draws a tile per value, with the story's component in that value. `sizes` draws a tile per value with a box that shrinks down the list, so list the biggest first.
    - `"boolean"`, for a boolean prop that the story sets
    - `"text"`, for a string prop that the story sets
    - `slot: "text"` and `icon: "icon"` for the story's label and icon. Icons are the ones in `packages/ui/src/icons.ts`.

    The story's own props, `slot` and `icon` are the defaults. The bench renders the story at `/gallery/play/<group-id>/<story>/` and puts the values in its query, like `?variant=ghost&tone=destructive`. The story's page under `/gallery/story/` shows the defaults only.
- Tag a story that keeps moving on its own (autoplay, a count-up) as `animated`, and one that fetches data as `live`. The tests let only `animated` stories keep moving, and never compare `live` ones as pictures.
- Each group gets a page at `/gallery/<group-id>/`. To put several groups on one page, list them together in `src/gallery/components.ts`.

Each story also has a bare page at `/gallery/story/<group-id>/<story>/`, and each group at `/gallery/story/<group-id>/`. Tests load these. They take `?theme=`, `?style=`, `?scheme=light|dark`, `?spacing=`, `?radius=`, `?font-size=` and `?width=` (`tablet`, `phone`, `tiny` or rem). Gallery pages ignore the visitor's saved Display choices. `/gallery/manifest.json` lists every story.

To check a change, see [Development workflow](workflow.md).
