/** What the other side says, and the reader's ways to answer. */
export interface DialogueNode {
    /** One or more messages, sent one after another. */
    messages: string[];
    /** The reader's replies. With none, the conversation ends here. */
    options?: DialogueOption[];
    /** An action to run once the messages are sent (see defineDialogueActions). */
    action?: string;
}

export interface DialogueOption {
    /** Shown on the option's button. */
    label: string;
    /** What the reader sends, when it says more than the label. */
    reply?: string;
    /** The other side's answer. Without one, the conversation ends on the reply. */
    next?: DialogueNode;
    /** An action to run once the reply is sent (see defineDialogueActions). */
    action?: string;
}

/**
 * Browser code a dialogue tree can run by name, such as an easter egg that
 * reaches the whole page. Trees are written on the server and arrive as
 * JSON, which can't carry functions, so they name an action and a page
 * script defines it.
 *
 * The conversation waits for an async action before going on. An action may
 * return (or resolve to) a function that undoes it, which runs when the
 * reader starts over; anything else it returns is ignored.
 */
export type DialogueAction = (context: {
    /** The <InteractiveMessage> that ran it. */
    root: HTMLElement;
}) => unknown;
