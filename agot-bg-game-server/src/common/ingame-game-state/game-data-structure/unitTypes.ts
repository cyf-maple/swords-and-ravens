import UnitType from "./UnitType";
import RegionKind from "./RegionKind";
import BetterMap from "../../../utils/BetterMap";

export const footman = new UnitType("footman", "步兵", "战斗中增加1点战斗力。征召费用1点。", RegionKind.LAND, 1);
export const knight = new UnitType("knight", "骑士", "战斗中增加2点战斗力。征召费用2点（若由步兵升级则为1点）。", RegionKind.LAND, 2);
export const siegeEngine = new UnitType("siege-engine", "攻城器械", "攻打（或支援攻打）含城堡或要塞的区域时增加4点战斗力，否则增加0点。攻城器械战败后无法撤退，而是被消灭。征召费用2点（若由步兵升级则为1点）。", RegionKind.LAND, 0, 4, null, false);
export const ship = new UnitType("ship", "舰船", "战斗中增加1点战斗力。征召费用1点。", RegionKind.SEA, 1, null, RegionKind.LAND);
export const dragon = new UnitType("dragon", "龙", "战斗中增加0-5点战斗力，具体取决于龙力量令牌的当前位置。龙是极其罕见的生物，无法像普通单位一样被征召，从游戏开始就在场上。", RegionKind.LAND, 0, null, null, true, 2);

const unitTypes = new BetterMap<string, UnitType>([
    [footman.id, footman],
    [knight.id, knight],
    [siegeEngine.id, siegeEngine],
    [ship.id, ship],
    [dragon.id, dragon]
]);

export default unitTypes;
