/// <reference types="deno" />
/** What the reel and mixtape downloaders share. */

/** Takes `--name <value>` out of `args` and returns the value. */
export const takeOption = (
    args: string[],
    name: string,
): string | undefined => {
    const index = args.indexOf(`--${name}`);
    return index === -1 ? undefined : args.splice(index, 2)[1];
};

/** Like `takeOption`, for a number. Exits if it isn't one. */
export const takeNumber = (args: string[], name: string, fallback: number) => {
    const value = Number(takeOption(args, name) ?? fallback);
    if (!Number.isFinite(value) || value < 0) {
        console.error(`--${name} takes a number.`);
        Deno.exit(2);
    }
    return value;
};

/** URLs, with list files read in their place: one URL per line, `#` skips. */
export const readUrls = (sources: string[]) =>
    sources.flatMap((source) =>
        /^https?:\/\//.test(source)
            ? [source]
            : Deno.readTextFileSync(source)
                  .split("\n")
                  .map((line) => line.trim())
                  .filter((line) => line && !line.startsWith("#")),
    );

/** Runs a command and returns whether it worked. */
export const run = async (command: string, commandArgs: string[]) =>
    (
        await new Deno.Command(command, {
            args: commandArgs,
            stdout: "null",
            stderr: "inherit",
        }).output()
    ).success;

/** Runs a command and returns its output, or undefined if it failed. */
export const capture = async (command: string, commandArgs: string[]) => {
    const result = await new Deno.Command(command, {
        args: commandArgs,
        stdout: "piped",
        stderr: "inherit",
    }).output();
    return result.success ? new TextDecoder().decode(result.stdout) : undefined;
};

export const ytdlp = (ytdlpArgs: string[]) => [
    "--quiet",
    "--no-warnings",
    ...ytdlpArgs,
];

export const exists = (path: string) => {
    try {
        Deno.statSync(path);
        return true;
    } catch {
        return false;
    }
};

/**
 * Runs `task` again up to `retries` times, pausing twice as long each time:
 * sites fail now and then.
 */
export const attempt = async <T>(
    retries: number,
    task: () => Promise<T | undefined | false>,
) => {
    for (let tries = 0; ; tries++) {
        const result = await task();
        if (result || tries >= retries) return result;
        console.warn(`  Trying again (${tries + 1} of ${retries})`);
        await new Promise((done) => setTimeout(done, 2000 * 2 ** tries));
    }
};
