/**
 * <Code>: copies the block's text on press. Root: `.code` (the <figure>).
 * Needs a `.code__copy` button, which script reveals, and `pre code`. An
 * optional `.code__status` live region says "Copied". `data-copied` is set on
 * the button for two seconds.
 */
import { behaviour } from "../../lib/behaviour.ts";

const code = behaviour(".code", (root, signal) => {
    const button = root.querySelector<HTMLButtonElement>(".code__copy");
    const source = root.querySelector("pre code");
    const status = root.querySelector(".code__status");
    if (!button || !source || !navigator.clipboard) return;
    button.hidden = false;

    let timer = 0;
    button.addEventListener(
        "click",
        async () => {
            await navigator.clipboard.writeText(source.textContent ?? "");
            button.dataset.copied = "";
            if (status) status.textContent = "Copied";
            clearTimeout(timer);
            timer = window.setTimeout(() => {
                delete button.dataset.copied;
                if (status) status.textContent = "";
            }, 2000);
        },
        { signal },
    );

    return () => {
        clearTimeout(timer);
        delete button.dataset.copied;
        if (status) status.textContent = "";
        button.hidden = true;
    };
});

export const initCode = code.init;
export const initCodes = code.initAll;
