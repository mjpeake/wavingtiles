// Project palettes selected from the Waving Tiles gradient review.
const styles = [];
    styles.push({ colors: ["#3F3244", "#60495A", "#A9ACA9", "#BFC3BA"], backgroundColor: "#2F2235", density: 50 }); // Dusky Mauve
    styles.push({ colors: ["#003554", "#006494", "#0582CA", "#00A6FB"], backgroundColor: "#051923", density: 75 }); // Ocean Blue
    styles.push({ colors: ["#7209b7", "#b5179e", "#f72585", "#4cc9f0", "#4895ef", "#4361ee"], backgroundColor: "#3a0ca3", density: 100 }); // Electric Vivid
    styles.push({ colors: ["#151515", "#A63D40", "#151515", "#E9B872", "#151515"], backgroundColor: "#151515", density: 75 }); // Ember Charcoal
    styles.push({ colors: ["#0A0B0F", "#133495", "#1A42AC", "#4577D2", "#D7ECF4"], backgroundColor: "#0A0B0F", density: 50 }); // Blue Crossing
    styles.push({ colors: ["#120023", "#7C0639", "#A61446", "#D8473F", "#F6AF56"], backgroundColor: "#120023", density: 50 }); // Hot Silk
    styles.push({ colors: ["#010806", "#0D6236", "#1BAB56", "#5BEE79", "#E7F8DD"], backgroundColor: "#010806", density: 50 }); // Venom
    styles.push({ colors: ["#382DA8", "#7846D2", "#CD6FC7", "#F6A2C2", "#F7F2F2"], backgroundColor: "#382DA8", density: 50 }); // Rose Flare
    styles.push({ colors: ["#080D14", "#1A5CAC", "#2475C4", "#3EA3E1", "#D8F5F3"], backgroundColor: "#080D14", density: 50 }); // Riptide
    styles.push({ colors: ["#05020D", "#2E1E91", "#9D2A69", "#C32C53", "#EBAE39"], backgroundColor: "#05020D", density: 50 }); // Molten Edge
    styles.push({ colors: ["#140357", "#4B1AD3", "#7E29B6", "#B42986", "#EB863D"], backgroundColor: "#140357", density: 50 }); // Neon Layers
    styles.push({ colors: ["#172F4C", "#0B6047", "#A33EA2", "#82B367", "#A8F69B"], backgroundColor: "#172F4C", density: 50 }); // Polar Glass
    styles.push({ colors: ["#181612", "#A0491B", "#E19528", "#FECB4E", "#FDD448"], backgroundColor: "#181612", density: 50 }); // Solar Flare
    styles.push({ colors: ["#040E0D", "#113A31", "#669085", "#ACF3DF", "#E7FCF6"], backgroundColor: "#040E0D", density: 50 }); // Mint Circuit
    styles.push({ colors: ["#301429", "#5D1C35", "#A14245", "#DB8A62", "#F7EFE2"], backgroundColor: "#301429", density: 50 }); // Coral Ink
    styles.push({ colors: ["#0D4F3B", "#257851", "#53A267", "#D5F6D6", "#F3F8E8"], backgroundColor: "#0D4F3B", density: 50 }); // Forest Bloom
    styles.push({ colors: ["#28112D", "#812C53", "#D75674", "#F1A790", "#FBE2D2"], backgroundColor: "#28112D", density: 50 }); // Berry Prism
    styles.push({ colors: ["#0B0C09", "#4F504B", "#989994", "#D4D5D0", "#F6F7F2"], backgroundColor: "#0B0C09", density: 50 }); // Graphite Wave
    styles.push({ colors: ["#122970", "#3F78D1", "#53A0EB", "#B6DBF2", "#FBF4DC"], backgroundColor: "#122970", density: 50 }); // Cerulean Ivory

    document.addEventListener("DOMContentLoaded", function () {
      const index = Math.floor(Math.random() * styles.length);
      WavingTiles.WavingTiles("wavingtiles", styles[index].colors, styles[index].backgroundColor, styles[index].density);
    });
