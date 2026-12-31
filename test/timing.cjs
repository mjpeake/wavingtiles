const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('dist/wavingtiles.js', 'utf8');

function renderer(width, height, palette, bundle = source) {
    let next;
    let seed = 12345678;
    let cosines = 0, contextCalls = 0, styleWrites = 0, canvasResizes = 0;
    const math = Object.create(Math);
    math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    math.cos = value => { cosines++; return Math.cos(value); };
    let frame = [], rect, style;
    class Canvas {
        constructor() {
            this.offsetWidth = width; this.offsetHeight = height;
            this.context = { canvas: this, beginPath() {}, closePath() {}, clearRect() {},
                rect(...values) { rect = values; },
                fill() { frame.push([style, ...rect]); },
                fillRect(...values) { frame.push([style, ...values]); },
                set fillStyle(value) { style = value; styleWrites++; },
            };
        }
        get width() { return this.w; }
        set width(value) { this.w = value; canvasResizes++; }
        get height() { return this.h; }
        set height(value) { this.h = value; canvasResizes++; }
        getContext() { contextCalls++; return this.context; }
    }
    const canvas = new Canvas();
    const context = vm.createContext({ Math: math, HTMLCanvasElement: Canvas,
        document: { getElementById: () => canvas }, console,
        requestAnimationFrame: callback => { next = callback; } });
    vm.runInContext(bundle, context);
    context.WavingTiles.WavingTiles('tiles', palette, '#111111', 50);
    return {
        frame(time) {
            frame = [];
            next(time);
            return frame.map(([color, ...values]) => [color, ...values.map(value => Math.round(value * 1e9))]);
        },
        resize(w, h) { canvas.offsetWidth = w; canvas.offsetHeight = h; },
        stats() { return { cosines, contextCalls, styleWrites, canvasResizes }; }
    };
}

const palette = ['#080D14', '#1A5CAC', '#2475C4', '#3EA3E1', '#D8F5F3'];
function elapsed(rate) {
    const motion = renderer(320, 240, palette);
    let frame;
    const first = motion.frame(0);
    for (let i = 1; i <= rate; i++) frame = motion.frame(i * 1000 / rate);
    assert.notDeepEqual(frame, first);
    return frame;
}
const sixty = elapsed(60);
for (const rate of [10, 30, 120, 144]) assert.deepEqual(elapsed(rate), sixty);
console.log('Native geometry and colours match after one second at 10–144 Hz.');

const motion = renderer(320, 240, palette);
const initial = motion.frame(0);
const at100 = motion.frame(100);
assert.notDeepEqual(at100, initial);
assert.deepEqual(motion.frame(100), at100, 'Paused forced redraw cannot move the tiles');
const before = motion.stats();
motion.frame(116.66666666666667);
assert.equal(motion.stats().canvasResizes, before.canvasResizes, 'Unchanged dimensions must not be reset');
motion.resize(390, 292);
const resized = motion.frame(116.66666666666667);
assert.notEqual(resized.length, at100.length);
assert.equal(motion.stats().canvasResizes, before.canvasResizes + 2);
assert.equal(motion.stats().contextCalls, 1, 'Reuse the drawing context');
assert(motion.stats().cosines < 8192, 'Interpolation is reused');
console.log('Paused redraw, resize and drawing context reuse passed.');

// A simulated timestamp discontinuity must not cause a large phase jump.
const gap = renderer(320, 240, palette), capped = renderer(320, 240, palette);
gap.frame(0); capped.frame(0);
assert.deepEqual(gap.frame(60000), capped.frame(100));
// Load the internal TypeScript sampler without changing the public UMD API.
const ts = require('typescript');
const sampler = ts.transpileModule(fs.readFileSync('wavingtiles/tiles/noise.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2015 }
}).outputText;
let clears = 0;
class BoundedMap extends Map {
    set(key, value) {
        assert.equal(value.cells.length, 4);
        assert.equal(value.weights.length, 4);
        for (let octave = 0; octave < 4; octave++) {
            const position = key * 2 ** octave;
            assert.equal(value.cells[octave], Math.floor(position));
            assert.equal(value.weights[octave], (1 - Math.cos((position - Math.floor(position)) * Math.PI)) / 2);
        }
        super.set(key, value);
        assert(this.size * 4 <= 8192);
        return this;
    }
    clear() { clears++; super.clear(); }
}
const cacheContext = vm.createContext({ Math, Map: BoundedMap, exports: {} });
vm.runInContext(sampler, cacheContext);
for (let i = 0; i < 20000; i++) cacheContext.exports.noise(i / 20000, 0.2, 0.3);
assert(clears > 0, 'Cache resets under sustained use');
console.log('Bounded cosine cache preserves exact weights across cache resets.');

// The real standalone bridge must exclude time spent paused or hidden.
function bridgeTest() {
    const listeners = {}, documentListeners = {}, nativeFrames = new Map(), times = [];
    let nextId = 0;
    const parent = { postMessage() {} };
    const window = {
        requestAnimationFrame(callback) { nativeFrames.set(++nextId, callback); return nextId; },
        cancelAnimationFrame(id) { nativeFrames.delete(id); },
        addEventListener(name, callback) { listeners[name] = callback; }
    };
    const document = { hidden: false, addEventListener(name, callback) { documentListeners[name] = callback; } };
    vm.runInNewContext(fs.readFileSync('assets/artwork/frame-bridge.js', 'utf8'), {
        window, document, parent, URLSearchParams, location: { hash: '#paused=1&displayToken=test' }
    });
    function draw(time) { times.push(time); window.requestAnimationFrame(draw); }
    function frame(time) {
        assert.equal(nativeFrames.size, 1);
        const [id, callback] = nativeFrames.entries().next().value;
        nativeFrames.delete(id); callback(time);
    }
    function message(type) { listeners.message({ source: parent, data: { channel: 'project-display', token: 'test', type } }); }
    window.requestAnimationFrame(draw);
    frame(100); // Initial still while paused.
    assert.equal(nativeFrames.size, 0);
    message('resume'); frame(1000); frame(1020);
    message('pause'); assert.equal(nativeFrames.size, 0);
    listeners.resize(); frame(2000); // Same phase for a paused resize.
    assert.equal(nativeFrames.size, 0);
    message('resume'); frame(3000); frame(3020);
    document.hidden = true; documentListeners.visibilitychange(); assert.equal(nativeFrames.size, 0);
    document.hidden = false; documentListeners.visibilitychange(); frame(5000); frame(5020);
    assert.deepEqual(times, [0, 0, 20, 20, 20, 40, 40, 60]);
}
bridgeTest();
console.log('Standalone pause, paused resize, resume and visibility timing passed.');

if (process.env.BASELINE_BUNDLE) {
    const baseline = fs.readFileSync(process.env.BASELINE_BUNDLE, 'utf8');
    // One real second now advances 40 original steps instead of 60.
    const oldPace = renderer(320, 240, palette, baseline);
    let oldPhase;
    for (let i = 0; i <= 40; i++) oldPhase = oldPace.frame(i * 1000 / 60);
    assert.deepEqual(sixty, oldPhase);
    for (const [w, h] of [[320,240], [960,540], [393,700], [1366,768]]) {
        const old = renderer(w, h, palette, baseline), current = renderer(w, h, palette);
        const frames = 30;
        for (let i=0; i<frames; i++) assert.deepEqual(current.frame(i*25), old.frame(i*1000/60));
        const original = old.stats(), optimized = current.stats();
        assert(optimized.cosines < original.cosines / 10);
        assert(optimized.styleWrites < original.styleWrites);
        console.log(`${w}×${h} ${frames} exact seeded frames at matched phases:`, { original, optimized });
    }
}
