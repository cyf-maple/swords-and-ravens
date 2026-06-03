import { Component, ReactNode } from "react";
import { observer } from "mobx-react";
import renderChildGameState from "../utils/renderChildGameState";
import GameStateComponentProps from "./GameStateComponentProps";
import ChooseInitialObjectivesGameState from "../../common/ingame-game-state/choose-initial-objectives-game-state/ChooseInitialObjectivesGameState";
import SelectObjectiveCardsGameState from "../../common/ingame-game-state/select-objective-cards-game-state/SelectObjectiveCardsGameState";
import React from "react";
import { Col } from "react-bootstrap";
import SelectObjectiveCardsComponent from "./SelectObjectiveCardsComponent";

@observer
export default class ChooseInitialObjectivesComponent extends Component<GameStateComponentProps<ChooseInitialObjectivesGameState>> {
    render(): ReactNode {
        return <>
            <Col xs={12} className="text-center">
                每个家族从5张目标卡中选择3张。
                {this.props.gameState.entireGame.gameSettings.addPortToTheEyrie && <>
                    <br/><b>注意：</b>由于鹰巢城的自定义港口，艾林家族在<i>商业冒险</i><small>（关于港口的目标）</small>中只能获得1个胜利点！
                </>}
            </Col>
            {renderChildGameState(this.props, [
                [SelectObjectiveCardsGameState, SelectObjectiveCardsComponent]
            ])}
        </>;
    }
}
