/**
 * @module
 * The sky, the maps and the satellites, fetched and decoded once per page.
 */

import {
    type Catalogue,
    type CloudHost,
    prepareSwarm,
    type Swarm,
} from "@cpluspatch/sim";
import { loadMapImage } from "./maps.ts";
import { fetchSky, type SkyData } from "./sky.ts";

/** Decoded assets shared by every view on a page. */
export type Assets = {
    /** Stars and the Milky Way. Only the first caller gets `onProgress`. */
    sky: (onProgress?: (fraction: number) => void) => Promise<SkyData>;
    /** The image of map `id`, or null when there's no such map. */
    map: (id: string) => Promise<HTMLImageElement> | null;
    /** The satellite swarm around `host`. The catalogue loads once. */
    swarm: (host: SwarmHost) => Promise<Swarm>;
    dispose: () => void;
};

/** The body a swarm orbits. Its shape sets the orbit classes and precession. */
export type SwarmHost = CloudHost;

/** Fetchers for each asset but the satellites, replaceable in tests. */
export type Loaders = {
    sky: typeof fetchSky;
    map: typeof loadMapImage;
    prepare: (catalogue: Catalogue, host: SwarmHost) => Swarm;
};

const defaultLoaders: Loaders = {
    sky: fetchSky,
    map: loadMapImage,
    prepare: prepareSwarm,
};

/** The promise cached under `key`. A rejection uncaches it, so it retries. */
const once = <K, V>(
    cache: Map<K, Promise<V>>,
    key: K,
    make: () => Promise<V>,
): Promise<V> => {
    const cached = cache.get(key);
    if (cached) return cached;

    const promise = make();
    cache.set(key, promise);
    promise.catch(() => {
        if (cache.get(key) === promise) cache.delete(key);
    });

    return promise;
};

/** Assets that load on first use. The caller supplies `loadSatellites`. */
export const createAssets = (
    loadSatellites: (signal: AbortSignal) => Promise<Catalogue>,
    loaders: Loaders = defaultLoaders,
): Assets => {
    const loading = new AbortController();
    const sky = new Map<"sky", Promise<SkyData>>();
    const maps = new Map<string, Promise<HTMLImageElement>>();
    const catalogue = new Map<"catalogue", Promise<Catalogue>>();
    const swarms = new Map<string, Promise<Swarm>>();

    return {
        sky: (onProgress) =>
            once(sky, "sky", () => loaders.sky(loading.signal, onProgress)),
        map: (id) => {
            const cached = maps.get(id);
            if (cached) return cached;

            const promise = loaders.map(id, loading.signal);
            if (promise === null) return null;

            return once(maps, id, () => promise);
        },
        swarm: (host) =>
            once(
                swarms,
                JSON.stringify([
                    host.mu,
                    host.radius,
                    host.rotation,
                    host.gravity,
                ]),
                async () =>
                    loaders.prepare(
                        await once(catalogue, "catalogue", () =>
                            loadSatellites(loading.signal),
                        ),
                        host,
                    ),
            ),
        dispose: () => loading.abort(),
    };
};
