/**
 * Fragment patches for one `MeshStandardMaterial`.
 *
 * @module
 */

import type {
    IUniform,
    MeshStandardMaterial,
    PerspectiveCamera,
    SphereGeometry,
} from "three";
import type { Maps } from "../maps.ts";

export type Patch = {
    /** Tells programs apart in three's cache, so it must be unique. */
    name: string;
    uniforms: Record<string, IUniform>;
    /** Uniforms. They can't use what the lighting chunks declare. */
    declarations: string;
    /** Runs before the colour is written; `outgoingLight` is set by then. */
    code: string;
};

export type Extra = {
    patches: Patch[];
    load: (maps: Maps) => void;
    update: (camera: PerspectiveCamera, geometry: SphereGeometry) => void;
    dispose: () => void;
};

export const applyPatches = (
    material: MeshStandardMaterial,
    patches: Patch[],
): void => {
    if (!patches.length) return;

    const code = patches.map(({ code }) => `{\n${code}\n}`).join("\n");
    const declarations = patches.map(({ declarations }) => declarations);
    const key = patches.map(({ name }) => name).join(",");

    material.onBeforeCompile = (shader) => {
        for (const { uniforms } of patches)
            Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader =
            `${declarations.join("\n")}\n${shader.fragmentShader}`.replace(
                "#include <opaque_fragment>",
                () => `${code}\n#include <opaque_fragment>`,
            );
    };
    // The same source on every material would share one cached program.
    material.customProgramCacheKey = () => key;
};
