import { observer } from "mobx-react";
import { Component, ReactNode } from "react";
import * as React from "react";
import { Col, OverlayTrigger, Row, Tooltip } from "react-bootstrap";
import IngameGameState from "../common/ingame-game-state/IngameGameState";
import Game from "../common/ingame-game-state/game-data-structure/Game";
import { specialObjectiveCards, objectiveCards } from "../common/ingame-game-state/game-data-structure/static-data-structure/objectiveCards";
import ObjectiveCardComponent from "./game-state-panel/utils/ObjectiveCardComponent";
import GameClient from "./GameClient";
import _ from "lodash";
import Player from "../common/ingame-game-state/Player";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookReader, faQuestionCircle } from "@fortawesome/free-solid-svg-icons";
import { OverlayChildren } from "react-bootstrap/esm/Overlay";

interface ObjectivesInfoComponentProps {
    ingame: IngameGameState;
    gameClient: GameClient;
}

@observer
export default class ObjectivesInfoComponent extends Component<ObjectivesInfoComponentProps> {
    get ingame(): IngameGameState {
        return this.props.ingame;
    }

    get game(): Game {
        return this.props.ingame.game;
    }

    get authenticatedPlayer(): Player | null {
        return this.props.gameClient.authenticatedPlayer;
    }

    render(): ReactNode {
        const allCompletedObjectives = _.flatMap(this.game.houses.values, h => h.completedObjectives);
        const playersSecretObjectives = this.authenticatedPlayer ? this.authenticatedPlayer.house.secretObjectives : [];
        const allAvailableObjectives = _.sortBy(_.without(objectiveCards.values, ...allCompletedObjectives, ...playersSecretObjectives), oc => oc.name);
        return <Col xs={12} className="h-100">
            {playersSecretObjectives.length > 0 && <Row className="justify-content-center">
                <Col xs={12}><h5 className="mb-0 text-center">Your Secret Objectives</h5></Col>
                {playersSecretObjectives.map(oc =>
                    <Col xs="auto" key={`secret-objective_${oc.id}`}>
                        <ObjectiveCardComponent
                            objectiveCard={oc}
                            size="medium"
                        />
                    </Col>)}
            </Row>}
            <Row className="justify-content-center mt-4">
                <Col xs={12}><h5 className="mb-0 text-center">All Special Objectives</h5></Col>
                {specialObjectiveCards.values.map(oc =>
                    <Col xs="auto" key={`special-objective_${oc.id}`}>
                        <ObjectiveCardComponent
                            objectiveCard={oc}
                            size="smedium"
                        />
                    </Col>)}
            </Row>
            {this.game.houses.values.filter(h => h.completedObjectives.length > 0).map(h =>
            <Row className="justify-content-center mt-4" key={`completed-objectives_${h.id}`}>
                <Col xs={12}><h5 className="mb-0 text-center">{h.name}&apos;s Completed Objectives</h5></Col>
                {h.completedObjectives.map(oc =>
                    <Col xs="auto" key={`completed-objective_${h.id}_${oc.id}`}>
                        <ObjectiveCardComponent
                            objectiveCard={oc}
                            size="tiny"
                        />
                    </Col>)}
            </Row>)}
            <Row className="justify-content-center mt-4">
                <Col xs={12}><h5 className="mb-0 text-center">{this.authenticatedPlayer || allCompletedObjectives.length > 0 ? "Remaining Objectives" : "All Objectives"}</h5></Col>
                {allAvailableObjectives.map(oc =>
                    <Col xs="auto" key={`all-objectives_${oc.id}`}>
                        <ObjectiveCardComponent
                            objectiveCard={oc}
                            size="tiny"
                        />
                    </Col>)}
            </Row>
            <Row className="justify-content-center mt-4 clickable">
                <Col xs={12}>
                    <OverlayTrigger overlay={this.renderRulesTooltip()}
                        trigger="click"
                        rootClose
                        placement="auto">
                            <h5 className="mb-0 text-center">
                                <FontAwesomeIcon
                                    style={{ fontSize: "1.25rem" }}
                                    icon={faBookReader} />
                                <span className="px-2">Rules</span>
                                <FontAwesomeIcon
                                    style={{ fontSize: "1.25rem" }}
                                    icon={faQuestionCircle} />
                            </h5>
                    </OverlayTrigger>
                </Col>
            </Row>
        </Col>;
    }

    renderRulesTooltip(): OverlayChildren {
        return <Tooltip id="affc-rules-tooltip" className="tooltip-w-100">
            <h5 className="text-center">目标卡</h5>
            《群鸦的盛宴》场景引入了玩家获得胜利点的新方式。<br/>
            玩家不再使用胜利轨道记录控制的城堡和要塞数量。<br/>
            取而代之，每位玩家通过完成目标卡上描述的目标在胜利轨道上前进，<br/>
            目标是第一个也是唯一一个到达第7格的玩家。
            <br/><br/>
            <h5 className="text-center">得分与补给</h5>
            每个行动阶段结束后，玩家执行以下附加步骤：<br/>
            <ol className="mb-0 mt-1">
                <li><b>更新补给：</b>按回合顺序，所有玩家更新补给等级（如同在核心游戏中解决"补给"韦斯特洛卡），然后调整军队。</li>
                <li><b>评分特殊目标：</b>每轮此步骤中，每位玩家可选择评分其特殊目标卡（若满足所述条件），胜利点令牌前进一格。</li>
                <li><b>评分其他目标：</b>按回合顺序，每位玩家可从目标手牌中选择一张目标卡进行评分（若满足所述条件），将已评分卡面朝上放置在其游玩区域，胜利点令牌前进与该卡上家族标志旁数字相等的格数。已评分目标卡在游戏剩余时间内保持面朝上。<br/>注意，与特殊目标卡不同，这些卡每张只能评分一次。</li>
                <li><b>抽取目标卡：</b>目标手牌不足3张的玩家抽取1张新目标卡加入手牌。</li>
            </ol>
            <br/>
            <h5 className="text-center">赢得游戏</h5>
            抽取目标卡步骤后，若任一玩家占据胜利轨道第7格，该玩家赢得游戏。<br/>
            若此时两名或更多玩家同时占据第7格，控制更多陆地区域的并列玩家获胜。<br/>
            若仍有平局，铁王座影响力轨道排名最高的并列玩家获胜。
            <br/><br/>
            <h5 className="text-center">常见问题</h5>
            <i>问：在《群鸦的盛宴》中，第10轮结束时的平局裁决规则是什么？</i><br/>
            答：若第10轮结束时没有玩家达到7个胜利点，在铁王座排名最高的胜利点最多的玩家获胜。
        </Tooltip>;
    }
}