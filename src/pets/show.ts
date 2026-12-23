import { Camera } from "three";
import { LINEUP } from "../model/lineup";
import { EmoteTrio } from "./emotes";
import { MOVE_TIME, MOVES } from "./moves";
import { Pet } from "./pet";

const COLUMN = 1.66;
const ROW = 2.85;
/** Seconds between the first pet starting a move and the last one joining in. */
const RIPPLE = 0.24;

type Performer = { pet: Pet; emotes: EmoteTrio };

const performers: Performer[] = [];
LINEUP.forEach((names: string[], row: number): void => {
    names.forEach((name: string, column: number): void => {
        const late = (RIPPLE * (row + column)) / (LINEUP.length + names.length - 2);
        const pet = new Pet(name, (column - (names.length - 1) / 2) * COLUMN, (row - (LINEUP.length - 1) / 2) * ROW, late);
        performers.push({ pet, emotes: new EmoteTrio(pet.holder) });
    });
});

let move = 0;
let elapsed = 1;
let previous = 0;
let previousTime = 0;
let announce: (name: string) => void = (): void => {};

export function onMove(listener: (name: string) => void): void {
    announce = listener;
    announce(MOVES[move].name);
}

/** Start a move by its place in the running order, wrapping at both ends. */
export function startMove(index: number): void {
    previous = move;
    previousTime = elapsed;
    move = (index + MOVES.length) % MOVES.length;
    elapsed = 0;
    announce(MOVES[move].name);
}

export function stepMove(by: number): void {
    startMove(move + by);
}

export function perform(dt: number, camera: Camera): void {
    elapsed += dt;
    if (elapsed >= MOVE_TIME) {
        const extra = elapsed - MOVE_TIME;
        startMove(move + 1);
        elapsed = extra;
    }
    for (const { pet, emotes } of performers) {
        const t = elapsed - pet.delay;
        pet.update(dt, move, t, previous, previousTime + t);
        const fade = Math.max(0, Math.min(1, t * 4)) * Math.max(0, Math.min(1, (MOVE_TIME - elapsed) * 5));
        emotes.update(MOVES[move].emote, Math.max(0, t), fade, camera);
    }
}
