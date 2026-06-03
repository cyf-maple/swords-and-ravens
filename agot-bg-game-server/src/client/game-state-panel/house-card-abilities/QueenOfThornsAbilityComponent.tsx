import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import GameStateComponentProps from "../GameStateComponentProps";
import QueenOfThornsAbilityGameState
    from "../../../common/ingame-game-state/action-game-state/resolve-march-order-game-state/combat-game-state/immediately-house-card-abilities-resolution-game-state/queen-of-thorns-ability-game-state/QueenOfThornsAbilityGameState";
import renderChildGameState from "../../utils/renderChildGameState";
import SelectOrdersGameState from "../../../common/ingame-game-state/select-orders-game-state/SelectOrdersGameState";
import SelectOrdersComponent from "../SelectOrdersComponent";
import React from "react";
import Col from "react-bootstrap/Col";

@observer
export default class QueenOfThornsAbilityComponent extends Component<GameStateComponentProps<QueenOfThornsAbilityGameState>> {
    get removingOrderInEmbattledAreaAllowed(): boolean {
        return this.props.gameState.childGameState.possibleRegions.includes(this.props.gameState.parentGameState.parentGameState.combatGameState.defendingRegion);
    }

    render(): ReactNode {
        return (
            <>
                <Col xs={12} className="text-center">
                    <b>荆棘女王：</b><b>{this.props.gameState.childGameState.house.name}</b>家族必须移除一枚敌方令牌，{this.removingOrderInEmbattledAreaAllowed ?
                    "可在交战区内或" : ""}位于交战区相邻处。
                </Col>
                {renderChildGameState(this.props, [
                    [SelectOrdersGameState, SelectOrdersComponent]
                ])}
            </>
        );
    }
}
