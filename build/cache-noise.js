// @chriscourses/perlin-noise 1.0.6 uses the same cosine weights for thousands
// of tiles in a frame. Memoise the exact values without quantising noise.
// Keep upstream's implementation and fail the build if its formula changes.
module.exports = function cacheNoise(source) {
    const interpolation = 'const scaled_cosine = (i) => 0.5 * (1.0 - Math.cos(i * Math.PI))';
    if (source.split(interpolation).length !== 2) {
        throw new Error('Unexpected perlin-noise interpolation; review the cache before updating the dependency.');
    }
    return source.replace(interpolation, `const cosineCache = new Map();
const scaled_cosine = (i) => {
    let value = cosineCache.get(i);
    if (value === undefined) {
        if (cosineCache.size >= 8192) cosineCache.clear();
        value = 0.5 * (1.0 - Math.cos(i * Math.PI));
        cosineCache.set(i, value);
    }
    return value;
};`);
};
