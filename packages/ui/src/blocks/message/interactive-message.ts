export interface DialogueNode {
    /** One or more messages, sent one after another. */
    messages: string[];
    /** The reader's replies. With none, the conversation ends here. */
    options?: DialogueOption[];
    /** An action to run once sent (see defineDialogueActions). */
    action?: string;
}

export interface DialogueOption {
    label: string;
    /** What the reader sends, when it says more than the label. */
    reply?: string;
    /** The other side's answer. Without one, the conversation ends. */
    next?: DialogueNode;
    /** An action to run once sent (see defineDialogueActions). */
    action?: string;
}

/**
 * Browser code a tree runs by name, since JSON can't carry functions. It may
 * return a function that undoes it when the reader starts over.
 */
export type DialogueAction = (context: { root: HTMLElement }) => unknown;
