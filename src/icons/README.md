# Local icons

SVGs here are available to `<Icon>` as `name="<file name>"`, for logos the
iconify sets lack or get wrong. Draw one-colour logos in black so astro-icon
turns them into `currentColor`; other colours are kept.

| Name     | What                          | Source                     |
| -------- | ----------------------------- | -------------------------- |
| `nixos`  | NixOS snowflake, in colour    | NixOS artwork, CC BY 4.0   |
| `matrix` | Matrix [m] mark, text colour  | Simple Icons 13.21.0, CC0  |
| `signal` | Signal mark, text colour      | Simple Icons 13.21.0, CC0  |
| `jquery` | jQuery mark, in jQuery blue   | Simple Icons 13.21.0, CC0  |

Keep this directory even when it's empty. Without it, Vite's watcher can
skip all of `src/` and the dev server stops picking up changes.
