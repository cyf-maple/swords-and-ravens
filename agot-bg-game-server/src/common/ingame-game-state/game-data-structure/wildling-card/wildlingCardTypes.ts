import SilenceAtTheWall from "./SilenceAtTheWall";
import BetterMap from "../../../../utils/BetterMap";
import PreemptiveRaidWildlingCardType from "./PreemptiveRaidWildlingCardType";
import CrowKillers from "./CrowKillers";
import RattleshirtsRaiders from "./RattleshirtsRaiders";
import MassingOnTheMilkwater from "./MassingOnTheMilkwater";
import AKingBeyondTheWall from "./AKingBeyondTheWall";
import MammothRiders from "./MammothRiders";
import TheHordeDescends from "./TheHordeDescends";
import SkinchangerScout from "./SkinchangerScout";

export const silenceAtTheWall = new SilenceAtTheWall(
  "silence-at-the-wall",
  "长城沉默",
  "无事发生。",
  "无事发生。",
  "无事发生。",
);
export const preemptiveRaid = new PreemptiveRaidWildlingCardType(
  "preemptive-raid",
  "先发制人突袭",
  "选择以下之一：A) 在任意地点摧毁2个己方单位。B) 在其最高影响力轨道上降低2格。",
  "无事发生。",
  "野人立即以6点战力再次攻击。你不参与此次攻击的竞价（也不获得任何奖励或惩罚）。",
);
export const crowKillers = new CrowKillers(
  "crow-killers",
  "乌鸦杀手",
  "用可用步兵替换所有己方骑士。无法替换的骑士将被摧毁。",
  "用可用步兵替换2个己方骑士。无法替换的骑士将被摧毁。",
  "可立即用可用骑士在任意地点替换最多2个己方步兵。",
);
export const rattleshirtsRaiders = new RattleshirtsRaiders(
  "rattleshirts-raiders",
  "铁衫的劫掠者",
  "在补给轨道上降低2格（最低为0）。",
  "在补给轨道上降低1格（最低为0）。",
  "在补给轨道上提升1格（最高为6）。",
);
export const massingOnTheMilkwater = new MassingOnTheMilkwater(
  "massing-on-the-milkwater",
  "乳河集结",
  "若手中有多张家族卡，则弃掉所有战斗力最高的卡。",
  "若手中有多张家族卡，则必须选择并弃掉其中一张。",
  "将整个家族卡弃牌堆重新收回手中。",
);
export const aKingBeyondTheWall = new AKingBeyondTheWall(
  "a-king-beyond-the-wall",
  "长城之外的国王",
  "将其令牌移至每条影响力轨道的最低位置。",
  "按回合顺序，每位玩家选择封邑或国王宫廷影响力轨道之一，将其令牌移至该轨道最低位置。",
  "将其令牌移至自选的一条影响力轨道顶端，然后取得相应的统治令牌。",
);
export const mammothRiders = new MammothRiders(
  "mammoth-riders",
  "猛犸骑手",
  "在任意地点摧毁3个己方单位。",
  "在任意地点摧毁2个己方单位。",
  "可从家族卡弃牌堆中取回1张自选的家族卡。",
);
export const theHordeDescends = new TheHordeDescends(
  "the-horde-descends",
  "大军压境",
  "在其一座城堡或要塞摧毁2个己方单位。若无法，则在任意地点摧毁2个己方单位。",
  "在任意地点摧毁1个己方单位。",
  "可在其控制的任意一座城堡或要塞区域按正常征召规则征召兵力。",
);
export const skinchangerScout = new SkinchangerScout(
  "skinchanger-scout",
  "换皮者斥候",
  "弃掉所有可用的权力令牌。",
  "弃掉2枚可用的权力令牌，或尽其所有。",
  "此次攻击中竞价的所有权力令牌立即归还为可用权力。",
);

const wildlingCardTypes = new BetterMap([
  [silenceAtTheWall.id, silenceAtTheWall],
  [preemptiveRaid.id, preemptiveRaid],
  [crowKillers.id, crowKillers],
  [rattleshirtsRaiders.id, rattleshirtsRaiders],
  [massingOnTheMilkwater.id, massingOnTheMilkwater],
  [aKingBeyondTheWall.id, aKingBeyondTheWall],
  [mammothRiders.id, mammothRiders],
  [theHordeDescends.id, theHordeDescends],
  [skinchangerScout.id, skinchangerScout],
]);

export default wildlingCardTypes;
