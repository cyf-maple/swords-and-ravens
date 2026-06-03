import {observer} from "mobx-react";
import React, {Component, ReactNode} from "react";
import GameStateComponentProps from "../GameStateComponentProps";
import renderChildGameState from "../../utils/renderChildGameState";
import SelectUnitsGameState from "../../../common/ingame-game-state/select-units-game-state/SelectUnitsGameState";
import SelectUnitsComponent from "../SelectUnitsComponent";
import CrowKillersNightsWatchVictoryGameState
    from "../../../common/ingame-game-state/westeros-game-state/wildlings-attack-game-state/crow-killers-nights-watch-victory-game-state/CrowKillersNightsWatchVictoryGameState";
import Col from "react-bootstrap/Col";

@observer
export default class CrowKillersNigthsWatchVictoryComponent extends Component<GameStateComponentProps<CrowKillersNightsWatchVictoryGameState>> {
    render(): ReactNode {
        return (
            <>
                <Col xs={12}>
                    <b>{this.props.gameState.childGameState.house.name}</b>家族可以立即将最多 {this.props.gameState.childGameState.count} 支步兵升级为骑士。
                </Col>
                {renderChildGameState(this.props, [
                    [SelectUnitsGameState, SelectUnitsComponent]
                ])}
            </>
        );
    }
}
