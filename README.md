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
  An ordered, non-empty array of CSS color stops. Tiles interpolate across the full visible noise field; a one-color array gives solid-colored tiles. The palette uses browser-resolved sRGB colors (including alpha), with context-dependent colors resolved in a new canvas. Invalid stops are rejected. This changes the previous banded appearance while retaining tile sizing, animation speed and the four-argument API.

- **`backgroundColor`** (string):  
  The background color of the canvas.

### **Tile Characteristics**
- **`density`** (number):  
  Controls the number of tiles per row and column. Higher values result in smaller tiles and a denser grid.

## License

This project is licensed under the MIT License - see the [LICENSE](https://github.com/mjpeake/wavingtiles/blob/main/LICENSE) file for details.