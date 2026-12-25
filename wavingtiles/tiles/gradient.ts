// Build a small lookup table once; the drawing loop only selects a colour.
function createGradient(colors: string[]): (position: number) => string {
    if (!colors.length) throw new Error("At least one color stop is required.");
    const stops = colors.map(parseColour);
    const resolution = 1024;
    const palette: string[] = [];
    for (let i = 0; i <= resolution; i++) {
        const position = i / resolution * (stops.length - 1);
        const first = Math.floor(position);
        const second = Math.min(first + 1, stops.length - 1);
        const weight = position - first;
        const a = stops[first], b = stops[second];
        const alpha = a[3] * (1 - weight) + b[3] * weight;
        const channels = [0, 1, 2].map(channel => alpha === 0 ? 0 :
            Math.round((a[channel] * a[3] * (1 - weight) + b[channel] * b[3] * weight) / alpha));
        palette.push(alpha === 255 ? "rgb(" + channels.join(",") + ")" :
            "rgba(" + channels.join(",") + "," + alpha / 255 + ")");
    }
    return position => palette[Math.round(Math.max(0, Math.min(1, position)) * resolution)];
}

// Hex is common; use the browser's own CSS colour parser for other stops.
function parseColour(color: string): number[] {
    if (/^#[0-9a-f]{6}$/i.test(color)) {
        const value = parseInt(color.slice(1), 16);
        return [(value >> 16) & 255, (value >> 8) & 255, value & 255, 255];
    }
    const sample = document.createElement("canvas");
    sample.width = sample.height = 1;
    const ctx = sample.getContext("2d");
    if (!ctx) throw new Error("Cannot resolve gradient color.");
    const gradient = ctx.createLinearGradient(0, 0, 1, 0);
    // addColorStop rejects invalid CSS colors rather than silently retaining fillStyle.
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1, 1);
    const rgba = ctx.getImageData(0, 0, 1, 1).data;
    return [rgba[0], rgba[1], rgba[2], rgba[3]];
}

// A flat field should not amplify tiny noise differences into sudden colour changes.
// Bounds of the visible field move continuously with the noise; no random reseeding.
function fitGradient(gradient: (position: number) => string, min: number, max: number): (noise: number) => string {
    const span = Math.max(max - min, 0.08);
    const start = (min + max - span) / 2;
    return noise => gradient((noise - start) / span);
}

export { createGradient, fitGradient };
