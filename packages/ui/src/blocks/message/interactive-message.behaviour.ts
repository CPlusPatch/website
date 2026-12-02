import { behaviour } from "../../lib/behaviour.ts";
import type {
    DialogueAction,
    DialogueNode,
    DialogueOption,
} from "./interactive-message.ts";

/**
 * <InteractiveMessage>: plays a dialogue tree as a chat.
 *
 * Root: `[data-interactive-message]`. Parts by `data-dialogue-<part>`: `log`,
 * `options` (hidden until script runs), `restart` (hidden while there are
 * options) and `tree` (a JSON <script>). Templates are
 * `template[data-dialogue-template="group|message|typing|reply|option"]`, the
 * last four with a `[data-dialogue-text]` element.
 *
 * The `actions` option replaces the registry for that dialogue.
 */

type Undo = () => void;

const registry = new Map<string, DialogueAction>();

/** Defines actions by name for every dialogue on the page. */
export const defineDialogueActions = (
    defined: Record<string, DialogueAction>,
) => {
    for (const [name, action] of Object.entries(defined)) {
        registry.set(name, action);
    }
};

/** Resolves after `ms`, or at once if the dialogue is torn down meanwhile. */
const sleep = (ms: number, signal: AbortSignal) =>
    new Promise<void>((done) => {
        const timer = setTimeout(done, ms);
        signal.addEventListener(
            "abort",
            () => {
                clearTimeout(timer);
                done();
            },
            { once: true },
        );
    });

const PAUSE = 400;

/** How long a message takes to "type", capped. */
const typingTime = (text: string) => Math.min(1800, 500 + text.length * 20);

export interface InteractiveMessageOptions {
    actions?: Record<string, DialogueAction>;
}

/**
 * Plays a dialogue tree by cloning its templates. Teardown undoes the actions
 * it ran and restores the server's opening.
 */
const interactiveMessage = behaviour<HTMLElement, InteractiveMessageOptions>(
    "[data-interactive-message]",
    (root, signal, { actions } = {}) => {
        const part = (name: string) =>
            root.querySelector<HTMLElement>(`[data-dialogue-${name}]`);
        const log = part("log");
        const options = part("options");
        const restart = part("restart");
        const data = part("tree");
        if (!log || !options || !restart || !data?.textContent) return;
        const actionFor = (name: string) =>
            actions ? actions[name] : registry.get(name);
        const wasRestartHidden = restart.hidden;

        const tree: DialogueNode = JSON.parse(data.textContent);
        const clone = (name: string) => {
            const template = root.querySelector<HTMLTemplateElement>(
                `template[data-dialogue-template="${name}"]`,
            );
            return template?.content.firstElementChild?.cloneNode(
                true,
            ) as HTMLElement;
        };
        /** A template with its text filled in. Text only, never markup. */
        const say = (name: string, text: string) => {
            const element = clone(name);
            const slot = element.querySelector("[data-dialogue-text]");
            if (slot) slot.textContent = text;
            return element;
        };
        // A no-op unless something caps the log's height.
        const follow = () => {
            log.scrollTop = log.scrollHeight;
        };
        const add = (parent: HTMLElement, child: HTMLElement) => {
            child.dataset.new = "";
            parent.append(child);
            follow();
        };

        // The server rendered the opening; a restart rewinds to it.
        const opening = log.childElementCount;

        const undos: Undo[] = [];
        /** Runs a named action. One that fails or is missing is skipped. */
        const run = async (name: string | undefined) => {
            if (!name) return;
            const action = actionFor(name);
            if (!action) {
                console.warn(`No dialogue action named "${name}".`);
                return;
            }
            try {
                const undo = await action({ root });
                if (typeof undo !== "function") return;
                // Torn down while it ran: nothing else will undo it.
                if (signal.aborted) (undo as Undo)();
                else undos.push(undo as Undo);
            } catch (error) {
                console.error(error);
            }
        };

        const pick = async (option: DialogueOption) => {
            // Keep focus in the component while the options are away. The next
            // ones are laid out hidden, so the row holds its height (see CSS).
            const focused = root.contains(document.activeElement);
            options.dataset.waiting = "";
            if (focused) options.focus();
            options.replaceChildren(...buttonsFor(option.next?.options ?? []));

            const mine = clone("group");
            add(log, mine);
            add(mine, say("reply", option.reply ?? option.label));
            await run(option.action);
            if (signal.aborted) return;

            const next = option.next;
            if (next) {
                await sleep(PAUSE, signal);
                if (signal.aborted) return;
                const theirs = clone("group");
                add(log, theirs);
                for (const text of next.messages) {
                    const typing = clone("typing");
                    add(theirs, typing);
                    await sleep(typingTime(text), signal);
                    if (signal.aborted) return;
                    const message = say("message", text);
                    message.dataset.new = "";
                    typing.replaceWith(message);
                    follow();
                }
                await run(next.action);
                if (signal.aborted) return;
            }
            offer(next?.options ?? [], focused);
        };

        // Last first, as each undoes what came before it.
        const rewind = () => {
            for (const undo of undos.splice(0).reverse()) undo();
            while (log.childElementCount > opening)
                log.lastElementChild?.remove();
        };

        restart.addEventListener(
            "click",
            () => {
                rewind();
                offer(tree.options ?? [], true);
            },
            { signal },
        );

        const buttonsFor = (choices: DialogueOption[]) =>
            choices.map((option) => {
                const button = say("option", option.label);
                button.addEventListener("click", () => pick(option), {
                    signal,
                });
                return button;
            });

        const render = (choices: DialogueOption[]) => {
            const buttons = buttonsFor(choices);
            options.replaceChildren(...buttons);
            delete options.dataset.waiting;
            return buttons;
        };

        const offer = (choices: DialogueOption[], focus: boolean) => {
            const buttons = render(choices);
            restart.hidden = buttons.length > 0;
            if (focus) (buttons[0] ?? restart).focus({ preventScroll: true });
            follow();
            options.scrollIntoView({ block: "nearest" });
        };

        // Reserve the scrollbar's room up front if the log will scroll. Only
        // max-block-size counts: a set height reads back in pixels either way.
        root.toggleAttribute(
            "data-capped",
            getComputedStyle(root).maxBlockSize !== "none",
        );

        options.hidden = false;
        render(tree.options ?? []);

        return () => {
            rewind();
            root.removeAttribute("data-capped");
            options.replaceChildren();
            delete options.dataset.waiting;
            options.hidden = true;
            restart.hidden = wasRestartHidden;
        };
    },
);

export const initInteractiveMessage = interactiveMessage.init;
export const initInteractiveMessages = interactiveMessage.initAll;
