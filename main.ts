import { input } from "clay";
import { onMove, perform, stepMove } from "./src/pets/show";
import { showTitle } from "./src/ui/title";
import { camera } from "./src/world/stage";

onMove(showTitle);

export function update(dt: number): void {
    if (input.keyboard.justPressed("ArrowRight")) stepMove(1);
    if (input.keyboard.justPressed("ArrowLeft")) stepMove(-1);
    perform(dt, camera);
}
