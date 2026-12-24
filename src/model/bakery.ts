import { Group, Object3D } from "three";
import { detail, units } from "clay/modeling";
import { LINEUP } from "./lineup";
import { build } from "./species";

/** Builds one row of the lineup. Each row is its own bake so they can run side by side. */
export function bakeRow(row: number): Object3D {
    units("m");
    detail(24);
    const pets = new Group();
    pets.name = `row${row + 1}`;
    for (const name of LINEUP[row]) {
        pets.add(build(name).sculpt.finish());
    }
    return pets;
}
