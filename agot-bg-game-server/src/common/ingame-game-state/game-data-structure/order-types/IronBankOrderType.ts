import RegionKind from "../RegionKind";
import OrderType from "./OrderType";

export default class IronBankOrderType extends OrderType {
    constructor() {
        super("sea-iron-bank", "铁行银行", false);
        this.restrictedTo = RegionKind.SEA;
    }
}
