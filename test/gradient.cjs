const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(process.env.WAVINGTILES_BUNDLE || 'dist/wavingtiles.js', 'utf8');

function renderer(width, height, palette, mode, bundle = source) {
    let next;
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
                fill() { frame.colors.push(this.fillStyle); }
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
    if (mode) args.push(mode);
    context.WavingTiles.WavingTiles(...args);
    return () => {
        frame = { rects: [], colors: [] };
        next();
        return frame;
    };
}

const palette = ['#181612', '#A0491B', '#E19528', '#FECB4E', '#FDD448'];
for (const [width, height] of [[320, 240], [390, 292], [960, 540]]) {
    const discrete = renderer(width, height, palette);
    const baseline = process.env.BASELINE_BUNDLE ? renderer(width, height, palette, undefined, fs.readFileSync(process.env.BASELINE_BUNDLE, "utf8")) : undefined;
    const explicit = renderer(width, height, palette, 'discrete');
    const gradient = renderer(width, height, palette, 'gradient');
    let stats;
    let previous;
    let peakDelta = 0;
    for (let i = 0; i < 12; i++) {
        const original = discrete();
        assert.deepEqual(original, explicit());
        if (baseline) assert.deepEqual(original, baseline());
        const full = gradient();
        assert.deepEqual(original.rects, full.rects);
        const distinct = new Set(full.colors.slice(1));
        assert(distinct.size > 50);
        assert(distinct.has('rgb(24,22,18)'));
        assert(distinct.has('rgb(253,212,72)'));
        const channels = full.colors.slice(1).map(color => color.match(/\d+/g).map(Number));
        if (previous) for (let j = 0; j < channels.length; j++) {
            for (let k = 0; k < 3; k++) peakDelta = Math.max(peakDelta, Math.abs(channels[j][k] - previous[j][k]));
        }
        previous = channels;
        stats = { discrete: new Set(original.colors.slice(1)).size, gradient: distinct.size, peakDelta };
    }
    assert(peakDelta <= 15, "Adjacent frames should not jump across the palette");
    console.log(width, height, stats);
}
assert.throws(() => renderer(390, 292, ['red'], 'gradient'), /#RRGGBB/);
const single = renderer(390, 292, ['#123456'], 'gradient')();
assert(single.colors.slice(1).every(color => color === 'rgb(18,52,86)'));
console.log('Gradient coverage, unchanged geometry, default compatibility and validation passed.');
