export class SeedRand {
    private seed: number;

    constructor(initSeed: number) {
        this.seed = initSeed;
    }

    next() {
        this.seed = (this.seed * 9301 + 49297) % 233280;
        return this.seed / 233280.0;
    }

    getSeed() {
        return this.seed;
    }

}