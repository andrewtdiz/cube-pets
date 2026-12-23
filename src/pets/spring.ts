/** A jiggly value that chases its target and overshoots a little. */
export class Spring {
    value = 0;
    private speed = 0;

    step(target: number, dt: number, stiffness: number, damping: number): number {
        const steps = Math.max(1, Math.ceil(dt * 120));
        const h = Math.min(dt, 0.1) / steps;
        for (let i = 0; i < steps; i++) {
            this.speed += ((target - this.value) * stiffness - this.speed * damping) * h;
            this.value += this.speed * h;
        }
        return this.value;
    }
}
