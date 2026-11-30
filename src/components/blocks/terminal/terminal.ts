import { playVideo } from "@cpluspatch/ui/desktop/terminal/programs/video.ts";
import {
    CLEAR,
    type TerminalResult,
} from "@cpluspatch/ui/desktop/terminal/terminal.behaviour.ts";
import {
    currentTheme,
    setTheme,
} from "@cpluspatch/ui/sections/display/display-menu.behaviour.ts";
import { THEMES } from "@cpluspatch/ui/styles/themes/index.ts";
import badApple from "../../../data/bad-apple/video.webm?url";
import { lego, shake, uwuify } from "../../../lib/page-effects.ts";

export interface Entry {
    command: string;
    output: string;
}

export const promptFor = (cwd: string): string =>
    `guest@cpluspatch.com:${cwd}$ `;

export const neofetch =
    (): string => `                            jessew@website
    _____  __      __       --------------
   /\\___ \\/\\ \\  __/\\ \\      OS: JesseOS 2026.10
   \\/__/\\ \\ \\ \\/\\ \\ \\ \\     Host: cpluspatch.com
      _\\ \\ \\ \\ \\ \\ \\ \\ \\    Kernel: Linux
     /\\ \\_\\ \\ \\ \\_/ \\_\\ \\   Uptime: Who knows!
     \\ \\____/\\ \`\\___x___/   Packages: 6767 (jacman)
      \\/___/  '\\/__//__/    Shell: jash 0.22.1
                            Display (BROWSER): [Built-in]
`;

export const whoami = (): string => "jessew";

/** Undoes the page's uwuification, while it's on. */
let unUwu: (() => void) | undefined;

/** Uwuifies the whole page, or puts it back if it already is. */
export const uwu = (): string => {
    if (unUwu) {
        unUwu();
        unUwu = undefined;
        return "Back to normal.";
    }
    unUwu = uwuify();
    return "Evewything is uwu now (ᵘʷᵘ)";
};

export type Result = TerminalResult;

/** Lists the themes, or switches to one, as the Display menu would. */
export const theme = ([name]: string[]): string => {
    if (!name) {
        const current = currentTheme();
        return `Usage: theme <name>\n\n${THEMES.map(
            ({ value, label }) =>
                `${value === current ? "*" : " "} ${value.padEnd(13)}${label}\n`,
        ).join("")}`;
    }
    const picked = setTheme(name);
    return picked
        ? `Switched to ${picked.label}.`
        : `theme: ${name}: no such theme`;
};

/**
 * The film for the `movie` command: the one `deno run movie` made, which is
 * gitignored, or else one hosted elsewhere at PUBLIC_MOVIE_URL, as CI sets.
 * Without either, the build has no `movie` command.
 */
const movie: string | undefined =
    Object.values(
        import.meta.glob<string>("../../../data/movie/video.webm", {
            query: "?url",
            import: "default",
            eager: true,
        }),
    )[0] || import.meta.env.PUBLIC_MOVIE_URL;

/** Every command, in the order `help` lists them. */
const commands: {
    names: string[];
    description: string;
    run: (args: string[]) => Result;
}[] = [
    {
        names: ["fastfetch", "neofetch"],
        description: "Display system information",
        run: neofetch,
    },
    { names: ["whoami"], description: "Display the current user", run: whoami },
    {
        names: ["help"],
        description: "Display this help message",
        run: () => help(),
    },
    { names: ["clear"], description: "Clear the terminal", run: () => CLEAR },
    {
        names: ["theme"],
        description: "List the themes, or switch to one",
        run: theme,
    },
    { names: ["uwu"], description: "Uwuify the page, or undo it", run: uwu },
    {
        names: ["shake"],
        description: "Shake the page",
        run: () => {
            void shake();
            return "*rumble*";
        },
    },
    {
        names: ["lego"],
        description: "Take the page apart, brick by brick",
        run: () => {
            void lego();
            return "*clatter*";
        },
    },
    {
        names: ["badapple"],
        description: "Play Bad Apple!!, with sound (Ctrl+C to stop)",
        run: () => playVideo(badApple, "Bad Apple!!"),
    },
    ...(movie
        ? [
              {
                  names: ["movie"],
                  description: "Play a movie, in color (Ctrl+C to stop)",
                  run: () => playVideo(movie, "the movie"),
              },
          ]
        : []),
];

export const help = (): string =>
    `Available commands:\n${commands
        .map(
            ({ names, description }) =>
                `  ${names.join(", ").padEnd(21)}- ${description}\n`,
        )
        .join("")}`;

export const run = (line: string): Result => {
    const [command = "", ...args] = line.split(/\s+/);
    return (
        commands.find(({ names }) => names.includes(command))?.run(args) ??
        `bash: ${command}: command not found`
    );
};
