// Centres of the printed name plates in the SVG viewBox. Ports are represented
// by anchor icons and use their Chinese names in the game's hover tooltips.
const positions = {
  "castle-black": [444, 23, 501, 26],
  karhold: [546, 109, 592, 116],
  "bay-of-ice": [40, 94, 89, 214],
  winterfell: [299, 232, 350, 223],
  "the-stony-shore": [174, 283, 229, 275],
  "white-harbor": [453, 279, 509, 275],
  "the-shivering-sea": [689, 275, 715, 266],
  "widows-watch": [537, 321, 584, 310],
  "the-narrow-sea": [690, 431, 694, 435],
  "greywater-watch": [250, 457, 318, 435],
  "sunset-sea": [41, 467, 41, 497],
  "flints-finger": [170, 475, 232, 455],
  "moat-cailin": [335, 476, 391, 466],
  "the-bite": [484, 481, 517, 466],
  seagard: [249, 546, 307, 528],
  "the-fingers": [510, 535, 568, 518],
  "ironmans-bay": [130, 543, 105, 642],
  "the-twins": [375, 569, 440, 552],
  pyke: [89, 585, 155, 557],
  "the-vale-of-arryn": [595, 581, 641, 564],
  "the-mountains-of-the-moon": [459, 624, 510, 608],
  "the-eyrie": [560, 693, 607, 649],
  riverrun: [310, 693, 371, 666],
  lannisport: [215, 719, 274, 696],
  harrenhal: [394, 752, 445, 735],
  "stoney-sept": [303, 780, 353, 760],
  "crackclaw-point": [488, 795, 535, 770],
  dragonstone: [693, 751, 732, 732],
  "the-golden-sound": [56, 837, 141, 790],
  "blackwater-bay": [569, 843, 621, 830],
  blackwater: [329, 884, 381, 850],
  "searoad-marches": [182, 875, 245, 850],
  "kings-landing": [471, 901, 527, 869],
  kingswood: [567, 935, 615, 905],
  "shipbreaker-bay": [689, 935, 744, 902],
  highgarden: [166, 978, 239, 947],
  "the-reach": [359, 999, 422, 972],
  "dornish-marches": [310, 1057, 368, 1025],
  "the-boneway": [449, 1072, 498, 1038],
  "storms-end": [533, 1064, 587, 1031],
  oldtown: [171, 1107, 237, 1069],
  "princes-pass": [317, 1117, 373, 1085],
  "sea-of-dorne": [512, 1141, 581, 1107],
  "three-towers": [223, 1170, 286, 1132],
  yronwood: [365, 1195, 423, 1162],
  sunspear: [576, 1188, 618, 1149],
  "redwyne-straights": [84, 1220, 143, 1174],
  "salt-shore": [474, 1242, 521, 1207],
  starfall: [291, 1268, 353, 1227],
  "the-arbor": [66, 1279, 137, 1237],
  "west-summer-sea": [223, 1341, 270, 1305],
  "east-summer-sea": [552, 1341, 634, 1307],
  "braavosian-coastlands": [0, 0, 863, 425],
  braavos: [0, 0, 935, 600],
  norvos: [0, 0, 1024, 693],
  pentos: [0, 0, 895, 724],
  "bay-of-pentos": [0, 0, 842, 896],
  myr: [0, 0, 1007, 926],
  "the-rhoyne": [0, 0, 1104, 935],
  "sea-of-myrth": [0, 0, 838, 1006],
  "the-disputed-lands": [0, 0, 866, 1080],
  volantis: [0, 0, 1107, 1119],
  "the-orange-shore": [0, 0, 944, 1230],
};

function regions(map) {
  const result = {};
  for (const area of map.layers.find((layer) => layer.name === "Regions")
    .objects) {
    const id = area.properties.find((p) => p.name === "id").value;
    if (!id.startsWith("port-of-")) result[id] = area.name;
  }
  return result;
}

function labels(file, plate) {
  const essos = file === "westeros-with-essos";
  const names = regions(require("../data/" + file + ".json"));
  const elements = Object.entries(names).map(([id, name]) => {
    const point = positions[id];
    if (!point) throw new Error("缺少地图标签：" + id);
    const [x, y] = essos ? point.slice(2) : point;
    const high = [
      "greywater-watch",
      "the-mountains-of-the-moon",
      "braavosian-coastlands",
      "the-disputed-lands",
      "the-orange-shore",
      "redwyne-straights",
      "the-vale-of-arryn",
    ].includes(id);
    return plate(
      x,
      file === "westeros-7p" && id === "the-eyrie" ? 662 : y,
      essos || id === "the-narrow-sea" || id === "the-bite" ? 64 : 57,
      high ? 22 : 16,
      name,
      essos ? 11.4 : 10.8,
    );
  });
  if (essos) elements.push(plate(1002, 359, 91, 16, "铁金库", 12));
  return elements.join("");
}

module.exports = { labels, regions };
