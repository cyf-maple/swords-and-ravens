import {observer} from "mobx-react";
import {Component, ReactNode} from "react";
import React from "react";
import ResolveRetreatGameState
    from "../../common/ingame-game-state/action-game-state/resolve-march-order-game-state/combat-game-state/post-combat-game-state/resolve-retreat-game-state/ResolveRetreatGameState";
import SelectRegionComponent from "./SelectRegionComponent";
import GameStateComponentProps from "./GameStateComponentProps";
import renderChildGameState from "../utils/renderChildGameState";
import SelectRegionGameState from "../../common/ingame-game-state/select-region-game-state/SelectRegionGameState";
import SelectUnitsGameState from "../../common/ingame-game-state/select-units-game-state/SelectUnitsGameState";
import SelectUnitsComponent from "./SelectUnitsComponent";
import Col from "react-bootstrap/Col";
import {observable} from "mobx";
import Region from "../../common/ingame-game-state/game-data-structure/Region";

@observer
export default class ResolveRetreatComponent extends Component<GameStateComponentProps<ResolveRetreatGameState>> {

    @observable selectRegionComponent: SelectRegionComponent;

    render(): ReactNode {
        const unitCountToBeDestroyed = (this.selectRegionComponent && this.selectRegionComponent.selectedRegion)
            ? this.getUnitCountToBeDestroyedByRetreatTo(this.selectRegionComponent.selectedRegion)
            : 0;
        return (
            <>
                {this.props.gameState.childGameState instanceof SelectRegionGameState ? (
                    <>
                        <Col xs={12} className="text-center">
                            <b>{this.props.gameState.childGameState.house.name}</b>家族必须为败军选择撤退地点。
                        </Col>
                        {unitCountToBeDestroyed > 0 && this.selectRegionComponent && this.selectRegionComponent.selectedRegion && (
                            <Col xs={12} className="text-center">
                                撤退至 <b>{this.selectRegionComponent.selectedRegion.name}</b> 将摧毁 <b>{unitCountToBeDestroyed}</b> 支单位。
                            </Col>
                        )}
                    </>
                ) : this.props.gameState.childGameState instanceof SelectUnitsGameState ? (
                    <Col xs={12} className="text-center">
                        <b>{this.props.gameState.childGameState.house.name}</b>家族必须选择
                        <b>{this.props.gameState.childGameState.count}</b>支单位作为伤亡，剩余单位撤退至 <b>{this.props.gameState.retreatRegion?.name ?? "未知"}</b>。
                    </Col>
                ) : null}
                {renderChildGameState(this.props, [
                    [SelectRegionGameState, SelectRegionComponent],
                    [SelectUnitsGameState, SelectUnitsComponent]
                ], c => c instanceof SelectRegionComponent ? this.selectRegionComponent = c : null)}
            </>
        );
    }

    getUnitCountToBeDestroyedByRetreatTo(region: Region): number {
        return this.props.gameState.getCasualtiesOfRetreatRegion(region);
    }
}
