import DefenseOrderType from "./DefenseOrderType";

export default class DefenseMusterOrderType extends DefenseOrderType {
    constructor() {
        super("defense-muster", "防御 +1/征召", false, 1);
    }
}
