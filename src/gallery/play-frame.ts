/**
 * Changes a play page's props without reloading its frame. See playground.svelte.
 */

export type PlayMessage = { type: "gallery-play"; query: string };

const READY = "gallery-play-ready";

export const playMessage = (query: string): PlayMessage => ({
    type: "gallery-play",
    query,
});

export const isPlayMessage = (data: unknown): data is PlayMessage =>
    typeof data === "object" &&
    data !== null &&
    (data as PlayMessage).type === "gallery-play" &&
    typeof (data as PlayMessage).query === "string";

export const isReadyMessage = (data: unknown): boolean =>
    typeof data === "object" &&
    data !== null &&
    (data as { type?: unknown }).type === READY;

/** The ready message a play page posts to the page around it. */
export const readyMessage = () => ({ type: READY });

export const splitUrl = (url: string): { path: string; query: string } => {
    const at = url.indexOf("?");

    return at < 0
        ? { path: url, query: "" }
        : { path: url.slice(0, at), query: url.slice(at + 1) };
};

/** A frame's page URL. The query's keys win over the params'. */
export const frameUrl = (
    path: string,
    params: Record<string, string>,
    query: string,
): string => {
    const all = new URLSearchParams(params);
    for (const [key, value] of new URLSearchParams(query)) all.set(key, value);

    return all.size > 0 ? `${path}?${all}` : path;
};

/** Sends a frame's play page a query. A page that isn't one ignores it. */
export const sendQuery = (frame: HTMLIFrameElement, query: string): void =>
    frame.contentWindow?.postMessage(playMessage(query), location.origin);

/**
 * Sends a frame the query `current()` gives whenever its page loads or says
 * it's ready, since an earlier message is lost. Returns what stops it.
 */
export const followQuery = (
    frame: HTMLIFrameElement,
    current: () => string,
): (() => void) => {
    const send = () => sendQuery(frame, current());
    const onMessage = (event: MessageEvent) => {
        if (
            event.origin === location.origin &&
            event.source === frame.contentWindow &&
            isReadyMessage(event.data)
        ) {
            send();
        }
    };

    window.addEventListener("message", onMessage);
    frame.addEventListener("load", send);

    return () => {
        window.removeEventListener("message", onMessage);
        frame.removeEventListener("load", send);
    };
};
