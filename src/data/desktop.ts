/** The desktop page's content. The rest is shared with data/home.ts. */

/**
 * A project's viewer window id, from its title: "Versia Protocol" is
 * `p-versia-protocol`.
 */
export const projectId = (title: string): string =>
    `p-${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`;

/**
 * The top-level apps, in order. The windows in src/pages/desktop.astro
 * repeat their title and icon; tests/gallery/desktop.spec.ts checks them.
 */
export const apps = [
    { id: "w-readme", title: "README", icon: "lucide:file-text" },
    { id: "w-terminal", title: "Terminal", icon: "lucide:terminal" },
    { id: "w-projects", title: "Projects", icon: "lucide:folder" },
    { id: "w-monitor", title: "Monitor", icon: "lucide:activity" },
    { id: "w-letters", title: "Letters", icon: "lucide:mail" },
    { id: "w-radio", title: "Radio", icon: "lucide:music" },
    { id: "w-chat", title: "Chat", icon: "lucide:message-circle" },
    { id: "w-toys", title: "Toys", icon: "lucide:joystick" },
] as const;
