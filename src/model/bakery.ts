import { Group, Object3D } from "three";
import { task } from "clay";
import { detail, units } from "clay/modeling";
import { LINEUP } from "./lineup";
import { build } from "./species";

/** Builds one row of the lineup. Each row is its own bake so they can run side by side. */
export async function bakeRow(row: number): Promise<Object3D> {
    units("m");
    detail(24);
    const pets = new Group();
    pets.name = `row${row + 1}`;
    for (const name of LINEUP[row]) {
        const pet = build(name).sculpt;
        // Clay stops any stretch of work over two seconds, so rest between the steps.
        await task.wait();
        pets.add(pet.finish());
        await task.wait();
    }
    return pets;
}
