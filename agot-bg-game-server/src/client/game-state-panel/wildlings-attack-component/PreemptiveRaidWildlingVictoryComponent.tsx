import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import SimpleChoiceGameState from "../../../common/ingame-game-state/simple-choice-game-state/SimpleChoiceGameState";
import SimpleChoiceComponent from "../SimpleChoiceComponent";
import PreemptiveRaidWildlingVictoryGameState
    from "../../../common/ingame-game-state/westeros-game-state/wildlings-attack-game-state/preemptive-raid-wildling-victory-game-state/PreemptiveRaidWildlingVictoryGameState";
import GameStateComponentProps from "../GameStateComponentProps";
import renderChildGameState from "../../utils/renderChildGameState";
import SelectUnitsGameState from "../../../common/ingame-game-state/select-units-game-state/SelectUnitsGameState";
import SelectUnitsComponent from "../SelectUnitsComponent";
import React from "react";
import { Col } from "react-bootstrap";

@observer
export default class PreemptiveRaidWildlingVictoryComponent extends Component<GameStateComponentProps<PreemptiveRaidWildlingVictoryGameState>> {
    render(): ReactNode {
        return <>
            {this.props.gameState.childGameState instanceof SelectUnitsGameState
            ?   <Col xs={12} className="text-center">
                    最低出价者在任意位置摧毁2支单位。
                </Col>
            :   <Col xs={12} className="text-center">
                    最低出价者摧毁2支单位，或在其最高影响力轨道上降低2个位置。
                </Col>}
            {renderChildGameState(this.props, [
                [SimpleChoiceGameState, SimpleChoiceComponent],
                [SelectUnitsGameState, SelectUnitsComponent]
            ])}
        </>;
    }
}
