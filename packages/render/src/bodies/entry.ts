import type { Body } from "@cpluspatch/sim";
import {
    type CanvasTexture,
    type Color,
    Group,
    Mesh,
    type MeshBasicMaterial,
    MeshStandardMaterial,
    type SphereGeometry,
    Sprite,
    SpriteMaterial,
} from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { appearanceOf } from "../appearance.ts";
import type { Placement } from "../geometry/labels.ts";
import { createExtras, mapKeys } from "../layers/index.ts";
import { createMesh } from "../meshes/index.ts";
import { createCorona } from "./corona.ts";
import { CENTERS } from "./labels.ts";
import { type Shape, shapeOf } from "./markers.ts";
import type { Extra } from "./patches.ts";
import { createStarMaterial } from "./star.ts";

/** One body in the scene: its group, its parts and its label. */
export type Entry = {
    body: Body;
    group: Group;
    sphere: Mesh<SphereGeometry, MeshBasicMaterial | MeshStandardMaterial>;
    model: Group | null;
    marker: Sprite;
    corona: Sprite | null;
    label: CSS2DObject;
    name: HTMLElement;
    count: HTMLElement;
    /** The label style key. Empty at first. */
    style: string;
    text: { width: number; height: number };
    offset: number;
    side: Placement;
    /** The sphere's maps and other layers, beyond its colour. */
    extras: Extra;
    /** Keys of the maps `extras` loads, kept since an edit replaces `body`. */
    mapKeys: string[];
    mapped: boolean;
};

/** Builds a body's group and parts, not yet added to the scene. */
export const createEntry = (
    body: Body,
    color: (body: Body) => Color,
    geometry: SphereGeometry,
    textures: Record<Shape, CanvasTexture>,
    coronaTexture: CanvasTexture,
): Entry => {
    const group = new Group();
    const appearance = appearanceOf(body);

    const sphere = new Mesh(
        geometry,
        appearance.glow
            ? createStarMaterial(color(body))
            : new MeshStandardMaterial({
                  color: color(body),
                  roughness: 1,
                  // Turned on with the map, so a flat colour stays the theme's.
                  toneMapped: false,
              }),
    );
    sphere.scale.setScalar(body.mass.radius / 1000);

    const marker = new Sprite(
        new SpriteMaterial({
            sizeAttenuation: false,
            map: textures[shapeOf(body)],
            color: color(body),
            // Markers draw in `renderOrder`, so they mustn't hide each other.
            depthWrite: false,
            toneMapped: false,
        }),
    );
    const corona = appearance.glow
        ? createCorona(coronaTexture, color(body))
        : null;

    const text = document.createElement("div");
    text.className = "orrery__label";
    const name = document.createElement("span");
    name.className = "orrery__label-name";
    name.textContent = body.name;
    const count = document.createElement("span");
    count.className = "orrery__label-count";
    text.append(name, count);
    const label = new CSS2DObject(text);
    label.center.set(...CENTERS.right);

    // The sphere stays for occlusion, picking and framing.
    const model = appearance.mesh ? createMesh(body, appearance.mesh) : null;
    if (model) {
        sphere.material.visible = false;
        group.add(model);
    }

    group.add(sphere, marker, label);
    if (corona) group.add(corona);
    const extras = createExtras(body, appearance, group, sphere);

    return {
        body,
        group,
        sphere,
        model,
        marker,
        corona,
        label,
        name,
        count,
        style: "",
        text: { width: 0, height: 0 },
        // Unset, so the first update writes it.
        offset: -1,
        side: "right",
        extras,
        mapKeys: mapKeys(appearance),
        mapped: false,
    };
};
