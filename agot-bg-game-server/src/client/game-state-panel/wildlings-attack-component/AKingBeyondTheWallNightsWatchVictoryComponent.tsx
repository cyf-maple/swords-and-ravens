import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import GameStateComponentProps from "../GameStateComponentProps";
import renderChildGameState from "../../utils/renderChildGameState";
import React from "react";
import SimpleChoiceGameState from "../../../common/ingame-game-state/simple-choice-game-state/SimpleChoiceGameState";
import SimpleChoiceComponent from "../SimpleChoiceComponent";
import AKingBeyondTheWallNightsWatchVictoryGameState
    from "../../../common/ingame-game-state/westeros-game-state/wildlings-attack-game-state/a-king-beyond-the-wall-nights-watch-victory-game-state/AKingBeyondTheWallNightsWatchVictoryGameState";
import { Col } from "react-bootstrap";

@observer
export default class AKingBeyondTheWallNightsWatchVictoryComponent extends Component<GameStateComponentProps<AKingBeyondTheWallNightsWatchVictoryGameState>> {
    render(): ReactNode {
        return (
            <>
                <Col xs={12} className="text-center">最高出价者选择一条影响力轨道，将自己的令牌移至首位。</Col>
                {renderChildGameState(this.props, [
                    [SimpleChoiceGameState, SimpleChoiceComponent]
                ])}
            </>
        );
    }
}
