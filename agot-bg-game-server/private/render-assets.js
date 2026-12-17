// Build self-contained SVG faces. The original art stays untouched. The text
// is taken from the very same game data used in logs, selectors and tooltips.
const fs = require("fs");
const path = require("path");
const { labels, regions } = require("./map-labels");
const output = path.resolve(__dirname, "../dist/zh");
const source = path.resolve(__dirname, "../public/images");
const names = regions(require("../data/westeros-with-essos.json"));
const titles = require("../data/baseGameData.json").houses;
const special = {
  arryn: "控制鹰巢城，且可用权力令牌比其他任一家族都多。",
  baratheon: "同时控制龙石岛和君临。",
  lannister: "同时控制兰尼斯港和君临。",
  stark: "控制临冬城，并控制至少 5 个有城堡或要塞的区域。",
};

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function paragraph(x, y, width, height, value, max, bold = false) {
  if (!value || !/[\u4e00-\u9fff]/.test(value))
    throw new Error("缺少中文文案：" + value);
  const text = value.replace(/[\n\u00a0]/g, "");
  let size = max,
    lines;
  for (; size >= 8; size -= 0.25) {
    const limit = Math.floor(width / size);
    lines = [];
    for (let i = 0; i < text.length; ) {
      let n = Math.min(limit, text.length - i);
      if (n < 1) throw new Error("文字区域过窄");
      while (
        n > 1 &&
        (/[，。；、）！？：”]/.test(text[i + n] || "") ||
          /[（“]/.test(text[i + n - 1]))
      )
        n--;
      lines.push(text.slice(i, i + n).trim());
      i += n;
    }
    if ((lines.length - 1) * size * 1.24 + size <= height) break;
  }
  if (size < 8) throw new Error("文字超出卡面：" + value);
  return lines
    .map((line, i) => {
      const baseline = y + size * (0.34 + (i - (lines.length - 1) / 2) * 1.24);
      return `<text x="${x}" y="${baseline}" font-size="${size}" font-weight="${bold ? 700 : 500}">${escape(line)}</text>`;
    })
    .join("");
}

function panel(x, y, w, h, stroke = "#a17e50") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#paper)" stroke="${stroke}" stroke-width=".8"/>`;
}
function plate(x, y, w, h, name, size) {
  return (
    panel(x - w / 2, y - h / 2, w, h, "#75502e") +
    paragraph(x, y, w - 3, h - 1, name, size, true)
  );
}
function body(x, y, w, h, name, description, font = 16) {
  return (
    panel(x, y, w, h) +
    paragraph(x + w / 2, y + 16, w - 8, 23, name, 19, true) +
    paragraph(
      x + w / 2,
      y + 28 + (h - 30) / 2,
      w - 12,
      h - 33,
      description,
      font,
    )
  );
}

let count = 0;
function emit(file, w, h, content) {
  const target = path.resolve(output, path.relative(source, file) + ".svg");
  const mime = file.endsWith(".jpg") ? "jpeg" : "png";
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(
    target,
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" lang="zh-CN" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="paper" x2="0" y2="1"><stop stop-color="#dfc496"/><stop offset=".16" stop-color="#f3e5c3"/><stop offset=".8" stop-color="#f5e8cb"/><stop offset="1" stop-color="#e4c898"/></linearGradient></defs>
<image width="${w}" height="${h}" preserveAspectRatio="none" xlink:href="data:image/${mime};base64,${fs.readFileSync(file).toString("base64")}"/>
<g fill="#312118" text-anchor="middle" font-family="PingFang SC,Microsoft YaHei,Noto Sans CJK SC,sans-serif">${content}</g></svg>`,
  );
  count++;
}

// Initialise the game's circular module graph in the server's normal order.
// In this build process only, image imports resolve to source file names.
require("ts-node/register/transpile-only");
require("../src/server/GlobalServer");
require.extensions[".png"] = (m, file) => {
  m.exports = file;
};
const game = "../src/common/ingame-game-state/game-data-structure/";
const houses = require("../src/client/utils/houseCardHelper").default;
const { objectiveCards, specialObjectiveCards } = require(
  game + "static-data-structure/objectiveCards",
);
const loans = require(game + "loan-card/loanCardTypes").default;
const wildlings = require(game + "wildling-card/wildlingCardTypes").default;
const { westerosCardTypes } = require(game + "westeros-card/westerosCardTypes");

for (const [id, file] of require("../src/client/houseCardImages").default
  .entries) {
  const card = houses.get(id);
  const storm = file.includes("storm-of-swords");
  let overlay = storm
    ? plate(150, 335, 240, 32, card.name, 18)
    : plate(160, 44, 170, 38, card.name, 17);
  if (card.ability) {
    const y = storm ? 352 : 333,
      height = 111;
    overlay +=
      panel(9, y, 282, height) +
      paragraph(
        150,
        y + height / 2,
        270,
        height - 8,
        card.ability.description,
        17,
      );
  }
  emit(file, 300, 470, overlay);
}
for (const [id, file] of require("../src/client/loanCardImages").default
  .entries) {
  if (id !== "back")
    emit(file, 244, 378, plate(122, 31, 160, 46, loans.get(id).name, 19));
}
for (const [id, file] of require("../src/client/objectiveCardImages").default
  .entries) {
  if (specialObjectiveCards.has(id)) {
    const house = specialObjectiveCards.get(id).houseId;
    emit(
      file,
      400,
      626,
      plate(176, 59, 243, 51, titles[house].name + "家族", 26) +
        body(18, 103, 364, 162, "特殊目标", special[house], 23) +
        plate(200, 517, 262, 52, "每轮计分", 25),
    );
  } else {
    const card = objectiveCards.get(id);
    emit(
      file,
      400,
      626,
      plate(200, 52, 326, 55, card.name, 30) +
        body(17, 94, 366, 162, "目标", card.description, 23),
    );
  }
}
for (const [id, file] of require("../src/client/wildlingCardImages").default
  .entries) {
  const card = wildlings.get(id);
  emit(
    file,
    400,
    630,
    panel(13, 5, 374, 185) +
      paragraph(200, 29, 350, 30, "野人获胜", 23, true) +
      paragraph(
        200,
        84,
        354,
        74,
        "最低出价者：" + card.wildlingVictoryLowestBidderDescription,
        18,
      ) +
      paragraph(
        200,
        155,
        354,
        63,
        "其他玩家：" + card.wildlingVictoryEverybodyElseDescription,
        18,
      ) +
      plate(200, 211, 366, 40, card.name, 23) +
      body(
        14,
        442,
        372,
        182,
        "守夜人获胜",
        "最高出价者：" + card.nightsWatchDescription,
        21,
      ),
  );
}
for (const [deck, cards] of require("../src/client/westerosCardImages").default
  .entries) {
  for (const [id, file] of cards.entries) {
    const card = westerosCardTypes.get(id);
    let overlay;
    if (deck === 3) {
      overlay = body(200, 145, 269, 151, card.name, card.description, 16);
      card.loyaltyTokenRegions.forEach((region, i) => {
        overlay += plate(270, 45 + i * 53, 161, 37, names[region], 17);
      });
    } else {
      overlay = body(10, 199, 452, 86, card.name, card.description, 16);
    }
    emit(file, 472, 300, overlay);
  }
}
for (const file of [
  "westeros",
  "westeros-7p",
  "ffc-eyrie-with-port",
  "westeros-with-essos",
]) {
  emit(
    path.join(source, file + ".jpg"),
    file.endsWith("essos") ? 1204 : 744,
    1378,
    labels(file, plate),
  );
}
console.log("中文卡面和地图生成完毕，共 " + count + " 张。");
