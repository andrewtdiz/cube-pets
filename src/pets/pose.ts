export type Eyes = "eyes" | "shut" | "happy" | "wince";

/** Everything a move can ask of a pet. Angles are radians, distances are metres. */
export class Pose {
    hop = 0;
    slide = 0;
    turn = 0;
    /** Lean to the pet's side. */
    tilt = 0;
    /** Lean forward. */
    nod = 0;
    /** Above 0 is tall and thin, below 0 is short and wide. */
    stretch = 0;
    /** Body lowered onto the feet, 0 to 1. */
    sink = 0;
    /** Feet pushed outward, 0 to 1. */
    splay = 0;
    /** Fore-and-aft swing and lift of each foot: front left, front right, back left, back right. */
    readonly swing: number[] = [0, 0, 0, 0];
    readonly lift: number[] = [0, 0, 0, 0];
    /** Left front paw (or wing) raised to say hello, 0 to 1, and its side-to-side wag. */
    wave = 0;
    wag = 0;
    /** Ears laid outward and down. */
    ears = 0;
    tail = 0;
    tailUp = 0;
    arms = 0;
    lookX = 0;
    lookY = 0;
    pupil = 1;
    eyes: Eyes = "eyes";
    mouth = false;

    reset(): void {
        this.hop = this.slide = this.turn = this.tilt = this.nod = this.stretch = 0;
        this.sink = this.splay = this.wave = this.wag = this.ears = 0;
        this.tail = this.tailUp = this.arms = this.lookX = this.lookY = 0;
        this.pupil = 1;
        for (let i = 0; i < 4; i++) {
            this.swing[i] = 0;
            this.lift[i] = 0;
        }
        this.eyes = "eyes";
        this.mouth = false;
    }

    /** Fade from another pose; `k` is how much of this one shows. */
    blendFrom(from: Pose, k: number): void {
        const mix = (a: number, b: number): number => a + (b - a) * k;
        this.hop = mix(from.hop, this.hop);
        this.slide = mix(from.slide, this.slide);
        this.turn = mix(from.turn, this.turn);
        this.tilt = mix(from.tilt, this.tilt);
        this.nod = mix(from.nod, this.nod);
        this.stretch = mix(from.stretch, this.stretch);
        this.sink = mix(from.sink, this.sink);
        this.splay = mix(from.splay, this.splay);
        this.wave = mix(from.wave, this.wave);
        this.wag = mix(from.wag, this.wag);
        this.ears = mix(from.ears, this.ears);
        this.tail = mix(from.tail, this.tail);
        this.tailUp = mix(from.tailUp, this.tailUp);
        this.arms = mix(from.arms, this.arms);
        this.lookX = mix(from.lookX, this.lookX);
        this.lookY = mix(from.lookY, this.lookY);
        this.pupil = mix(from.pupil, this.pupil);
        for (let i = 0; i < 4; i++) {
            this.swing[i] = mix(from.swing[i], this.swing[i]);
            this.lift[i] = mix(from.lift[i], this.lift[i]);
        }
        if (k < 0.5) {
            this.eyes = from.eyes;
            this.mouth = from.mouth;
        }
    }
}
