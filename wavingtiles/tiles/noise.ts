// Four-octave, cosine-interpolated value noise. Keep the same lattice size,
// octave weights and sampling order as the previous Perlin noise dependency
// (@chriscourses/perlin-noise 1.0.6) to preserve the artwork.
const latticeSize = 4096;
const latticeMask = latticeSize - 1;
const rowStride = 16;
const planeStride = 256;
const octaves = 4;
const cacheLimit = 2048; // At most 8192 exact interpolation weights.

interface Axis {
    cells: number[];
    weights: number[];
}

const axisCache = new Map<number, Axis>();
let lattice: Float64Array | undefined;

// Each grid column, row and frame reuses the same four octave coordinates.
function sampleAxis(coordinate: number): Axis {
    const key = Math.abs(coordinate);
    let axis = axisCache.get(key);
    if (!axis) {
        if (axisCache.size >= cacheLimit) axisCache.clear();
        axis = { cells: [], weights: [] };
        let position = key;
        for (let octave = 0; octave < octaves; octave++) {
            const cell = Math.floor(position);
            axis.cells.push(cell);
            axis.weights.push((1 - Math.cos((position - cell) * Math.PI)) / 2);
            position *= 2;
        }
        axisCache.set(key, axis);
    }
    return axis;
}

function interpolate(start: number, end: number, weight: number): number {
    return start + weight * (end - start);
}

function samplePlane(values: Float64Array, index: number, x: number, y: number): number {
    const top = interpolate(values[index & latticeMask], values[(index + 1) & latticeMask], x);
    const bottom = interpolate(values[(index + rowStride) & latticeMask], values[(index + rowStride + 1) & latticeMask], x);
    return interpolate(top, bottom, y);
}

function noise(x: number, y: number = 0, z: number = 0): number {
    if (!lattice) {
        lattice = new Float64Array(latticeSize);
        for (let i = 0; i < lattice.length; i++) lattice[i] = Math.random();
    }
    const xAxis = sampleAxis(x), yAxis = sampleAxis(y), zAxis = sampleAxis(z);
    let result = 0;
    let amplitude = 0.5;
    for (let octave = 0; octave < octaves; octave++) {
        const index = xAxis.cells[octave] + yAxis.cells[octave] * rowStride + zAxis.cells[octave] * planeStride;
        const wx = xAxis.weights[octave], wy = yAxis.weights[octave], wz = zAxis.weights[octave];
        const near = samplePlane(lattice, index, wx, wy);
        const far = samplePlane(lattice, index + planeStride, wx, wy);
        result += interpolate(near, far, wz) * amplitude;
        amplitude *= 0.5;
    }
    return result;
}

export { noise };
