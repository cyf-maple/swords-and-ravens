import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import ResolveSingleRaidOrderGameState
    from "../../common/ingame-game-state/action-game-state/resolve-raid-order-game-state/resolve-single-raid-order-game-state/ResolveSingleRaidOrderGameState";
import GameStateComponentProps from "./GameStateComponentProps";
import React from "react";
import {observable} from "mobx";
import Region from "../../common/ingame-game-state/game-data-structure/Region";
import Button from "react-bootstrap/Button";
import * as _ from "lodash";
import RaidOrderType from "../../common/ingame-game-state/game-data-structure/order-types/RaidOrderType";
import Col from "react-bootstrap/Col";
import Row from "react-bootstrap/Row";
import {OrderOnMapProperties} from "../MapControls";
import PartialRecursive from "../../utils/PartialRecursive";
import RaidSupportOrderType from "../../common/ingame-game-state/game-data-structure/order-types/RaidSupportOrderType";
import House from "../../common/ingame-game-state/game-data-structure/House";

@observer
export default class ResolveSingleRaidOrderComponent extends Component<GameStateComponentProps<ResolveSingleRaidOrderGameState>> {
    @observable selectedOrderRegion: Region | null;
    @observable selectedTargetRegion: Region | null;

    modifyOrdersOnMapCallback: any;

    get house(): House {
        return this.props.gameState.house;
    }

    get orderInOrderRegion(): RaidOrderType | RaidSupportOrderType | null {
        if (!this.selectedOrderRegion) {
            return null;
        }

        return this.props.gameState.actionGameState.ordersOnBoard.get(this.selectedOrderRegion).type as RaidOrderType | RaidSupportOrderType;
    }

    render(): ReactNode {
        return (
            <>
                <Col xs={12} className="text-center">
                    <b>{this.house.name}</b>家族必须解决一枚突袭令牌。
                </Col>
                {this.props.gameClient.doesControlHouse(this.house) ? (
                    this.selectedOrderRegion == null ? (
                        <Col xs={12} className="text-center">
                            选择一枚突袭令牌来解决它。
                        </Col>
                    ) : (
                        <>
                            <Col xs={12} className="text-center">
                                <p>已选突袭令牌：<b>{this.selectedOrderRegion.name}</b></p>
                                {this.selectedTargetRegion == null ? (
                                    <>
                                        <p>点击目标令牌进行突袭，或点击<b>确认</b>以{this.orderInOrderRegion instanceof RaidSupportOrderType ? "将令牌用作支援+1令牌" : "移除您的突袭令牌"}。</p>
                                    </>
                                ) : (
                                    <>目标：{this.selectedTargetRegion.name}</>
                                )}
                            </Col>
                            <Col xs={12}>
                                <Row className="justify-content-center">
                                    <Col xs="auto">
                                        <Button type="button" variant="success" onClick={() => this.confirm()}>确认</Button>
                                    </Col>
                                    <Col xs="auto">
                                        <Button type="button" variant="danger" onClick={() => this.reset()}>重置</Button>
                                    </Col>
                                </Row>
                            </Col>
                        </>
                    )
                ) : (
                    <Col xs={12} className="text-center">
                        等待 {this.props.gameState.ingameGameState.getControllerOfHouse(this.house).house.name}...
                    </Col>
                )}
            </>
        );
    }

    confirm(): void {
        if (this.selectedOrderRegion) {
            if (!this.selectedTargetRegion) {
                if (!window.confirm("您确定不使用您的突袭令牌吗？")) {
                    return;
                }
            }

            this.props.gameState.resolveRaid(this.selectedOrderRegion, this.selectedTargetRegion);
            this.reset();
        }
    }

    reset(): void {
        this.selectedOrderRegion = null;
        this.selectedTargetRegion = null;
    }

    onOrderClick(r: Region, _orderType: RaidOrderType | RaidSupportOrderType | null): void {
        if (this.props.gameClient.doesControlHouse(this.house)) {
            if (this.selectedOrderRegion == null) {
                this.selectedOrderRegion = r;
            } else {
                this.selectedTargetRegion = r;
            }
        }
    }

    modifyOrdersOnMap(): [Region, PartialRecursive<OrderOnMapProperties>][] {
        if (this.props.gameClient.doesControlHouse(this.house)) {
            if (this.selectedOrderRegion == null || this.orderInOrderRegion == null) {
                // Highlight the Raid orders of the house
                return this.props.gameState.parentGameState.getRegionsWithRaidOrderOfHouse(this.house).map(([r, ot]) => [
                    r,
                    {highlight: {active: true}, onClick: () => this.onOrderClick(r, ot)}
                ])
            } else {
                // Highlight the possible raidable orders from the selected Raid order
                return this.props.gameState.getRaidableRegions(this.selectedOrderRegion, this.orderInOrderRegion).map(r => [
                    r,
                    {highlight: {active: true}, onClick: () => this.onOrderClick(r, null)}
                ])
            }
        }

        return [];
    }

    componentDidMount(): void {
        this.props.mapControls.modifyOrdersOnMap.push(this.modifyOrdersOnMapCallback = () => this.modifyOrdersOnMap());
    }

    componentWillUnmount(): void {
        _.pull(this.props.mapControls.modifyOrdersOnMap, this.modifyOrdersOnMapCallback);
    }
}
