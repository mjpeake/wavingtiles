// Build a small lookup table once; the drawing loop only selects a colour.
function createGradient(colors: string[]): (position: number) => string {
    if (!colors.length || colors.some(color => !/^#[0-9a-f]{6}$/i.test(color))) {
        throw new Error("Gradient mode requires one or more #RRGGBB colors.");
    }
    const stops = colors.map(color => parseInt(color.slice(1), 16));
    const resolution = 1024;
    const palette: string[] = [];
    for (let i = 0; i <= resolution; i++) {
        const position = i / resolution * (stops.length - 1);
        const first = Math.floor(position);
        const second = Math.min(first + 1, stops.length - 1);
        const weight = position - first;
        const channels = [16, 8, 0].map(shift => {
            const a = (stops[first] >> shift) & 255;
            const b = (stops[second] >> shift) & 255;
            return Math.round(a + (b - a) * weight);
        });
        palette.push("rgb(" + channels.join(",") + ")");
    }
    return position => palette[Math.round(Math.max(0, Math.min(1, position)) * resolution)];
}

// A flat field should not amplify tiny noise differences into sudden colour changes.
// Bounds of the visible field move continuously with the noise; no random reseeding.
function fitGradient(gradient: (position: number) => string, min: number, max: number): (noise: number) => string {
    const span = Math.max(max - min, 0.08);
    const start = (min + max - span) / 2;
    return noise => gradient((noise - start) / span);
}

export { createGradient, fitGradient };
