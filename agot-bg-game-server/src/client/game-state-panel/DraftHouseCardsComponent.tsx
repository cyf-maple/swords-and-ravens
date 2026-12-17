import { Component, ReactNode } from "react";
import * as React from "react";
import { observer } from "mobx-react";
import renderChildGameState from "../utils/renderChildGameState";
import GameStateComponentProps from "./GameStateComponentProps";
import Row from "react-bootstrap/Row";
import DraftHouseCardsGameState, {
  DraftStep,
} from "../../common/ingame-game-state/draft-game-state/draft-house-cards-game-state/DraftHouseCardsGameState";
import SelectHouseCardGameState from "../../common/ingame-game-state/select-house-card-game-state/SelectHouseCardGameState";
import SelectHouseCardComponent from "./SelectHouseCardComponent";
import Player from "../../common/ingame-game-state/Player";
import { Col } from "react-bootstrap";
import HouseCardComponent from "./utils/HouseCardComponent";
import House from "../../common/ingame-game-state/game-data-structure/House";
import SimpleChoiceGameState from "../../common/ingame-game-state/simple-choice-game-state/SimpleChoiceGameState";
import SimpleChoiceComponent from "./SimpleChoiceComponent";
import _ from "lodash";
import { observable } from "mobx";
import joinReactNodes from "../utils/joinReactNodes";

@observer
export default class DraftHouseCardsComponent extends Component<
  GameStateComponentProps<DraftHouseCardsGameState>
> {
  @observable nameFilter = "";
  get house(): House {
    return this.props.gameState.childGameState.house;
  }

  get player(): Player | null {
    return this.props.gameClient.authenticatedPlayer;
  }

  get doesControlHouse(): boolean {
    return this.props.gameClient.doesControlHouse(this.house);
  }

  get draftStep(): DraftStep {
    return this.props.gameState.draftStep;
  }

  render(): ReactNode {
    const showCardsPreview =
      this.player &&
      (!this.doesControlHouse || this.draftStep == DraftStep.DECIDE);
    const availableCards =
      this.player && showCardsPreview
        ? this.props.gameState.getFilteredHouseCardsForHouse(this.player.house)
        : [];
    const remainingCardsForSpectators = !this.player
      ? _.sortBy(
          this.props.gameState.ingame.game.draftPool.values,
          (hc) => -hc.combatStrength,
          (hc) => hc.houseId,
        )
      : [];
    return (
      this.props.gameState.currentColumnIndex > -1 &&
      this.props.gameState.currentRowIndex > -1 && (
        <>
          <Row className="mt-1 mb-3 justify-content-center">
            {this.draftStep == DraftStep.DECIDE ? (
              <div className="text-center">
                {" "}
                <b style={{ color: this.house.color }}>{this.house.name}</b>{" "}
                须选择获取家族卡或影响力轨道上的位置。
              </div>
            ) : this.draftStep == DraftStep.HOUSE_CARD ? (
              <div className="text-center">
                {" "}
                <b style={{ color: this.house.color }}>{this.house.name}</b>{" "}
                须选择一张家族卡。
              </div>
            ) : this.draftStep == DraftStep.INFLUENCE_TRACK ? (
              <div className="text-center">
                {" "}
                <b style={{ color: this.house.color }}>{this.house.name}</b>{" "}
                须选择一条影响力轨道。
              </div>
            ) : (
              <></>
            )}
          </Row>
          <Row>
            <small>
              <b>注意</b>：所有家族卡均按通用规则生效。
              <br />
              提到特定家族的能力（如萨拉多·桑恩）适用于你使用的任意家族。
              <br />
              提到特定人物时，按你手中战斗力相同的角色处理（例如臭佬所指的人物可换为任意战力为 3 的角色）。
              <br />
              提到首都时，均指你所属家族的本土（例如小指头）。
            </small>
            <p className="mt-2">
              接下来依次行动的家族：{" "}
              {joinReactNodes(
                this.props.gameState.getNextHouses().map((h, i) => (
                  <b key={`next-house_${h.id}_${i}`} style={{ color: h.color }}>
                    {h.name}
                  </b>
                )),
                ", ",
              )}
            </p>
          </Row>
          {this.doesControlHouse && (
            <Row>
              {renderChildGameState(this.props, [
                [SelectHouseCardGameState, SelectHouseCardComponent],
                [SimpleChoiceGameState, SimpleChoiceComponent],
              ])}
            </Row>
          )}
          {showCardsPreview && (
            <Row>
              <Col xs="12" className="text-center">
                下回合可从以下家族卡中选择一张：
              </Col>
              <Col xs="12">
                <Row className="justify-content-center mb-2">
                  <input
                    className="form-control"
                    placeholder="按家族卡名称或战斗力筛选"
                    type="text"
                    value={this.nameFilter}
                    onChange={(e) => (this.nameFilter = e.target.value)}
                    style={{ width: 300 }}
                  />
                </Row>
                <Row className="justify-content-center">
                  {this.props.gameState.getAllHouseCards().map(
                    (hc) =>
                      (this.nameFilter == "" ||
                        hc.name
                          .toLowerCase()
                          .includes(this.nameFilter.toLowerCase()) ||
                        hc.combatStrength
                          .toString()
                          .includes(this.nameFilter)) && (
                        <Col xs="auto" key={`draft_${hc.id}`}>
                          <HouseCardComponent
                            houseCard={hc}
                            size="small"
                            unavailable={!availableCards.includes(hc)}
                          />
                        </Col>
                      ),
                  )}
                </Row>
              </Col>
            </Row>
          )}
          {!this.player && (
            <Row>
              <Col xs="12" className="text-center">
                剩余的全部家族卡：
              </Col>
              <Col xs="12">
                <Row className="justify-content-center mb-2">
                  <input
                    className="form-control"
                    placeholder="按家族卡名称或战斗力筛选"
                    type="text"
                    value={this.nameFilter}
                    onChange={(e) => (this.nameFilter = e.target.value)}
                    style={{ width: 300 }}
                  />
                </Row>
                <Row className="justify-content-center">
                  {remainingCardsForSpectators.map(
                    (hc) =>
                      (this.nameFilter == "" ||
                        hc.name
                          .toLowerCase()
                          .includes(this.nameFilter.toLowerCase()) ||
                        hc.combatStrength
                          .toString()
                          .includes(this.nameFilter)) && (
                        <Col xs="auto" key={`draft-spectator_${hc.id}`}>
                          <HouseCardComponent houseCard={hc} size="small" />
                        </Col>
                      ),
                  )}
                </Row>
              </Col>
            </Row>
          )}
        </>
      )
    );
  }
}
