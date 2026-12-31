const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(process.env.WAVINGTILES_BUNDLE || 'dist/wavingtiles.js', 'utf8');

function renderer(width, height, palette, bundle = source) {
    let next, frameIndex = 0;
    let seed = 12345678;
    const math = Object.create(Math);
    math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    let frame = { rects: [], colors: [] };
    class Canvas {
        constructor() {
            this.offsetWidth = width;
            this.offsetHeight = height;
            this.context = { canvas: this, beginPath() {}, closePath() {},
                rect(...rect) { frame.rects.push(rect); },
                fill() { frame.colors.push(this.fillStyle); },
                clearRect() {},
                fillRect(...rect) { frame.rects.push(rect); frame.colors.push(this.fillStyle); }
            };
        }
        getContext() { return this.context; }
    }
    const canvas = new Canvas();
    const context = vm.createContext({ Math: math, HTMLCanvasElement: Canvas,
        document: { getElementById: () => canvas }, console,
        requestAnimationFrame: callback => { next = callback; }
    });
    vm.runInContext(bundle, context);
    const args = ['tiles', palette, '#111111', 50];
    context.WavingTiles.WavingTiles(...args);
    return (time = frameIndex++ * 1000 / 60) => {
        frame = { rects: [], colors: [] };
        next(time);
        return frame;
    };
}

const palette = ['#181612', '#A0491B', '#E19528', '#FECB4E', '#FDD448'];
for (const [width, height] of [[320, 240], [390, 292], [960, 540]]) {
    const baseline = process.env.BASELINE_BUNDLE ? renderer(width, height, palette, fs.readFileSync(process.env.BASELINE_BUNDLE, "utf8")) : undefined;
    const gradient = renderer(width, height, palette);
    let stats;
    let previous;
    let peakDelta = 0;
    for (let i = 0; i < 12; i++) {
        // At the quieter speed, 25 ms advances one original 60 Hz step.
        const full = baseline ? gradient(i * 25) : gradient();
        if (baseline) {
            const original = baseline();
            assert.deepEqual(full.rects.map(rect => rect.map(value => Math.round(value * 1e9))),
                original.rects.map(rect => rect.map(value => Math.round(value * 1e9))));
            assert.deepEqual(full.colors, original.colors);
        }
        const distinct = new Set(full.colors.slice(1));
        assert(distinct.size > 50);
        assert(distinct.has('rgb(24,22,18)'));
        assert(distinct.has('rgb(253,212,72)'));
        const channels = full.colors.slice(1).map(color => color.match(/\d+/g).map(Number));
        if (previous) for (let j = 0; j < channels.length; j++) {
            for (let k = 0; k < 3; k++) peakDelta = Math.max(peakDelta, Math.abs(channels[j][k] - previous[j][k]));
        }
        previous = channels;
        stats = { gradient: distinct.size, peakDelta };
    }
    assert(peakDelta <= 15, "Adjacent frames should not jump across the palette");
    console.log(width, height, stats);
}
assert.throws(() => renderer(390, 292, []), /At least one color stop/);
const single = renderer(390, 292, ['#123456'])();
assert(single.colors.slice(1).every(color => color === 'rgb(18,52,86)'));
console.log('Gradient coverage, unchanged geometry, single-color and geometry compatibility and validation passed.');
