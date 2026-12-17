import { Component, ReactNode } from "react";
import CancelledGameState from "../../common/cancelled-game-state/CancelledGameState";
import * as React from "react";
import { observer } from "mobx-react";
import GameStateComponentProps from "./GameStateComponentProps";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes } from "@fortawesome/free-solid-svg-icons/faTimes";

@observer
export default class IngameCancelledComponent extends Component<GameStateComponentProps<CancelledGameState>> {
    render(): ReactNode {
        return (
            <>
                <Row>
                    {this.props.gameState.ingame?.childGameStateBeforeCancellation ? (
                        <Col className="text-center">
                            <FontAwesomeIcon icon={faTimes} size="3x" /><br />
                            管理员已取消本局游戏。<br />
                            只有管理员可以恢复本局。
                        </Col>
                    ) : (
                        <Col className="text-center">
                            <FontAwesomeIcon icon={faTimes} size="3x" /><br />
                            本局游戏已投票取消。
                        </Col>
                    )}
                </Row>
            </>
        );
    }
}
