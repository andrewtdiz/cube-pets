import { Object3D } from "three";
import { bakeRow } from "../src/model/bakery";

export default async function bake(): Promise<Object3D> {
    return bakeRow(0);
}
