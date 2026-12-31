import DrawTile, { getNoise } from './tile';
import { createGradient, fitGradient } from './gradient';

function Draw(canvas: HTMLCanvasElement, colors: string[], backgroundColor: string, density: number): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        console.error(`element with id "${canvas.id}" does not contain canvas.`);
        return;
    }

    const gradient = createGradient(colors);
    let samples = new Float64Array(0);
    // Keep the original initial phase, but use a calmer elapsed-time pace.
    const speed = 0.1;
    let step = 0.0025;
    let lastTime: number | undefined;
    let initialized = false;
    const run = (time: number) => {
        // The display bridge supplies active timestamps; limit large gaps for
        // consumers that call the library directly after an interrupted frame.
        const elapsed = lastTime === undefined ? 0 : Math.min(100, Math.max(0, time - lastTime));
        lastTime = time;
        step += elapsed * speed / 1000;
        if (!initialized || canvas.width !== canvas.offsetWidth || canvas.height !== canvas.offsetHeight) {
            initialized = true;
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        samples = drawTiles(ctx, density, colors, backgroundColor, step, gradient, samples);
        requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
}

function drawTiles(ctx: CanvasRenderingContext2D, density: number, colors: string[], backgroundColor: string, step: number, gradient: (position: number) => string, samples: Float64Array) {
    const canvas = ctx.canvas;
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

    const tileSize = Math.floor(canvas.height / density);
    if (tileSize < 1) return samples;
    const offsetX = Math.floor((canvas.width - (Math.floor(canvas.width / tileSize) * tileSize)) / 2);
    const offsetY = Math.floor((canvas.height - (Math.floor(canvas.height / tileSize) * tileSize)) / 2);
    const columns = Math.floor(canvas.width / tileSize);
    const rows = Math.floor(canvas.height / tileSize);
    if (!columns || !rows) return samples;
    if (samples.length !== columns * rows) samples = new Float64Array(columns * rows);
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < columns; i++) {
        for (let j = 0; j < rows; j++) {
            const value = getNoise(i * tileSize + offsetX, j * tileSize + offsetY, step);
            samples[i * rows + j] = value;
            min = Math.min(min, value);
            max = Math.max(max, value);
        }
    }
    const colour = fitGradient(gradient, min, max);
    let lastColour: string | undefined;
    for (let i = 0; i < columns; i++) {
        for (let j = 0; j < rows; j++) {
            const x = (i * tileSize) + offsetX;
            const y = (j * tileSize) + offsetY;
            const value = samples[i * rows + j];
            const nextColour = colour(value);
            if (nextColour !== lastColour) {
                ctx.fillStyle = nextColour;
                lastColour = nextColour;
            }
            DrawTile(ctx, x, y, tileSize, colors.length, value);
        }
    }
    return samples;
}

export default Draw;
