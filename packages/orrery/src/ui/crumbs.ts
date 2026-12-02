import type { Body } from "@cpluspatch/sim";

export const focusPath = (bodies: readonly Body[], id: string): Body[] => {
    const byId = new Map(bodies.map((body) => [body.id, body]));
    const path: Body[] = [];

    for (
        let body = byId.get(id);
        body && !path.includes(body);
        body = body.orbit ? byId.get(body.orbit.parent) : undefined
    ) {
        path.unshift(body);
    }

    return path;
};
