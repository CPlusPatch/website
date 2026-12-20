# Development workflow

Most work happens in the gallery. Run `deno run dev` and open http://localhost:4321/gallery/ to see every state of a component at once.

## Making a change

Before calling a change done, look at it in the bench's Look tab (themes, styles, light and dark, spacing, radius, font size) and its Compare panes (light and dark, every theme), with the keyboard, with reduced motion, and with JavaScript off if it has a script. A new state gets a new story: see [Adding a component](components.md).

## Checks

| Command                 | What it runs                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `deno run check`        | Biome, the CSS nesting check, `astro check`, `svelte-check`, the theme contrast check, unit tests, the Svelte parity tests and the browser tests. Same as CI. |
| `deno run lint:fix`     | Fixes most format and lint problems                                                                                                                           |
| `deno run test`         | Unit tests: `*.test.ts` files next to the code in `packages/`, `src/` and `scripts/`                                                                          |
| `deno run test:browser` | Component tests in Chromium: `*.browser.test.ts` files next to the code, run by Vitest                                                                        |
| `deno run test:parity`  | Checks that each Svelte port renders the same HTML as its Astro component, in every story, in Node. The browser project also checks layout                    |
| `deno run test:gallery` | Builds the site and runs the browser tests in `tests/gallery/`                                                                                                |
| `deno run gallery:diff` | Shows what a change does to every story                                                                                                                       |

## Gallery tests

The browser tests run with Playwright against `astro preview` on port 4322. Install the browser once with `npx playwright install chromium`. Every story is checked:

| Spec              | Checks                                                                        |
| ----------------- | ----------------------------------------------------------------------------- |
| `no-js.spec.ts`   | Renders, hides script-only controls and opens `<details>` with JS off         |
| `a11y.spec.ts`    | axe in light and dark, and in two other themes                                |
| `console.spec.ts` | No errors logged and no failed requests                                       |
| `layout.spec.ts`  | No sideways scroll at the tablet, phone and tiny widths                       |
| `motion.spec.ts`  | Holds still with reduced motion, settles after its entrance unless `animated` |
| `focus.spec.ts`   | Focus is visible on everything Tab reaches                                    |

`behaviours.spec.ts` drives a few components the way a reader would, like the dropdown, the carousel and the terminal.

Locally only Chromium runs. CI also runs Firefox and WebKit for the no-JS, a11y, console and overlays checks. It splits the gallery over four shards, runs the orrery tests on a runner of their own and, when one fails, merges their reports into one HTML report, the `playwright-report` artifact.

After a build, `npx playwright test` reruns without rebuilding. Pass a spec (`npx playwright test a11y`) or a group (`-g "carousel "`). The sweeps load one page per group, so their tests are named by group, and a failure names the story.

Some axe rules are off in `a11y.spec.ts`, each with a comment. Only turn one off when the gallery breaks it, not the component.

## Browser tests

A `<name>.browser.test.ts` file next to a component tests it in a real Chromium with Vitest. `deno run test` skips these files. `vitest.config.ts` loads the toolkit CSS from `tests/browser/setup.ts`, and `deno run test:browser` runs them. Chromium comes from Playwright, as above. With `CI` set, as in CI, they run in Firefox and WebKit too; install those with `npx playwright install firefox webkit` to run `CI=1 deno run test:browser` locally.

`tests/parity/layout.browser.test.ts` renders each story's Astro HTML and Svelte HTML in a 40rem box and compares every element and text box, within 0.5 px. It catches whitespace between inline elements, which the HTML parity test ignores. A case that legitimately differs goes in its `SKIP` map with the reason.

Render a Svelte port with `render` from `vitest-browser-svelte`. Render an Astro component with `renderAstro` from `tests/browser/render.ts`:

```ts
const { container, cleanup } = await renderAstro(
    "packages/ui/src/ui/toggle/toggle.astro",
    { props: { label: "Notifications" } },
);
```

The path is from the repo root and slots are HTML strings. Node renders the HTML, because `.astro` files don't compile in the browser. The component's `<script>` doesn't run, so call its behaviour yourself, like `initPauseButtons(container)`, and undo it after the test. Call `cleanup` in `afterEach`. Find elements with `page.getByRole` and click with `userEvent` or a locator.

## Gallery diff

```sh
deno run gallery:diff              # the working tree against HEAD
deno run gallery:diff --ref main   # against another ref
```

It builds the gallery at the ref (in a worktree under `.gallery-diff/`) and from the working tree, then compares each story's HTML and each group's page as pictures, in light and dark, at desktop and phone widths. Stories tagged `live` are skipped. The report is at `.gallery-diff/index.html`.

There's no baseline to update: each run compares two fresh builds. It exits 0 whatever changed, unless you pass `--strict`. CI runs it on pull requests that touch the components or the gallery, and keeps the report as the `gallery-diff` artifact.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/) with a scope when there's one, and a capitalised imperative subject:

```text
feat(gallery): Replace matrix groups with story controls
fix(ui): Keep sidebar link hover off touch screens
```

## Deploying

Pushing to `main` runs CI, and if it passes, the site deploys to GitHub Pages. Pull requests only run the checks.

## Downloaded media

The Shorts videos, the Radio music and the terminal's movie aren't in git. CI downloads them from URLs in these repository variables (Settings → Secrets and variables → Actions → Variables):

| Variable         | Contents                                     |
| ---------------- | -------------------------------------------- |
| `SHORTS_ZIP_URL` | Zip of `src/data/shorts/`, files at its root |
| `RADIO_ZIP_URL`  | Zip of `src/data/radio/`, files at its root  |
| `MOVIE_URL`      | The movie file                               |

To zip a folder and upload it to Cloudflare R2 (after `wrangler login`):

```sh
(cd src/data/shorts && zip -qr - .) | wrangler r2 object put my-bucket/shorts.zip --pipe --content-type application/zip --remote
(cd src/data/radio && zip -qr - .) | wrangler r2 object put my-bucket/radio.zip --pipe --content-type application/zip --remote
```
