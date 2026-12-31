Waving Tiles is a TypeScript library for creating interesting animated tile visualizations. It uses Perlin noise to generate smooth, flowing animations with customizable styles, colors, and densities.

## Installation

You can install WavingTiles via npm:
```bash
npm i @mjpeake/wavingtiles
```

Alternatively, you can also use the following script tag reference:
```html
<script src="https://cdn.jsdelivr.net/npm/@mjpeake/wavingtiles@1.0.1/dist/wavingtiles.js"></script>
```

## Usage

To use WavingTiles in your project, include the library in your HTML file and initialize it with the appropriate parameters.

```html {linenos=inline}
<!DOCTYPE html>
<html>

<head>
  <title>Waving Tiles</title>
  <link rel="stylesheet" href="./assets/style.css">
  <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mjpeake/wavingtiles@1.0.1/dist/wavingtiles.js"></script>
</head>

<body>
  <div id="wavingtiles"></div>
  <script>
    const colors = ["#7209b7", "#b5179e", "#f72585", "#4cc9f0", "#4895ef", "#4361ee"];
    const backgroundColor = "#3a0ca3";
    const density = 75;

    $(document).ready(function () {
      WavingTiles.WavingTiles("wavingtiles", colors, backgroundColor, density);
    });
  </script>
</body>
</html>
```

## Configuration Options

The Waving Tiles library allows you to customize the appearance and behavior of the tiles through the following parameters:

### **Color Options**
- **`colors`** (string[]):  
  An ordered, non-empty array of CSS color stops. Tiles interpolate across the full visible noise field; a one-color array gives solid-colored tiles. The palette uses browser-resolved sRGB colors (including alpha), with context-dependent colors resolved in a new canvas. Invalid stops are rejected. Tile sizing and the four-argument API are unchanged.

- **`backgroundColor`** (string):  
  The background color of the canvas.

### **Tile Characteristics**
- **`density`** (number):  
  Controls the number of tiles per row and column. Higher values result in smaller tiles and a denser grid.

## Development

Run `npm ci`, `npm run build` and `npm test`. The standalone animation advances at 0.15 noise units per active second, matching its original 60 Hz motion regardless of display refresh rate. The standalone controls preserve the canvas state while paused or hidden, and repaint a paused scene on resize without advancing time.

The small local noise sampler preserves the previous Perlin noise dependency’s four octaves, lattice and interpolation. It caches the four exact interpolation weights for each repeated axis coordinate without quantisation; there is no dependency-source rewriting. Palette interpolation and native tile geometry are unchanged; the renderer clears the canvas without resizing it unnecessarily, reuses the drawing context and uses direct rectangle fills. Set `BASELINE_BUNDLE` to the previous `dist/wavingtiles.js` when running tests to compare seeded frames and operation counts directly.

## License

This project is licensed under the MIT License - see the [LICENSE](https://github.com/mjpeake/wavingtiles/blob/main/LICENSE) file for details.
