import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import GameStateComponentProps from "../GameStateComponentProps";
import renderChildGameState from "../../utils/renderChildGameState";
import SelectUnitsGameState from "../../../common/ingame-game-state/select-units-game-state/SelectUnitsGameState";
import SelectUnitsComponent from "../SelectUnitsComponent";
import CrowKillersWildlingVictoryGameState, { CrowKillersStep }
    from "../../../common/ingame-game-state/westeros-game-state/wildlings-attack-game-state/crow-killers-wildling-victory-game-state/CrowKillersWildlingVictoryGameState";
import Col from "react-bootstrap/Col";
import React from "react";
import TakeControlOfEnemyPortGameState from "../../../common/ingame-game-state/take-control-of-enemy-port-game-state/TakeControlOfEnemyPortGameState";
import TakeControlOfEnemyPortComponent from "../TakeControlOfEnemyPortComponent";

@observer
export default class CrowKillersWildlingVictoryComponent extends Component<GameStateComponentProps<CrowKillersWildlingVictoryGameState>> {
    render(): ReactNode {
        return (
            <>
                {this.props.gameState.childGameState instanceof SelectUnitsGameState &&
                (this.props.gameState.step == CrowKillersStep.DEGRADING_KNIGHTS
                    ? <Col xs={12}>
                        <b>{this.props.gameState.childGameState.house.name}</b>家族将 {this.props.gameState.childGameState.count} 支骑士替换为可用步兵。
                    </Col>
                    : this.props.gameState.step == CrowKillersStep.DESTROYING_KNIGHTS
                        ? <Col xs={12}>
                            <b>{this.props.gameState.childGameState.house.name}</b>家族必须先摧毁 {this.props.gameState.childGameState.count} 支骑士，其余骑士才能替换为步兵。
                        </Col>
                        : <Col xs={12}>无效的乌鸦杀手步骤！</Col>)}
                {renderChildGameState(this.props, [
                    [SelectUnitsGameState, SelectUnitsComponent],
                    [TakeControlOfEnemyPortGameState, TakeControlOfEnemyPortComponent]
                ])}
            </>
        );
    }
}
