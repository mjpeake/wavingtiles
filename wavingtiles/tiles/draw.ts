import DrawTile, { getNoise } from './tile';
import { createGradient, fitGradient } from './gradient';

function Draw(canvas: HTMLCanvasElement, colors: string[], backgroundColor: string, density: number, colorMode: "discrete" | "gradient" = "discrete"): void {
    const gradient = colorMode === "gradient" ? createGradient(colors) : undefined;
    let samples = new Float64Array(0);
    (async () => {
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            console.error(`element with id "${canvas.id}" does not contain canvas.`);
            return
        }

        let step = 0;
        const speed = 0.0025;
        let run = function() {
            ctx.canvas.width = canvas.offsetWidth;
            ctx.canvas.height = canvas.offsetHeight;
            step += speed;
            samples = drawTiles(canvas, density, colors, backgroundColor, step, gradient, samples);
            requestAnimationFrame(run);
        }
        requestAnimationFrame(run);
    })();
}

function drawTiles(canvas: HTMLCanvasElement, density: number, colors: string[], backgroundColor: string, step: number, gradient: ((position: number) => string) | undefined, samples: Float64Array) {
    drawBackground(canvas, backgroundColor);

    const tileSize = Math.floor(canvas.height / density);
    if (tileSize < 1) return samples;
    const offsetX = Math.floor((canvas.width - (Math.floor(canvas.width / tileSize) * tileSize)) / 2);
    const offsetY = Math.floor((canvas.height - (Math.floor(canvas.height / tileSize) * tileSize)) / 2);
    const columns = Math.floor(canvas.width / tileSize);
    const rows = Math.floor(canvas.height / tileSize);
    let colour: ((noise: number) => string) | undefined;
    if (gradient) {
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
        colour = fitGradient(gradient, min, max);
    }
    for (let i = 0; i < columns; i++) {
        for (let j = 0; j < rows; j++) {
            const x = (i * tileSize) + offsetX;
            const y = (j * tileSize) + offsetY;
            DrawTile(canvas, x, y, tileSize, colors, step, colour, colour ? samples[i * rows + j] : undefined);
        }
    }
    return samples;
}

function drawBackground(canvas: HTMLCanvasElement, color : string) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        console.error(`element with id "${canvas.id}" does not contain canvas.`);
        return
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.rect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
    ctx.fill();
}

export default Draw;