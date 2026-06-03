import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import GameStateComponentProps from "../GameStateComponentProps";
import renderChildGameState from "../../utils/renderChildGameState";
import React from "react";
import Col from "react-bootstrap/Col";
import RodrikTheReaderAbilityGameState
    from "../../../common/ingame-game-state/action-game-state/resolve-march-order-game-state/combat-game-state/post-combat-game-state/after-winner-determination-game-state/rodrik-the-reader-ability-game-state/RodrikTheReaderAbilityGameState";
import SelectWesterosCardGameState
    from "../../../common/ingame-game-state/select-westeros-card-game-state/SelectWesterosCardGameState";
import SelectWesterosCardComponent from "../SelectWesterosCardComponent";
import SimpleChoiceGameState from "../../../common/ingame-game-state/simple-choice-game-state/SimpleChoiceGameState";
import SimpleChoiceComponent from "../SimpleChoiceComponent";

@observer
export default class RodrikTheReaderAbilityComponent extends Component<GameStateComponentProps<RodrikTheReaderAbilityGameState>> {
    render(): ReactNode {
        return (
            <>
                <Col xs={12} className="text-center">
                    <b>读书人罗德里克：</b><b>{this.props.gameState.childGameState.house.name}</b>家族可以在任意韦斯特洛牌组中搜索一张牌，将所选牌面朝下放置到牌组顶部。
                </Col>
                {renderChildGameState(this.props, [
                    [SimpleChoiceGameState, SimpleChoiceComponent],
                    [SelectWesterosCardGameState, SelectWesterosCardComponent]
                ])}
            </>
        );
    }
}
