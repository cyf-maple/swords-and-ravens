import OrderType from "./OrderType";
import MarchOrderType from "./MarchOrderType";
import SupportOrderType from "./SupportOrderType";
import ConsolidatePowerOrderType from "./ConsolidatePowerOrderType";
import RaidOrderType from "./RaidOrderType";
import DefenseOrderType from "./DefenseOrderType";
import BetterMap from "../../../../utils/BetterMap";
import RaidSupportOrderType from "./RaidSupportOrderType";
import DefenseMusterOrderType from "./DefenseMusterOrderType";
import RegionKind from "../RegionKind";
import IronBankOrderType from "./IronBankOrderType";

export const marchMinusOne = new MarchOrderType("march-minus-one", "进军 -1", false, -1);
export const march = new MarchOrderType("march", "进军", false, 0);
export const marchPlusOne = new MarchOrderType("march-plus-one", "进军 +1", true, 1);

export const defensePlusOne = new DefenseOrderType("defense-plus-one", "防御 +1", false, 1);
export const defensePlusTwo = new DefenseOrderType("defense-plus-two", "防御 +2", true, 2);
export const defensePlusThree = new DefenseOrderType("defense-plus-three", "防御 +3", false, 3);

export const support = new SupportOrderType("support", "支援", false);
export const supportPlusOne = new SupportOrderType("support-plus-one", "支援 +1", true, 1);

export const consolidatePower = new ConsolidatePowerOrderType("consolidate-power", "巩固权力", false);
export const specialConsolidatePower = new ConsolidatePowerOrderType("special-consolidate-power", "特殊巩固权力", true);

export const raid = new RaidOrderType("raid", "突袭", false);
export const specialRaid = new RaidOrderType("special-raid", "特殊突袭", true);

export const raidSupportPlusOne = new RaidSupportOrderType("raid-support-plus-one", "突袭/支援 +1", false, 1);
export const defensePlusOneMuster = new DefenseMusterOrderType();

export const seaMarchMinusOne = new MarchOrderType("sea-march", "海上进军 -1", false, -1, RegionKind.SEA);
export const seaSupport = new SupportOrderType("sea-support", "海上支援", false, 0, RegionKind.SEA);
export const seaIronBank = new IronBankOrderType();

const orderTypes = new BetterMap<string, OrderType>([
    [marchMinusOne.id, marchMinusOne],
    [march.id, march],
    [defensePlusOne.id, defensePlusOne],
    [defensePlusTwo.id, defensePlusTwo],
    [defensePlusThree.id, defensePlusThree],
    [marchPlusOne.id, marchPlusOne],
    [support.id, support],
    [supportPlusOne.id, supportPlusOne],
    [consolidatePower.id, consolidatePower],
    [specialConsolidatePower.id, specialConsolidatePower],
    [raid.id, raid],
    [specialRaid.id, specialRaid],
    [raidSupportPlusOne.id, raidSupportPlusOne],
    [defensePlusOneMuster.id, defensePlusOneMuster],
    [seaMarchMinusOne.id, seaMarchMinusOne],
    [seaSupport.id, seaSupport],
    [seaIronBank.id, seaIronBank]
]);

export default orderTypes;
