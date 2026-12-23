import { Object3D } from "three";
import { units } from "clay/modeling";
import { buildEmotes } from "../src/model/emotes";

export default function bake(): Object3D {
    units("m");
    return buildEmotes();
}
