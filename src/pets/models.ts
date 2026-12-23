import { Object3D } from "three";
import { assets } from "clay";
import { LINEUP } from "../model/lineup";

const rows = [
    assets.gltf("assets/models/row1.glb"),
    assets.gltf("assets/models/row2.glb"),
    assets.gltf("assets/models/row3.glb"),
    assets.gltf("assets/models/row4.glb"),
    assets.gltf("assets/models/row5.glb"),
];

/** The baked model of a pet, taken out of its row. */
export function petModel(name: string): Object3D {
    const row = LINEUP.findIndex((names: string[]): boolean => names.includes(name));
    const model = row < 0 ? undefined : rows[row].scene.getObjectByName(name);
    if (model === undefined) throw new Error(`no baked model for ${name}`);
    return model;
}
