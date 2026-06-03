import { observer } from "mobx-react";
import { Component, ReactNode } from "react";
import * as React from "react";
import { Card, Col, OverlayTrigger, Row, Tooltip } from "react-bootstrap";
import IngameGameState from "../common/ingame-game-state/IngameGameState";
import IronBank from "../common/ingame-game-state/game-data-structure/IronBank";
import HouseNumberResultsComponent from "./HouseNumberResultsComponent";
import House from "../common/ingame-game-state/game-data-structure/House";
import preventOverflow from "@popperjs/core/lib/modifiers/preventOverflow";
import braavosInitialLoanCostReduceImage from "../../public/images/garrisons/braavos-initial-loan-cost-reduce.png"
import ironBankImage from "../../public/images/ironBank.jpg"
import { OverlayChildren } from "react-bootstrap/esm/Overlay";

interface IronBankInfosComponentProps {
    ingame: IngameGameState;
    ironBank: IronBank;
}

@observer
export default class IronBankInfosComponent extends Component<IronBankInfosComponentProps> {
    get isEssosMapUsed(): boolean {
        return this.props.ingame.entireGame.gameSettings.playerCount >= 8;
    }

    render(): ReactNode {
        const braavosController = this.props.ironBank.controllerOfBraavos;
        const interestCosts = this.props.ironBank.interestCostPerHouse;
        const backgroundOpacity = braavosController || interestCosts.length > 0 ? 0.7 : 1;
        return (
            <>
                <Card style={{ height: "100%" }} className="hover-weak-outline">
                    <Card.Img variant="top" src={ironBankImage} style={{opacity: backgroundOpacity, height: "100%", width: "auto"}}/>
                    <Card.ImgOverlay style={{ padding: 16, paddingBottom: 8 }} className="clickable-no-underline">
                        <OverlayTrigger
                            overlay={this.renderIronBankTooltip()}
                            placement="auto"
                            popperConfig={{ modifiers: [preventOverflow] }}
                            trigger="click"
                            rootClose
                        >
                            {this.renderIronBankInfos(braavosController, interestCosts)}
                        </OverlayTrigger>
                    </Card.ImgOverlay>
                </Card>
            </>
        );
    }

    renderIronBankInfos(braavosController: House | null, interestCosts: [House, number][]): JSX.Element {
        return <Row style={{ height: "100%" }} className="align-items-center">
            <Col xs={12}>
                {braavosController &&
                    <Row className="justify-content-center" style={{ marginBottom: 16 }}>
                        <OverlayTrigger
                            placement="auto"
                            overlay={<Tooltip id="braavos-controller-tooltip">布雷佛斯的控制者在贷款<b>初始费用</b>上获得<b>-1</b>优惠。</Tooltip>}
                            popperConfig={{ modifiers: [preventOverflow] }}>
                            <Row className="align-items-center justify-content-cener">
                                <Col xs="auto" className="p-1">
                                    <img src={braavosInitialLoanCostReduceImage} width={120} />
                                </Col>
                                <Col className="p-1">
                                    <h5 style={{ display: "inline" }}><b style={{marginLeft: "5px"}}>{braavosController.name}</b></h5>
                                </Col>
                            </Row>
                        </OverlayTrigger>
                    </Row>}
                {interestCosts.length > 0 &&
                    <Row className="justify-content-center">
                        <OverlayTrigger overlay={<Tooltip id="interests-costs-tooltip" className="tooltip-w-100">
                            韦斯特洛阶段开始时，所有拥有贷款的玩家<br/>
                            必须按回合顺序为每张贷款支付一枚权力令牌作为利息。<br/>
                            对于玩家无法支付的每枚令牌，瓦雷利亚钢剑持有者<br/>
                            将在地图任意位置摧毁该玩家的一支单位。<br/>
                            若玩家本身持有瓦雷利亚钢剑，<br/>
                            封邑轨道上排名次高的玩家将代为做出此选择。
                        </Tooltip>}
                            placement="auto"
                            popperConfig={{ modifiers: [preventOverflow] }}
                        >
                            <Col xs={12} className="py-1">
                                <h5 className="text-center">每轮利息</h5>
                            </Col>
                        </OverlayTrigger>
                        <Col xs="auto" className="py-0">
                            <HouseNumberResultsComponent results={interestCosts} keyPrefix="iron-bank-interests-costs" bold makeGreyjoyBlack />
                        </Col>
                    </Row>}
            </Col>
        </Row>;
    }

    renderIronBankTooltip(): OverlayChildren {
        return <Tooltip id="iron-bank-tooltip" className="scrollable-tooltip">
            <Row>
                <Col className="p-2 m-2">
                    <h4 className="text-center">布雷佛斯铁行</h4>
                    坐落于一处看似无法突破的北部海湾，自由城市布雷佛斯拥有<br/>
                    已知世界中最强大的机构之一：布雷佛斯铁行。<br/><br/>
                    <h5>购买贷款</h5>
                    铁行通过向韦斯特洛的领主们提供优惠银行贷款来提供服务。<br/>
                    每笔贷款允许领主购买对其事业有用的援助。<br/>
                    在<i>解决整固权力令牌</i>步骤中解决特殊铁行海洋令牌时，<br/>
                    玩家可以获取一笔贷款。<br/>
                    <i>铁行令牌可以被突袭，但不允许突袭玩家<br/>
                    窃取权力令牌（掠夺）。</i><br/><br/>
                    获取贷款时，玩家遵循以下步骤：<br/>
                    <ol className="mb-0 mt-1">
                        <li>玩家从铁行三个槽位中选择一张正面朝上的贷款。</li>
                        <li>玩家通过放弃数量等于该贷款卡当前槽位{this.isEssosMapUsed ? "上方" : "下方"}所示数值的可用权力令牌来支付贷款的<b>初始费用</b>。</li>
                        <li>玩家解决所选贷款的效果。<br/>
                        <i>（点击贷款牌组以查看所有贷款效果）</i></li>
                    </ol>
                    <br/>
                    <h5>支付利息</h5>
                    铁行这一伟大机构的精明放贷者不会轻易宽恕债务。<br/>
                    购买贷款后，家族必须在游戏剩余时间内向铁行支付利息。<br/>
                    在韦斯特洛阶段开始时，按回合顺序，每个拥有贷款的玩家<br/>
                    必须为其购买的每笔贷款放弃一枚可用权力令牌。<br/>
                    若该玩家无法放弃所需数量的权力令牌，对于每缺少的权力令牌，<br/>
                    持有瓦雷利亚钢剑的玩家在地图任意位置选择并摧毁该玩家的一支单位。<br/>
                    若无法支付利息的玩家本身持有钢剑，<br/>
                    则封邑轨道上的次高玩家代为做出此选择。<br/>
                    {this.isEssosMapUsed &&
                    <>
                        <br/>
                        <h5>控制布雷佛斯</h5>
                        虽非易事，但通过控制铁行所在城市，<br/>
                        可以在与铁行谈判中占据主动。第一个击败布雷佛斯<br/>
                        5强度中立势力令牌的玩家将该令牌面朝下放置在自己面前。<br/>
                        持有此令牌时，玩家在贷款<b>初始费用</b>上获得<b>–1</b>优惠<br/>
                        （但不适用于利息）。<br/>
                        若另一名玩家控制布雷佛斯，他们立即获得布雷佛斯中立势力令牌。
                    </>}
                </Col>
            </Row>
        </Tooltip>;
    }
}