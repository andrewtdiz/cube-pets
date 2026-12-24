import { Object3D } from "three";
import { bakeRow } from "../src/model/bakery";

export default function bake(): Object3D {
    return bakeRow(2);
}
