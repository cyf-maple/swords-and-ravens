import WesterosCardType from "./WesterosCardType";
import LastDaysOfSummerWesterosCardType from "./LastDaysOfSummerWesterosCardType";
import GameOfThronesWesterosCardType from "./GameOfThronesWesterosCardType";
import SupplyWesterosCardType from "./SupplyWesterosCardType";
import MusteringWesterosCardType from "./MusteringWesterosCardType";
import PutToTheSwordWesterosCardType from "./PutToTheSwordWesterosCardType";
import DarkWingDarkWordsWesterosCardType from "./DarkWingDarkWordsWesterosCardType";
import AThroneOfBladesWesterosCardType from "./AThroneOfBladesWesterosCardType";
import WinterIsComingWesterosCardType from "./WinterIsComingWesterosCardType";
import ClashOfKingsWesterosCardType from "./ClashOfKingsWesterosCardType";
import FeastForCrowsWesterosCardType from "./FeastForCrowsWesterosCardType";
import SeaOfStormsWesterosCardType from "./SeaOfStormsWesterosCardType";
import WebOfLiesWesterosCardType from "./WebOfLiesWesterosCardType";
import StormOfSwordsWesterosCardType from "./StormOfSwordsWesterosCardType";
import RainsOfAutumnWesterosCardType from "./RainsOfAutumnWesterosCardType";
import BetterMap from "../../../../utils/BetterMap";
import WildlingsAttackWesterosCardType from "./WildlingsAttackWesterosCardType";
import DomesticDisputesWesterosCardType from "./DomesticDisputesWesterosCardType";
import EmptyPromisesWesterosCardType from "./EmptyPromisesWesterosCardType";
import FireMadeFleshWesterosCardType from "./FireMadeFleshWesterosCardType";
import PlayingWithFireWesterosCardType from "./PlayingWithFireWesterosCardType";
import ScatteringDissentWesterosCardType from "./ScatteringDissentWesterosCardType";
import SouthronAmbitionsWesterosCardType from "./SouthronAmbitionsWesterosCardType";
import StrongholdsOfResistanceWesterosCardType from "./StrongholdsOfResistanceWesterosCardType";
import TheLongPlanWesterosCardType from "./TheLongPlanWesterosCardType";
import WateringTheSeedWesterosCardType from "./WateringTheSeedWesterosCardType";
import WordSpreadsQuicklyWesterosCardType from "./WordSpreadsQuicklyWesterosCardType";
import AFeastForCrowsMusteringWesterosCardType from "./AFeastForCrowsMusteringWesterosCardType";
import RallyTheMenWesterosCardType from "./RallyTheMenWesterosCardType";
import TheBurdenOfPowerWesterosCardType from "./TheBurdenOfPowerWesterosCardType";
import FamineWesterosCardType from "./FamineWesterosCardType";
import IronbornRaidWesterosCardType from "./IronbornRaidWesterosCardType";
import ShiftingAmbitionsWesterosCardType from "./ShiftingAmbitionsWesterosCardType";
import NewInformationWesterosCardType from "./NewInformationWesterosCardType";
import DenseFogWesterosCardType from "./DenseFogWesterosCardType";

export const lastDaysOfSummer = new LastDaysOfSummerWesterosCardType(
  "last-days-of-summer",
  "夏日\xa0最后\xa0时光",
  "无事发生。",
  "无事\xa0发生",
  2,
);
export const winterIsComing = new WinterIsComingWesterosCardType(
  "winter-is-coming",
  "凛冬\xa0将至",
  "立即洗牌。然后抽取并处理新卡。",
  "重新\xa0洗牌",
);

export const supply = new SupplyWesterosCardType(
  "supply",
  "补给",
  "调整\xa0补给\xa0轨道。协调军队。",
  "",
);
export const gameOfThrones = new GameOfThronesWesterosCardType(
  "game-of-thrones",
  "权力\xa0的\xa0游戏",
  "每个家族获得其控制区域的王冠图标和港口对应的权力\xa0令牌。",
  "获得\xa0权力令牌",
);
export const mustering = new MusteringWesterosCardType(
  "mustering",
  "征兵",
  "在要塞和城堡中征召新单位。",
  "",
);
export const aThroneOfBlades = new AThroneOfBladesWesterosCardType(
  "a-throne-of-blades",
  "刀锋\xa0王座",
  "铁王座令牌持有者选择：a) 所有人更新补给后协调军队，b) 所有人征召单位，或 c) 此卡无效果。",
  "铁王座\xa0决定",
  2,
);

export const aFeastForCrowsMustering =
  new AFeastForCrowsMusteringWesterosCardType(
    "mustering-affc",
    "征兵",
    "在要塞和城堡中征召新单位。",
    "",
    2,
  );
export const rallyTheMen = new RallyTheMenWesterosCardType(
  "rally-the-men",
  "聚合\xa0众人",
  "按回合顺序，玩家在其每个含城堡的区域征召新单位。",
  "在城堡\xa0征召",
  2,
);
export const burdenOfPower = new TheBurdenOfPowerWesterosCardType(
  "the-burden-of-power",
  "权力\xa0的\xa0重负",
  "铁王座令牌持有者选择：a) 野人轨道降至'0'位置，或 b) 所有人在要塞和城堡中征召单位",
  "铁王座\xa0决定",
);
export const famine = new FamineWesterosCardType(
  "famine",
  "饥荒",
  "每位玩家在补给轨道上降低一格，然后按回合顺序协调军队。",
  "补给\xa0-1",
  2,
);
export const ironbornRaid = new IronbornRaidWesterosCardType(
  "ironborn-raid",
  "铁生人\xa0突袭",
  "每位拥有至少2张已得分目标卡的玩家在胜利轨道上降低一格。",
  "胜利点\xa0-1",
  2,
);
export const shiftingAmbitions = new ShiftingAmbitionsWesterosCardType(
  "shifting-ambitions",
  "野心\xa0转移",
  "每位玩家从手中选1张目标卡扣放在公共区域。洗混后翻开，然后按回合顺序每位玩家选1张放入手中。",
  "交换\xa0目标卡",
  2,
);
export const newInformation = new NewInformationWesterosCardType(
  "new-information",
  "新\xa0情报",
  "按回合顺序，每位玩家抽1张目标卡。然后每位玩家选1张手中的目标卡洗回目标牌堆。",
  "新目标\xa0卡",
  2,
);

export const clashOfKings = new ClashOfKingsWesterosCardType(
  "clash-of-kings",
  "诸王\xa0的\xa0冲突",
  "在三条影响力轨道上进行竞价。",
  "竞价\xa0轨道",
);
export const darkWingsDarkWords = new DarkWingDarkWordsWesterosCardType(
  "dark-wings-dark-words",
  "黑翼，\xa0黑字",
  "信使乌鸦令牌持有者选择：a) 所有人在三条影响力轨道上竞价，b) 所有人从其控制区域的权力图标获得权力\xa0令牌，或 c) 此卡无效果。",
  "乌鸦\xa0决定",
  2,
);

export const feastForCrows = new FeastForCrowsWesterosCardType(
  "feast-for-crows",
  "乌鸦\xa0的\xa0盛宴",
  "此规划阶段禁止使用巩固权力令牌。",
  "禁止\xa0巩固权力",
  2,
);
export const seaOfStorms = new SeaOfStormsWesterosCardType(
  "sea-of-storms",
  "风暴\xa0之海",
  "此规划阶段禁止使用突袭令牌。",
  "禁止\xa0突袭",
  2,
);
export const webOfLies = new WebOfLiesWesterosCardType(
  "web-of-lies",
  "谎言\xa0之网",
  "此规划阶段禁止使用支援令牌。",
  "禁止\xa0支援",
  2,
);
export const stormOfSwords = new StormOfSwordsWesterosCardType(
  "storm-of-swords",
  "剑刃\xa0风暴",
  "此规划阶段禁止使用防御令牌。",
  "禁止\xa0防御",
  2,
);
export const rainsOfAutumn = new RainsOfAutumnWesterosCardType(
  "rains-of-autumn",
  "秋\xa0之\xa0雨",
  "此规划阶段禁止使用进军+1令牌。",
  "禁止\xa0进军+1",
  2,
);
export const putToTheSword = new PutToTheSwordWesterosCardType(
  "put-to-the-sword",
  "刀下\xa0留情",
  "瓦雷利亚钢剑持有者为此规划阶段选择以下条件之一：a) 禁止防御令牌，b) 禁止进军+1令牌，或 c) 无限制。",
  "钢剑\xa0决定",
);
export const wildlingsAttack = new WildlingsAttackWesterosCardType(
  "wildlings-attack",
  "野人\xa0攻击",
  "野人攻击韦斯特洛。",
  "",
);
export const denseFog = new DenseFogWesterosCardType(
  "dense-fog",
  "浓雾",
  "本回合能见度降低一格。",
  "",
  2,
);

export const domesticDisputes = new DomesticDisputesWesterosCardType(
  "domestic-disputes",
  "国内\xa0争端",
  "坦格利安玩家可放弃1枚权力\xa0令牌，选择最多4个其他家族，在其本家区域各放置1枚忠诚\xa0令牌。",
  "在本家区域\xa0放置忠诚令牌",
  0,
  ["storms-end"],
);
export const emptyPromises = new EmptyPromisesWesterosCardType(
  "empty-promises",
  "空头\xa0承诺",
  "坦格利安玩家可放弃1枚权力\xa0令牌，在月亮山脉或护城河要塞之一放置忠诚\xa0令牌。",
  "放置\xa0忠诚令牌",
  0,
  ["the-stony-shore"],
  ["the-mountains-of-the-moon", "moat-cailin"],
);
export const fireMadeFlesh = new FireMadeFleshWesterosCardType(
  "fire-made-flesh",
  "血肉\xa0之火",
  "坦格利安玩家可选择：a) 消灭一条龙以将任一回合轨道上的龙力量令牌移至龙力量格，b) 将一条被消灭的龙放回本家区域（如可），或 c) 无行动。",
  "增加龙力\xa0或夺回龙",
  0,
  ["the-reach"],
);
export const playingWithFire = new PlayingWithFireWesterosCardType(
  "playing-with-fire",
  "玩火",
  "坦格利安玩家可放弃1枚权力\xa0令牌，选择1个无人控制的陆地区域和1个其他玩家。在该区域放置1枚忠诚\xa0令牌和所选玩家自选的1个单位。",
  "在无人控制区域\xa0放置忠诚令牌",
  0,
  ["riverrun", "the-arbor"],
);
export const scatteringDissent = new ScatteringDissentWesterosCardType(
  "scattering-dissent",
  "驱散\xa0异见",
  "按逆回合顺序，每位玩家将1枚忠诚\xa0令牌移至相邻区域（如可）。坦格利安玩家可放弃1枚权力\xa0令牌取消每次移动。",
  "逆序\xa0移动忠诚令牌",
  0,
  ["karhold", "oldtown"],
);
export const southronAmbitions = new SouthronAmbitionsWesterosCardType(
  "southron-ambitions",
  "南方\xa0野心",
  "坦格利安玩家可放弃1枚权力\xa0令牌，在黑水湾或龙骨之路之一放置忠诚\xa0令牌。",
  "放置\xa0忠诚令牌",
  0,
  ["searoad-marches", "dornish-marches"],
  ["blackwater", "the-boneway"],
);
export const strongholdsOfResistance =
  new StrongholdsOfResistanceWesterosCardType(
    "strongholds-of-resistance",
    "抵抗\xa0要塞",
    "坦格利安玩家可放弃1枚权力\xa0令牌，在哈伦堡或白港之一放置忠诚\xa0令牌。",
    "放置\xa0忠诚令牌",
    0,
    ["seagard"],
    ["harrenhal", "white-harbor"],
  );
export const theLongPlan = new TheLongPlanWesterosCardType(
  "the-long-plan",
  "长远\xa0谋略",
  "坦格利安玩家可放弃1枚权力\xa0令牌，选择1个其他玩家。所选玩家在2个不同陆地区域各放置1枚忠诚\xa0令牌。",
  "其他玩家\xa0放置2枚忠诚令牌",
  0,
  ["castle-black", "yronwood"],
);
export const wateringTheSeed = new WateringTheSeedWesterosCardType(
  "watering-the-seed",
  "浇灌\xa0种子",
  "坦格利安玩家可放弃与其胜利轨道当前位置等量的权力\xa0令牌，在其未控制且毗邻河流的2个不同陆地区域各放置1枚忠诚\xa0令牌。",
  "在河流旁\xa0放置忠诚令牌",
  0,
);
export const wordSpreadsQuickly = new WordSpreadsQuicklyWesterosCardType(
  "word-spreads-quickly",
  "流言\xa0四散",
  "按回合顺序，每位玩家将1枚忠诚\xa0令牌移至相邻区域（如可）。坦格利安玩家可放弃2枚权力\xa0令牌取消每次移动。",
  "顺序\xa0移动忠诚令牌",
  0,
  ["crackclaw-point", "three-towers"],
);

export const westerosCardTypes = new BetterMap<string, WesterosCardType>([
  [lastDaysOfSummer.id, lastDaysOfSummer],
  [winterIsComing.id, winterIsComing],
  [supply.id, supply],
  [gameOfThrones.id, gameOfThrones],
  [mustering.id, mustering],
  [aThroneOfBlades.id, aThroneOfBlades],
  [aFeastForCrowsMustering.id, aFeastForCrowsMustering],
  [rallyTheMen.id, rallyTheMen],
  [burdenOfPower.id, burdenOfPower],
  [famine.id, famine],
  [ironbornRaid.id, ironbornRaid],
  [shiftingAmbitions.id, shiftingAmbitions],
  [newInformation.id, newInformation],
  [clashOfKings.id, clashOfKings],
  [darkWingsDarkWords.id, darkWingsDarkWords],
  [feastForCrows.id, feastForCrows],
  [seaOfStorms.id, seaOfStorms],
  [webOfLies.id, webOfLies],
  [stormOfSwords.id, stormOfSwords],
  [rainsOfAutumn.id, rainsOfAutumn],
  [putToTheSword.id, putToTheSword],
  [wildlingsAttack.id, wildlingsAttack],
  [domesticDisputes.id, domesticDisputes],
  [emptyPromises.id, emptyPromises],
  [fireMadeFlesh.id, fireMadeFlesh],
  [playingWithFire.id, playingWithFire],
  [scatteringDissent.id, scatteringDissent],
  [southronAmbitions.id, southronAmbitions],
  [strongholdsOfResistance.id, strongholdsOfResistance],
  [theLongPlan.id, theLongPlan],
  [wateringTheSeed.id, wateringTheSeed],
  [wordSpreadsQuickly.id, wordSpreadsQuickly],
  [denseFog.id, denseFog],
]);
