import { Component, ReactNode } from "react";
import React from "react";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import IngameGameState, {
  ReplacementReason,
} from "../common/ingame-game-state/IngameGameState";
import {
  GameLogData,
  PlayerActionType,
} from "../common/ingame-game-state/game-data-structure/GameLog";
import Game from "../common/ingame-game-state/game-data-structure/Game";
import House from "../common/ingame-game-state/game-data-structure/House";
import unitTypes from "../common/ingame-game-state/game-data-structure/unitTypes";
import World from "../common/ingame-game-state/game-data-structure/World";
import UnitType from "../common/ingame-game-state/game-data-structure/UnitType";
import Region from "../common/ingame-game-state/game-data-structure/Region";
import { westerosCardTypes } from "../common/ingame-game-state/game-data-structure/westeros-card/westerosCardTypes";
import { observer } from "mobx-react";
import WildlingCardComponent from "./game-state-panel/utils/WildlingCardComponent";
import WildlingCard from "../common/ingame-game-state/game-data-structure/wildling-card/WildlingCard";
import WesterosCardComponent from "./game-state-panel/utils/WesterosCardComponent";
import _ from "lodash";
import joinReactNodes from "./utils/joinReactNodes";
import orders from "../common/ingame-game-state/game-data-structure/orders";
import CombatInfoComponent from "./CombatInfoComponent";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import User from "../server/User";
import BetterMap from "../utils/BetterMap";
import { tidesOfBattleCards } from "../common/ingame-game-state/game-data-structure/static-data-structure/tidesOfBattleCards";
import HouseNumberResultsComponent from "./HouseNumberResultsComponent";
import { preventOverflow } from "@popperjs/core";
import loanCardTypes from "../common/ingame-game-state/game-data-structure/loan-card/loanCardTypes";
import orderTypes from "../common/ingame-game-state/game-data-structure/order-types/orderTypes";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFastForward } from "@fortawesome/free-solid-svg-icons";
import LoanCardComponent from "./game-state-panel/utils/LoanCardComponent";
import { objectiveCards } from "../common/ingame-game-state/game-data-structure/static-data-structure/objectiveCards";
import ObjectiveCardComponent from "./game-state-panel/utils/ObjectiveCardComponent";
import { ObjectiveCard } from "../common/ingame-game-state/game-data-structure/static-data-structure/ObjectiveCard";
import crossedSwordsImage from "../../public/images/icons/crossed-swords.svg";
import mammothImage from "../../public/images/icons/mammoth.svg";
import getUserLinkOrLabel from "./utils/getIngameUserLinkOrLabel";
import GameClient from "./GameClient";
import GameLogManager, {
  ticksToTime,
  timeToTicks,
} from "../common/ingame-game-state/game-data-structure/GameLogManager";
import { secondsToString } from "./utils/secondsToString";
import SimpleInfluenceIconComponent from "./game-state-panel/utils/SimpleInfluenceIconComponent";
import orderImages from "./orderImages";
import presentImage from "../../public/images/icons/present.svg";
import HouseCardComponent from "./game-state-panel/utils/HouseCardComponent";
import allKnownHouseCards from "./utils/houseCardHelper";
import classNames from "classnames";
import GameReplayManager from "./game-replay/GameReplayManager";

const fogOfWarPlaceholder = "a region";

interface GameLogListComponentProps {
  ingameGameState: IngameGameState;
  gameClient: GameClient;
  currentlyViewed: boolean;
  scrollToLog?: number;
}

@observer
export default class GameLogListComponent extends Component<GameLogListComponentProps> {
  private allHouseCards = allKnownHouseCards;
  allHouseCardsByAbilityId = new BetterMap(
    this.allHouseCards.values
      .filter((hc) => hc.ability != null)
      .map((hc) => [hc.ability?.id ?? "ability-never-null-here", hc]),
  );

  currentRound = 0;

  get ingame(): IngameGameState {
    return this.props.ingameGameState;
  }

  get game(): Game {
    return this.ingame.game;
  }

  get world(): World {
    return this.game.world;
  }

  get logManager(): GameLogManager {
    return this.ingame.gameLogManager;
  }

  get replayManager(): GameReplayManager {
    return this.ingame.replayManager;
  }

  get fogOfWar(): boolean {
    return !this.ingame.isEndedOrCancelled && this.ingame.fogOfWar;
  }

  render(): ReactNode {
    const lastSeenLogTicks = this.props.gameClient.authenticatedUser
      ? this.logManager.lastSeenLogTimes.tryGet(
          this.props.gameClient.authenticatedUser,
          null,
        )
      : null;

    const lastSeenLogTime = lastSeenLogTicks
      ? ticksToTime(lastSeenLogTicks)
      : null;

    this.currentRound = 0;

    const highlightLog = (i: number): boolean => {
      return this.replayManager.isReplayMode
        ? i == this.replayManager.selectedLogIndex
        : this.replayManager.isModifyingGameLogUI(this.logManager.logs[i].data);
    };

    return this.logManager.logs.map((l, i) => (
      <div key={`log_${i}`}>
        {lastSeenLogTime == null && i == 0 && (
          <Row className="justify-content-center align-items-center">
            <Col xs={true}>
              <hr className="red" />
            </Col>
            <Col xs="auto" style={{ color: "red" }}>
              <h6>新日志条目</h6>
            </Col>
            <Col xs={true}>
              <hr className="red" />
            </Col>
          </Row>
        )}
        <Row>
          <Col xs="auto" className="text-muted px-0 ml-2">
            <OverlayTrigger
              placement="auto"
              overlay={
                <Tooltip id={"log-date-" + l.time.getUTCMilliseconds()}>
                  {l.time.toLocaleString()}
                </Tooltip>
              }
              popperConfig={{ modifiers: [preventOverflow] }}
            >
              <small>
                {l.time.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })}
              </small>
            </OverlayTrigger>
          </Col>
          {l.resolvedAutomatically && (
            <Col xs="auto">
              <OverlayTrigger
                overlay={
                  <Tooltip id="logs-tooltip">
                    此操作已自动处理。
                  </Tooltip>
                }
                placement="auto"
                popperConfig={{ modifiers: [preventOverflow] }}
              >
                <span>
                  <FontAwesomeIcon
                    style={{ color: "white" }}
                    icon={faFastForward}
                  />
                </span>
              </OverlayTrigger>
            </Col>
          )}
          <Col className="mr-2">
            <div
              id={`game-log-content-${i}`}
              className={classNames("game-log-content", {
                "highlight-log": highlightLog(i),
                "clickable-no-underline": this.replayManager.isReplayMode,
              })}
              onClick={() => {
                if (this.replayManager.isReplayMode) {
                  this.onLogClick(i);
                } else if (highlightLog(i)) {
                  this.onLogClick(i);
                }
              }}
            >
              {this.renderGameLogData(l.data, this.currentRound)}
            </div>
          </Col>
        </Row>
        {lastSeenLogTime &&
          i + 1 < this.logManager.logs.length &&
          this.logManager.logs[i].time <= lastSeenLogTime &&
          this.logManager.logs[i + 1].time > lastSeenLogTime && (
            <Row className="justify-content-center align-items-center">
              <Col xs={true}>
                <hr className="red" />
              </Col>
              <Col xs="auto" style={{ color: "red" }}>
                <h6>新日志条目</h6>
              </Col>
              <Col xs={true}>
                <hr className="red" />
              </Col>
            </Row>
          )}
      </div>
    ));
  }

  onLogClick(i: number): void {
    this.replayManager.selectLog(i);
  }

  renderGameLogData(data: GameLogData, currentRound: number): ReactNode {
    switch (data.type) {
      case "player-action": {
        const house = this.game.houses.get(data.house);
        const forHouses = data.forHouses
          ? data.forHouses.map((hid) => this.game.houses.get(hid))
          : null;
        let text: string;

        switch (data.action) {
          case PlayerActionType.ORDERS_PLACED:
            text = "已下达了令牌";
            break;
          case PlayerActionType.BID_MADE:
            text = "已完成出价";
            break;
          case PlayerActionType.HOUSE_CARD_CHOSEN:
            text = "已选择家族卡";
            break;
          default:
            text = "收到无效的玩家操作类型";
            break;
        }
        return (
          <p>
            <b>{house.name}</b>家族{text}
            {forHouses ? (
              <>
                {" "}
                代替{" "}
                {forHouses.length == 1 ? (
                  <>
                    附庸家族{" "}
                    <b key={`for_vassal_house_${forHouses[0].id}`}>
                      {forHouses[0].name}
                    </b>
                  </>
                ) : (
                  joinReactNodes(
                    forHouses.map((h) => (
                      <b key={`for_vassal_house_${h.id}`}>{h.name}</b>
                    )),
                    "、",
                  )
                )}
              </>
            ) : (
              <></>
            )}
            。
          </p>
        );
      }
      case "user-house-assignments":
        const assignments = data.assignments.map(([houseId, userId]) => [
          this.game.houses.get(houseId),
          this.ingame.entireGame.users.get(userId),
        ]) as [House, User][];
        return (
          <>
            <div id="gamelog-round-0" className="text-center mb-4">
              <h4>{assignments.length}王之战已开始！</h4>
            </div>
            {assignments.map(([house, user]) => (
              <p key={`${house.id}_${user.id}`}>
                {this.renderHouseName(house)}由{" "}
                <b>{getUserLinkOrLabel(user)}</b>控制。
              </p>
            ))}
          </>
        );
      case "turn-begin":
        this.currentRound = data.turn;
        return (
          <Row className="justify-content-center">
            <Col xs={true}>
              <hr />
            </Col>
            <Col xs="auto">
              <h3 id={`gamelog-round-${data.turn}`}>
                第 <b>{data.turn}</b> 轮
              </h3>
            </Col>
            <Col xs={true}>
              <hr />
            </Col>
          </Row>
        );

      case "support-declared":
        const supporter = this.game.houses.get(data.supporter);
        const supported = data.supported
          ? this.game.houses.get(data.supported)
          : null;
        if (supported) {
          return (
            <p>
              <b>{supporter.name}</b>家族支援了<b>{supported.name}</b>家族。
            </p>
          );
        } else {
          return (
            <p>
              <b>{supporter.name}</b>家族没有支援任何人。
            </p>
          );
        }

      case "support-refused": {
        const house = this.game.houses.get(data.house);
        const from = data.from ? this.game.houses.get(data.from) : null;
        return (
          <p>
            <b>{house.name}</b>家族选择拒绝{from == null ? "全部" : ""}所收到的支援
            {from ? (
              <>
                {" "}
                来自<b>{from.name}</b>家族
              </>
            ) : null}
            。
          </p>
        );
      }

      case "attack":
        const attacker = this.game.houses.get(data.attacker);
        // A "null" for "attacked" means it was an attack against a neutral force
        const attacked = data.attacked
          ? this.game.houses.get(data.attacked)
          : null;
        const attackingRegion = this.game.world.regions.get(
          data.attackingRegion,
        );
        const attackedRegion = this.game.world.regions.get(data.attackedRegion);
        const army = data.units.map((utid) => unitTypes.get(utid));
        const orderImgUrl = data.orderType
          ? orderImages.get(data.orderType)
          : null;

        return (
          <Row className="align-items-center">
            {orderImgUrl && (
              <Col xs="auto">
                <img src={orderImgUrl} width="42px" />
              </Col>
            )}
            <Col xs="auto">
              <img src={crossedSwordsImage} width="32px" />
            </Col>
            <Col>
              <b>{attacker.name}</b>家族从<b>{attackingRegion.name}</b>进攻了{" "}
              {attacked ? (
                <>
                  <b>{attacked.name}</b>家族
                </>
              ) : (
                <>
                  <b>中立势力</b>
                </>
              )}{" "}
              的<b>{attackedRegion.name}</b>，带领了{" "}
              <>
                {joinReactNodes(
                  army.map((ut, i) => (
                    <b key={`attack_${ut.id}_${i}`}>{ut.name}</b>
                  )),
                  "、",
                )}
              </>
              。
            </Col>
          </Row>
        );

      case "march-resolved": {
        const house = this.game.houses.get(data.house);

        if (this.fogOfWar) {
          return (
            <Row className="align-items-center">
              <Col>
                <p>
                  <b>{house.name}</b>家族执行了<b>进军</b>令牌。
                </p>
              </Col>
            </Row>
          );
        }

        const startingRegion = this.world.regions.get(data.startingRegion);
        const moves: [Region, UnitType[]][] = data.moves.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]);
        const orderImgUrl = data.orderType
          ? orderImages.get(data.orderType)
          : null;

        return (
          <Row className="align-items-center">
            {orderImgUrl && (
              <Col xs="auto">
                <img src={orderImgUrl} width="42px" />
              </Col>
            )}
            <Col>
              {moves.length > 0 ? (
                <>
                  <p>
                    <b>{house.name}</b>家族从<b>{startingRegion.name}</b>进军：
                  </p>
                  <ul>
                    {moves.map(([region, unitTypes]) => (
                      <li key={`march-resolved_${region.id}`}>
                        {joinReactNodes(
                          unitTypes.map((ut, i) => (
                            <b key={`march_${region.id}_${ut.id}_${i}`}>
                              {ut.name}
                            </b>
                          )),
                          "、",
                        )}{" "}
                        至<b>{region.name}</b>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p>
                    <b>{house.name}</b>家族移除了在<b>{startingRegion.name}</b>的进军令牌。
                  </p>
                </>
              )}
            </Col>
          </Row>
        );
      }
      case "leave-power-token-choice": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);

        return (
          <p>
            <b>{house.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>
            {data.leftPowerToken ? <>留下了一枚</> : <><b>没有</b>留下</>}权力&nbsp;令牌。
          </p>
        );
      }
      case "westeros-card-executed":
        const westerosCardType = westerosCardTypes.get(data.westerosCardType);

        return (
          <>
            <Row className="justify-content-center">
              <Col xs="auto">
                <WesterosCardComponent
                  cardType={westerosCardType}
                  size="medium"
                  tooltip={true}
                  westerosDeckI={data.westerosDeckI}
                  showTitle={true}
                />
              </Col>
            </Row>
          </>
        );

      case "westeros-cards-drawn":
        const drawnWesterosCardTypes = data.westerosCardTypes.map((wctid) =>
          westerosCardTypes.get(wctid),
        );

        return (
          <>
            <p>韦斯特洛卡已抽取：</p>
            <Row className="justify-content-around">
              {drawnWesterosCardTypes.map((wct, i) => (
                <Col xs="auto" key={`${wct.id}_${i}`}>
                  <WesterosCardComponent
                    cardType={wct}
                    size="small"
                    tooltip={true}
                    westerosDeckI={
                      !data.revealAndResolveTop3WesterosDeck4Cards ? i : 3
                    }
                    showTitle={true}
                  />
                </Col>
              ))}
            </Row>
            {data.addedWildlingStrength > 0 && (
              <p style={{ marginTop: "1.0em" }}>
                野人威胁增加了 {data.addedWildlingStrength}
              </p>
            )}
          </>
        );

      case "combat-result":
        const winner = this.game.houses.get(data.winner);
        const houseCombatDatas = data.stats.map((stat) => {
          const house = this.game.houses.get(stat.house);
          const houseCard =
            stat.houseCard != null
              ? this.allHouseCards.get(stat.houseCard)
              : null;
          const tidesOfBattleCard =
            stat.tidesOfBattleCard === undefined
              ? undefined
              : stat.tidesOfBattleCard != null
                ? tidesOfBattleCards.get(stat.tidesOfBattleCard)
                : null;

          return {
            ...stat,
            house,
            region: this.world.regions.get(stat.region),
            houseCard: houseCard,
            armyUnits: stat.armyUnits.map((ut) => unitTypes.get(ut)),
            woundedUnits: stat.woundedUnits.map((ut) => unitTypes.get(ut)),
            tidesOfBattleCard: tidesOfBattleCard,
            isWinner: house == winner,
          };
        });

        return (
          <>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <CombatInfoComponent housesCombatData={houseCombatDatas} />
            </div>
            <p className="text-center mt-4">
              <b style={{ color: winner.color, fontSize: "1.25rem" }}>
                {winner.name}
              </b>{" "}
              家族赢得了战斗！
            </p>
          </>
        );
      case "wildling-card-revealed":
        const wildlingCard = this.game.wildlingDeck.find(
          (wc) => wc.id == data.wildlingCard,
        ) as WildlingCard;

        return (
          <>
            <p>
              野人卡揭示：<b>{wildlingCard.type.name}</b>
            </p>
            <Row className="justify-content-center">
              <Col xs="auto">
                <WildlingCardComponent
                  cardType={wildlingCard.type}
                  size="medium"
                  tooltip
                />
              </Col>
            </Row>
          </>
        );
      case "wildling-bidding": {
        const bids = _.flatMap(
          data.results.map(([bid, hids]) =>
            hids.map(
              (hid) => [this.game.houses.get(hid), bid] as [House, number],
            ),
          ),
        );

        return (
          <>
            <p>
              野人威胁值为<b>{data.wildlingStrength}</b>时的野人出价结果：
            </p>
            <div className="mt-1">
              <HouseNumberResultsComponent
                results={bids}
                keyPrefix="wildlings-log"
              ></HouseNumberResultsComponent>
            </div>
            {data.nightsWatchVictory ? (
              <p className="text-center">
                <b>守夜人</b>获胜！
              </p>
            ) : (
              <p className="text-center">
                <b>野人</b>获胜！
              </p>
            )}
          </>
        );
      }
      case "lowest-bidder-chosen": {
        const lowestBidder = this.game.houses.get(data.lowestBidder);

        return (
          <p>
            <b>{lowestBidder.name}</b>家族被选为最低出价者。
          </p>
        );
      }
      case "highest-bidder-chosen":
        const highestBidder = this.game.houses.get(data.highestBidder);

        return (
          <p>
            <b>{highestBidder.name}</b>家族被选为最高出价者。
          </p>
        );

      case "player-mustered": {
        const house = this.game.houses.get(data.house);
        const musterings = data.musterings.map(
          ([originatingRegion, recruitments]) =>
            [
              this.game.world.regions.get(originatingRegion),
              recruitments.map(({ region, from, to }) => ({
                region: this.game.world.regions.get(region),
                from: from ? unitTypes.get(from) : null,
                to: unitTypes.get(to),
              })),
            ] as [
              Region,
              { region: Region; from: UnitType | null; to: UnitType }[],
            ],
        );

        return (
          <>
            {musterings.length == 0 && (
              <p>
                <b>{house.name}</b>家族没有征召任何部队。
              </p>
            )}
            {musterings.length > 0 && (
              <>
                {musterings.map(([originatingRegion, recruitments]) => (
                  <div key={`$mustering_${originatingRegion.id}`}>
                    <p>
                      <b>{house.name}</b>家族在{" "}
                      <b>
                        {this.fogOfWar
                          ? fogOfWarPlaceholder
                          : originatingRegion.name}
                      </b>
                      征召了部队。
                    </p>
                    {!this.fogOfWar && (
                      <ul>
                        {recruitments.map(({ region, from, to }, i) => (
                          <li key={"recruitment-" + region.id + "-" + i}>
                            {from ? (
                              <>
                                由<b>{from.name}</b>升级为<b>{to.name}</b>
                                {originatingRegion != region && (
                                  <>
                                    {" "}
                                    至{" "}
                                    <b>
                                      {this.fogOfWar
                                        ? fogOfWarPlaceholder
                                        : region.name}
                                    </b>
                                  </>
                                )}
                              </>
                            ) : (
                              <>
                                一个<b>{to.name}</b>
                                {originatingRegion != region && (
                                  <>
                                    {" "}
                                    至{" "}
                                    <b>
                                      {this.fogOfWar
                                        ? fogOfWarPlaceholder
                                        : region.name}
                                    </b>
                                  </>
                                )}
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </>
            )}
          </>
        );
      }
      case "winner-declared": {
        const winner = this.game.houses.get(data.winner);
        return (
          <h4 className="text-center">
            游戏已结束。
            <br />
            {this.renderHouseName(winner)}赢得了权力的游戏！
          </h4>
        );
      }
      case "raven-holder-wildling-card-put-bottom": {
        const house = this.game.houses.get(data.ravenHolder);

        return (
          <p>
            <b>{house.name}</b>家族，信使乌鸦令牌持有者，选择查看野人牌堆顶部的卡牌并将其移至牌堆底部。
          </p>
        );
      }
      case "raven-holder-wildling-card-put-top": {
        const house = this.game.houses.get(data.ravenHolder);

        return (
          <p>
            <b>{house.name}</b>家族，信使乌鸦令牌持有者，选择查看野人牌堆顶部的卡牌并将其留在牌堆顶部。
          </p>
        );
      }
      case "raven-holder-replace-order": {
        const house = this.game.houses.get(data.ravenHolder);
        const orderRegion = this.world.regions.get(data.region);
        const originalOrder = orders.get(data.originalOrder);
        const newOrder = orders.get(data.newOrder);

        return (
          <p>
            <b>{house.name}</b>家族，信使乌鸦令牌持有者，选择将{" "}
            <b>{this.fogOfWar ? "" : orderRegion.name}</b>中的
            <b>{this.fogOfWar ? "" : originalOrder.type.name}</b>令牌替换为{" "}
            <b>{this.fogOfWar ? "" : newOrder.type.name}</b>令牌。
          </p>
        );
      }
      case "raven-not-used": {
        const house = this.game.houses.get(data.ravenHolder);

        return (
          <p>
            <b>{house.name}</b>家族没有使用信使乌鸦令牌。
          </p>
        );
      }

      case "raid-done":
        const raider = this.game.houses.get(data.raider);
        const raiderRegion = this.world.regions.get(data.raiderRegion);
        const raidee = data.raidee ? this.game.houses.get(data.raidee) : null;
        const raidedRegion = data.raidedRegion
          ? this.world.regions.get(data.raidedRegion)
          : null;
        const orderRaided = data.orderRaided
          ? orders.get(data.orderRaided)
          : null;

        if (this.fogOfWar) {
          return (
            <p>
              <b>{raider.name}</b>家族执行了<b>突袭</b>令牌。
            </p>
          );
        }

        // Those 3 variables will always be all null or all non-null
        if (raidee && raidedRegion && orderRaided) {
          return (
            <>
              <p>
                <b>{raider.name}</b>家族从<b>{raiderRegion.name}</b>突袭了<b>{raidee.name}</b>
                家族在<b>{raidedRegion.name}</b>的<b>{orderRaided.type.name}令牌</b>。
              </p>
              {data.raiderGainedPowerToken && (
                <p>
                  <b>{raider.name}</b>家族从此次突袭中{data.raiderGainedPowerToken ? "获得了" : "没有获得"}权力&nbsp;令牌。
                </p>
              )}
              {data.raidedHouseLostPowerToken != null && (
                <p>
                  <b>{raidee.name}</b>家族从此次突袭中{data.raidedHouseLostPowerToken ? "失去了" : "没有失去"}权力&nbsp;令牌。
                </p>
              )}
            </>
          );
        } else {
          return (
            <p>
              <b>{raider.name}</b>家族从<b>{raiderRegion.name}</b>突袭了空区域。
            </p>
          );
        }

      case "a-throne-of-blades-choice": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族，铁王座令牌持有者，选择
            {data.choice == 0 ? (
              <>触发征召。</>
            ) : data.choice == 1 ? (
              <>触发补给。</>
            ) : (
              <>不触发任何事件。</>
            )}
          </p>
        );
      }
      case "the-burden-of-power-choice": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族，铁王座令牌持有者，选择
            {data.choice == 0 ? (
              <>将野人轨道重置为"0"位置。</>
            ) : (
              <>触发征召。</>
            )}
          </p>
        );
      }
      case "dark-wings-dark-words-choice": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族，信使乌鸦令牌持有者，选择
            {data.choice == 0 ? (
              <>触发王权争霸。</>
            ) : data.choice == 1 ? (
              <>触发权力的游戏。</>
            ) : (
              <>不触发任何事件。</>
            )}
          </p>
        );
      }
      case "put-to-the-sword-choice": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族，瓦雷利亚钢剑令牌持有者，选择
            {data.choice == 0 ? (
              <>
                {" "}
                在本规划阶段禁止使用<b>进军+1</b>令牌。
              </>
            ) : data.choice == 1 ? (
              <>
                {" "}
                在本规划阶段禁止使用<b>防御</b>令牌。
              </>
            ) : (
              <>不禁止任何令牌。</>
            )}
          </p>
        );
      }
      case "winter-is-coming":
        const drawnCardType = westerosCardTypes.get(data.drawnCardType);

        return (
          <p>
            <b>凛冬将至</b>：韦斯特洛牌组 {data.deckIndex + 1} 已洗牌，新抽到的韦斯特洛卡为{" "}
            <b>{drawnCardType.name}</b>。
          </p>
        );

      case "westeros-phase-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h4>
                <b>韦斯特洛阶段</b>
              </h4>
            </Col>
          </Row>
        );

      case "claim-vassals-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h5>
                <b>宣称附庸</b>
              </h5>
            </Col>
          </Row>
        );

      case "planning-phase-began":
        const content = <b>{data.forVassals && "附庸"}规划阶段</b>;
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              {data.forVassals ? <h5>{content}</h5> : <h4>{content}</h4>}
            </Col>
          </Row>
        );

      case "draft-house-cards-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h5>
                <b>起草家族卡</b>
              </h5>
            </Col>
          </Row>
        );

      case "house-card-picked": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);
        return (
          <p>
            <b>{house.name}</b>家族选取了<b>{houseCard.name}</b>。
          </p>
        );
      }

      case "house-cards-chosen": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>{house.name}</b>家族已选择了他们的家族卡。
          </p>
        );
      }

      case "action-phase-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h4>
                <b>行动阶段</b>
              </h4>
            </Col>
          </Row>
        );

      case "action-phase-resolve-raid-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h5>
                <b>处理突袭令牌</b>
              </h5>
            </Col>
          </Row>
        );

      case "action-phase-resolve-march-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h5>
                <b>处理进军令牌</b>
              </h5>
            </Col>
          </Row>
        );

      case "action-phase-resolve-consolidate-power-began":
        return (
          <Row className="justify-content-center">
            <Col xs="auto">
              <h5>
                <b>处理整固权力令牌</b>
              </h5>
            </Col>
          </Row>
        );

      case "combat-valyrian-sword-used": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族使用了<b>瓦雷利亚钢剑</b>
            {data.forNewTidesOfBattleCard
              ? "抽取一张新的战潮卡"
              : "将其战斗力提高了1"}
            。
          </p>
        );
      }
      case "combat-house-card-chosen":
        const houseCards = data.houseCards.map(([hid, hcid]) => {
          const house = this.game.houses.get(hid);
          const houseCard = this.allHouseCards.get(hcid);
          return [house, houseCard];
        });

        return (
          <ul>
            {houseCards.map(([h, hc]) => (
              <li key={`housecard-chosen_${h.id}_${hc.id}`}>
                <b>{h.name}</b>家族选择了<b>{hc.name}</b>
              </li>
            ))}
          </ul>
        );

      case "clash-of-kings-final-ordering":
        const finalOrder = data.finalOrder.map((hid) =>
          this.game.houses.get(hid),
        );

        return (
          <>
            <p>
              <b>{this.game.getNameInfluenceTrack(data.trackerI)}</b>轨道的最终顺序：
            </p>
            <Row className="mb-2 mt-1 ml-2">
              {finalOrder.map((h) => (
                <Col xs="auto" key={`cok_final_${data.trackerI}_${h.id}`}>
                  <SimpleInfluenceIconComponent house={h} />
                </Col>
              ))}
            </Row>
          </>
        );

      case "clash-of-kings-bidding-done": {
        const bids = _.flatMap(
          data.results.map(([bid, hids]) =>
            hids.map(
              (hid) => [this.game.houses.get(hid), bid] as [House, number],
            ),
          ),
        );
        const distributor = data.distributor
          ? this.game.houses.get(data.distributor)
          : null;

        return (
          <>
            {distributor != null ? (
              <p>
                <b>{distributor.name}</b>家族调整了<b>{this.game.getNameInfluenceTrack(data.trackerI)}</b>轨道的出价：
              </p>
            ) : (
              <p>
                各家族为<b>{this.game.getNameInfluenceTrack(data.trackerI)}</b>轨道竞标：
              </p>
            )}

            <Row className="mb-1 mt-2 ml-2">
              <HouseNumberResultsComponent
                results={bids}
                keyPrefix={`cok_${data.trackerI}`}
              />
            </Row>
          </>
        );
      }
      case "wildling-strength-trigger-wildlings-attack": {
        return (
          <Row className="align-items-center">
            <Col xs="auto">
              <img src={mammothImage} width="24px" />
            </Col>
            <Col>
              <b>野人威胁</b>达到了<b>{data.wildlingStrength}</b>，
              触发了<b>野人攻击</b>！
            </Col>
          </Row>
        );
      }
      case "consolidate-power-order-resolved": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        const countPowerToken = data.powerTokenCount;

        if (this.fogOfWar) {
          return (
            <p>
              <b>{house.name}</b>家族执行了<b>整固权力</b>令牌。
            </p>
          );
        }

        return (
          <p>
            <b>{house.name}</b>家族在<b>{region.name}</b>执行了{" "}
            <b>{data.starred && "特殊"}整固权力</b>令牌，获得了<b>{countPowerToken}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "armies-reconciled": {
        const house = this.game.houses.get(data.house);
        const armies = data.armies.map(
          ([rid, utids]) =>
            [
              this.world.regions.get(rid),
              utids.map((utid) => unitTypes.get(utid)),
            ] as [Region, UnitType[]],
        );

        return (
          <>
            <p>
              <b>{house.name}</b>家族通过以下方式调整了他们的军队：
            </p>
            <ul>
              {armies.map(([region, unitTypes]) => (
                <li key={`armies-reconciled_${region.id}`}>
                  在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>销毁了{" "}
                  {joinReactNodes(
                    unitTypes.map((ut, i) => (
                      <b key={`armies-reconciled_${region.id}_${ut.id}_${i}`}>
                        {ut.name}
                      </b>
                    )),
                    "、",
                  )}
                </li>
              ))}
            </ul>
          </>
        );
      }
      case "house-card-ability-not-used": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCardsByAbilityId.get(data.houseCard);

        return (
          <p>
            <b>{house.name}</b>家族没有使用<b>{houseCard.name}</b>的能力。
          </p>
        );
      }
      case "patchface-used": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const houseCard = this.allHouseCards.get(data.houseCard);
        return (
          <p>
            <b>Patchface</b>：<b>{house.name}</b>家族决定从<b>{affectedHouse.name}</b>家族弃置<b>{houseCard.name}</b>。
          </p>
        );
      }
      case "melisandre-dwd-used": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);
        return (
          <p>
            <b>Melisandre</b>：<b>{house.name}</b>家族弃置了{" "}
            <b>{houseCard.combatStrength}</b>枚权力令牌，将<b>{houseCard.name}</b>返回手中。
          </p>
        );
      }
      case "jon-snow-used": {
        const house = this.game.houses.get(data.house);
        let wilddlingStatus = "increase";
        if (data.wildlingsStrength < 0) {
          wilddlingStatus = "decrease";
        }
        return (
          <p>
            <b>Jon Snow</b>：<b>{house.name}</b>家族决定将野人轨道<b>{wilddlingStatus === "increase" ? "增加" : "减少"}</b>一格。
          </p>
        );
      }
      case "doran-used": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const influenceTrack = this.game.getNameInfluenceTrack(
          data.influenceTrack,
        );
        const skippedHouse = data.skippedHouse
          ? this.game.houses.get(data.skippedHouse)
          : null;

        const skippedAddition = skippedHouse ? (
          <>
            ，导致<b>{skippedHouse.name}</b>家族在<b>铁王座</b>轨道下次轮转前跳过其回合
          </>
        ) : null;

        return (
          <p>
            <b>Doran Martell</b>：<b>{house.name}</b>家族决定将<b>{affectedHouse.name}</b>家族移至<b>{influenceTrack}</b>轨道底部{skippedAddition}。
          </p>
        );
      }
      case "ser-gerris-drinkwater-used": {
        const house = this.game.houses.get(data.house);
        const influenceTrack = this.game.getNameInfluenceTrack(
          data.influenceTrack,
        );

        return (
          <p>
            <b>Ser Gerris Drinkwater</b>：<b>{house.name}</b>家族决定提升其在<b>{influenceTrack}</b>轨道上的位置。
          </p>
        );
      }
      case "reek-used": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>Reek</b>：<b>{house.name}</b>家族决定将<b>Reek</b>返回手中。
          </p>
        );
      }
      case "reek-returned-ramsay": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.returnedCardId);

        return (
          <p>
            <b>Reek</b>：<b>{house.name}</b>家族的<b>{houseCard.name}</b>已返回手中。
          </p>
        );
      }
      case "lysa-arryn-mod-used": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>Lysa Arryn</b>：<b>{house.name}</b>家族决定将<b>Lysa Arryn</b>返回手中。
          </p>
        );
      }
      case "qyburn-used": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);

        return (
          <p>
            <b>Qyburn</b>：<b>{house.name}</b>家族决定使用<b>{houseCard.name}</b>的战斗力<b>{houseCard.combatStrength}</b>。
            <div style={{ display: "flex", justifyContent: "center" }}>
              <HouseCardComponent houseCard={houseCard} size="small" />
            </div>
          </p>
        );
      }
      case "aeron-damphair-used": {
        const house = this.game.houses.get(data.house);
        const tokens = data.tokens;

        return (
          <p>
            <b>Aeron Damphair</b>：<b>{house.name}</b>家族决定将此卡的战斗力增加<b>{tokens}</b>点。
          </p>
        );
      }
      case "rodrik-the-reader-used": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>Rodrik the Reader</b>：<b>{house.name}</b>家族决定从韦斯特洛牌组<b>{data.westerosDeckI + 1}</b>中选择一张卡。
          </p>
        );
      }
      case "tyrion-lannister-choice-made": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const chooseToReplace = data.chooseToReplace;

        return (
          <p>
            <b>Tyrion Lannister</b>：<b>{house.name}</b>家族
            {chooseToReplace ? "迫使" : "没有迫使"}<b>{affectedHouse.name}</b>家族选择一张新的家族卡。
          </p>
        );
      }
      case "tyrion-lannister-house-card-replaced": {
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const newHouseCard = data.newHouseCard
          ? this.allHouseCards.get(data.newHouseCard)
          : null;

        return newHouseCard ? (
          <p>
            <b>{affectedHouse.name}</b>家族选择了<b>{newHouseCard.name}。</b>
          </p>
        ) : (
          <p>
            <b>{affectedHouse.name}</b>家族没有其他可用的家族卡。
          </p>
        );
      }
      case "arianne-martell-prevent-movement": {
        const enemyHouse = this.game.houses.get(data.enemyHouse);

        return (
          <p>
            <b>Arianne Martell</b>：<b>{enemyHouse.name}</b>家族无法将军队移入交战区域。
          </p>
        );
      }
      case "arianne-martell-force-retreat": {
        const house = this.game.houses.get(data.house);
        const enemyHouse = this.game.houses.get(data.enemyHouse);

        return (
          <p>
            <b>Arianne Martell</b>：<b>{house.name}</b>家族迫使<b>{enemyHouse.name}</b>家族撤退。
          </p>
        );
      }
      case "roose-bolton-house-cards-returned": {
        const house = this.game.houses.get(data.house);
        const returnedHouseCards = data.houseCards.map((hcid) =>
          this.allHouseCards.get(hcid),
        );

        return returnedHouseCards.length > 0 ? (
          <p>
            <b>Roose Bolton</b>：<b>{house.name}</b>家族取回了所有弃置的家族卡（
            {joinReactNodes(
              returnedHouseCards.map((hc) => (
                <b key={`roose_${hc.id}`}>{hc.name}</b>
              )),
              "、",
            )}
            ）。
          </p>
        ) : (
          <p>
            <b>Roose Bolton</b>：<b>{house.name}</b>家族没有弃置的家族卡。
          </p>
        );
      }
      case "loras-tyrell-attack-order-moved":
        const order = orders.get(data.order);
        const embattledRegion = this.world.regions.get(data.region);

        return (
          <p>
            <b>Loras Tyrell</b>：<b>{order.type.name}</b>令牌已移至{" "}
            <b>{this.fogOfWar ? fogOfWarPlaceholder : embattledRegion.name}</b>。
          </p>
        );

      case "queen-of-thorns-no-order-available": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);

        return (
          <p>
            <b>Queen of Thorns</b>：<b>{house.name}</b>家族没有可以移除<b>{affectedHouse.name}</b>家族令牌的机会。
          </p>
        );
      }
      case "queen-of-thorns-order-removed": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const region = this.world.regions.get(data.region);
        const removedOrder = orders.get(data.orderRemoved);

        return (
          <p>
            <b>Queen of Thorns</b>：<b>{house.name}</b>家族移除了<b>{affectedHouse.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的<b>{removedOrder.type.name}</b>令牌。
          </p>
        );
      }
      case "tywin-lannister-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        const powerTokensGained = data.powerTokensGained;

        return (
          <p>
            <b>Tywin Lannister</b>：<b>{house.name}</b>家族获得了<b>{powerTokensGained}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "qarl-the-maid-tokens-gained": {
        const house = this.game.houses.get(data.house);
        const powerTokensGained = data.powerTokensGained;

        return (
          <p>
            <b>Qarl the Maid</b>：<b>{house.name}</b>家族获得了<b>{powerTokensGained}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "renly-baratheon-no-knight-available": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>Renly Baratheon</b>：<b>{house.name}</b>家族没有可用的骑士可以升级。
          </p>
        );
      }
      case "renly-baratheon-no-footman-available": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>Renly Baratheon</b>：<b>{house.name}</b>家族没有可用的步兵可以升级。
          </p>
        );
      }
      case "renly-baratheon-footman-upgraded-to-knight": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);

        return (
          <p>
            <b>Renly Baratheon</b>：<b>{house.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>将步兵升级为骑士。
          </p>
        );
      }
      case "mace-tyrell-casualties-prevented": {
        return (
          <p>
            <b>Mace Tyrell</b>：伤亡由<b>The Blackfish</b>阻止了。
          </p>
        );
      }
      case "mace-tyrell-no-footman-available":
        return (
          <p>
            <b>Mace Tyrell</b>：没有可销毁的敌方步兵。
          </p>
        );

      case "mace-tyrell-footman-killed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);

        return (
          <p>
            <b>Mace Tyrell</b>：<b>{house.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>消灭了一个敌方步兵。
          </p>
        );
      }
      case "ser-ilyn-payne-footman-killed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);

        return (
          <p>
            <b>Ser Ilyn Payne</b>：<b>{house.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>消灭了一个敌方步兵。
          </p>
        );
      }
      case "cersei-lannister-no-order-available":
        return (
          <p>
            <b>Cersei Lannister</b>：没有可以移除的令牌。
          </p>
        );

      case "cersei-lannister-order-removed": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const region = this.world.regions.get(data.region);
        const removedOrder = orders.get(data.order);

        return (
          <p>
            <b>Cersei Lannister</b>：<b>{house.name}</b>家族移除了<b>{affectedHouse.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的<b>{removedOrder.type.name}</b>令牌。
          </p>
        );
      }
      case "robb-stark-retreat-location-overriden": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const houseCard = this.allHouseCards.get(data.houseCard);

        return (
          <p>
            <b>{houseCard.name}</b>：<b>{house.name}</b>家族选择了<b>{affectedHouse.name}</b>家族撤退军队的位置。
          </p>
        );
      }
      case "retreat-region-chosen": {
        const house = this.game.houses.get(data.house);
        const regionFrom = this.game.world.regions.get(data.regionFrom);
        const regionTo = this.game.world.regions.get(data.regionTo);
        return (
          <p>
            <b>{house.name}</b>家族从<b>{this.fogOfWar ? fogOfWarPlaceholder : regionFrom.name}</b>撤退至<b>{this.fogOfWar ? fogOfWarPlaceholder : regionTo.name}</b>。
          </p>
        );
      }
      case "retreat-failed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);

        return (
          <p>
            <b>{house.name}</b>家族无法{data.isAttacker ? "撤退至" : "从"}<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>{data.isAttacker ? "" : "撤退"}。
          </p>
        );
      }
      case "retreat-casualties-suffered": {
        const house = this.game.houses.get(data.house);
        const units = data.units.map((ut) => unitTypes.get(ut).name);
        return (
          <p>
            <b>{house.name}</b>家族因撤退而遭受了伤亡，选择销毁这些单位：{" "}
            <>
              {joinReactNodes(
                units.map((unitType, i) => (
                  <b key={`retreat-casualties-suffered_${unitType}_${i}`}>
                    {unitType}
                  </b>
                )),
                "、",
              )}
            </>
            。
          </p>
        );
      }
      case "enemy-port-taken": {
        const newController = this.game.houses.get(data.newController);
        const oldController = this.game.houses.get(data.oldController);
        const port = this.world.regions.get(data.port);
        return data.shipCount > 0 ? (
          <p>
            <b>{newController.name}</b>家族在<b>{port.name}</b>将<b>{oldController.name}</b>家族的{data.shipCount}艘船只转化为己方。
          </p>
        ) : (
          <p>
            <b>{newController.name}</b>家族摧毁了<b>{port.name}</b>中所有<b>{oldController.name}</b>家族的船只。
          </p>
        );
      }
      case "ships-destroyed-by-empty-castle": {
        const house = this.game.houses.get(data.house);
        const port = this.game.world.regions.get(data.port);
        const castle = this.game.world.regions.get(data.castle);
        return (
          <p>
            <b>{house.name}</b>家族在<b>{port.name}</b>失去了{data.shipCount}艘船，因为<b>{castle.name}</b>现在是空的。
          </p>
        );
      }
      case "silence-at-the-wall-executed":
        return (
          <p>
            <b>长城的沉默</b>：什么都没有发生。
          </p>
        );

      case "preemptive-raid-choice-done": {
        const house = this.game.houses.get(data.house);

        if (data.choice == 0) {
          return (
            <p>
              <b>先发制人的突袭</b>：<b>{house.name}</b>家族选择消灭2个己方单位。
            </p>
          );
        } else {
          return (
            <p>
              <b>先发制人的突袭</b>：<b>{house.name}</b>家族选择在其最高影响力轨道上降低2个位置。
            </p>
          );
        }
      }
      case "preemptive-raid-track-reduced": {
        const chooser = data.chooser
          ? this.game.houses.get(data.chooser)
          : null;
        const house = this.game.houses.get(data.house);
        const trackName = this.game.getNameInfluenceTrack(data.trackI);

        if (chooser == null) {
          return (
            <p>
              <b>{house.name}</b>家族在<b>{trackName}</b>轨道上降低了2个位置。
            </p>
          );
        } else {
          return (
            <p>
              <b>{chooser.name}</b>家族选择将<b>{house.name}</b>家族在<b>{trackName}</b>轨道上降低2个位置。
            </p>
          );
        }
      }
      case "preemptive-raid-units-killed": {
        const house = this.game.houses.get(data.house);
        const units = data.units.map(
          ([rid, utids]) =>
            [
              this.world.regions.get(rid),
              utids.map((utid) => unitTypes.get(utid)),
            ] as [Region, UnitType[]],
        );

        return (
          <p>
            <b>{house.name}</b>家族
            {units.length > 0 ? (
              <>
                选择销毁{" "}
                {joinReactNodes(
                  units.map(([region, unitTypes]) => (
                    <span key={`preemptive_${region.id}`}>
                      在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的{" "}
                      {joinReactNodes(
                        unitTypes.map((ut, i) => (
                          <b key={`preemptive_${ut.id}_${i}`}>{ut.name}</b>
                        )),
                        "、",
                      )}
                    </span>
                  )),
                  "和",
                )}
                。
              </>
            ) : (
              <>没有单位可以销毁。</>
            )}
          </p>
        );
      }
      case "preemptive-raid-wildlings-attack": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>先发制人的突袭</b>：触发了一次新的野人攻击，强度为<b>{data.wildlingStrength}</b>，<b>{house.name}</b>家族将不会参与。
          </p>
        );
      }
      case "massing-on-the-milkwater-house-cards-back": {
        const house = this.game.houses.get(data.house);
        const houseCardsReturned = data.houseCardsReturned.map((hcid) =>
          this.allHouseCards.get(hcid),
        );

        return (
          <p>
            <b>牛奶河畔的集结</b>：<b>{house.name}</b>家族{" "}
            {houseCardsReturned.length > 0 ? (
              <>
                取回了{" "}
                {joinReactNodes(
                  houseCardsReturned.map((hc) => (
                    <b key={`massing-on-the-milkwater-cards-back_${hc.id}`}>
                      {hc.name}
                    </b>
                  )),
                  "、",
                )}
                。
              </>
            ) : (
              <>弃置堆中没有家族卡。</>
            )}
          </p>
        );
      }
      case "massing-on-the-milkwater-wildling-victory": {
        const lowestBidder = this.game.houses.get(data.lowestBidder);

        return (
          <p>
            <b>牛奶河畔的集结</b>：<b>{lowestBidder.name}</b>家族弃置所有战斗力最高的家族卡，所有其他家族必须弃置一张家族卡。
          </p>
        );
      }
      case "massing-on-the-milkwater-house-cards-removed": {
        const house = this.game.houses.get(data.house);
        const houseCardsUsed = data.houseCardsUsed.map((hcid) =>
          this.allHouseCards.get(hcid),
        );

        return houseCardsUsed.length > 0 ? (
          <p>
            <b>{house.name}</b>家族弃置了{" "}
            {joinReactNodes(
              houseCardsUsed.map((hc) => (
                <b key={`massing-on-the-milkwater-cards-removed_${hc.id}`}>
                  {hc.name}
                </b>
              )),
              "、",
            )}
            。
          </p>
        ) : (
          <p>
            <b>{house.name}</b>家族没有弃置家族卡。
          </p>
        );
      }
      case "a-king-beyond-the-wall-highest-top-track": {
        const house = this.game.houses.get(data.house);
        const trackName = this.game.getNameInfluenceTrack(data.trackI);

        return (
          <p>
            <b>长城外的王</b>：<b>{house.name}</b>家族选择移至<b>{trackName}</b>轨道顶部。
          </p>
        );
      }
      case "a-king-beyond-the-wall-lowest-reduce-tracks":
        const lowestBidder = this.game.houses.get(data.lowestBidder);

        return (
          <p>
            <b>长城外的王</b>：<b>{lowestBidder.name}</b>家族被移至所有影响力轨道的底部。
          </p>
        );

      case "a-king-beyond-the-wall-house-reduce-track": {
        const house = this.game.houses.get(data.house);
        const trackName = this.game.getNameInfluenceTrack(data.trackI);

        return (
          <p>
            <b>长城外的王</b>：<b>{house.name}</b>家族选择移至<b>{trackName}</b>影响力轨道底部。
          </p>
        );
      }
      case "mammoth-riders-destroy-units": {
        const house = this.game.houses.get(data.house);
        const units = data.units.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]) as [Region, UnitType[]][];

        return (
          <p>
            <b>猛犸象骑士</b>：<b>{house.name}</b>家族
            {units.length > 0 ? (
              <>
                选择销毁{" "}
                {joinReactNodes(
                  units.map(([region, unitTypes]) => (
                    <span key={`mammoth-riders_${region.id}`}>
                      在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的{" "}
                      {joinReactNodes(
                        unitTypes.map((ut, i) => (
                          <b key={`mammoth-riders_${ut.id}_${i}`}>{ut.name}</b>
                        )),
                        "、",
                      )}
                    </span>
                  )),
                  "、",
                )}
                。
              </>
            ) : (
              <>没有单位可以销毁。</>
            )}
          </p>
        );
      }
      case "mammoth-riders-return-card": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);

        return (
          <p>
            <b>猛犸象骑士</b>：<b>{house.name}</b>家族选择取回<b>{houseCard.name}</b>。
          </p>
        );
      }
      case "the-horde-descends-highest-muster": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>蛮兵来袭</b>：<b>{house.name}</b>家族可以在其控制的任意一个城堡或要塞中征召部队。
          </p>
        );
      }
      case "the-horde-descends-units-killed": {
        const house = this.game.houses.get(data.house);
        const units = data.units.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]) as [Region, UnitType[]][];

        return (
          <p>
            <b>蛮兵来袭</b>：<b>{house.name}</b>家族
            {units.length > 0 ? (
              <>
                选择销毁{" "}
                {joinReactNodes(
                  units.map(([region, unitTypes]) => (
                    <span key={`the-horde-descends_${region.id}`}>
                      在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的{" "}
                      {joinReactNodes(
                        unitTypes.map((ut, i) => (
                          <b key={`the-horde-descends_${ut.id}_${i}`}>
                            {ut.name}
                          </b>
                        )),
                        "、",
                      )}
                    </span>
                  )),
                  "、",
                )}
                。
              </>
            ) : (
              <>没有单位可以销毁。</>
            )}
          </p>
        );
      }
      case "crow-killers-knights-replaced": {
        const house = this.game.houses.get(data.house);
        const units = data.units.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]) as [Region, UnitType[]][];

        return (
          <p>
            {units.length > 0 ? (
              <>
                <b>乌鸦杀手</b>：<b>{house.name}</b>家族将{" "}
                {joinReactNodes(
                  units.map(([region, unitTypes], i) => (
                    <span key={`crow-killers-replace_${i}`}>
                      <b>{unitTypes.length}</b>个骑士在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>
                    </span>
                  )),
                  "、",
                )}{" "}
                替换为步兵。
              </>
            ) : (
              <>
                <b>乌鸦杀手</b>：<b>{house.name}</b>家族没有骑士可以替换为步兵。
              </>
            )}
          </p>
        );
      }
      case "crow-killers-knights-killed": {
        const house = this.game.houses.get(data.house);
        const units: [Region, UnitType[]][] = data.units.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]);

        return (
          <p>
            <b>乌鸦杀手</b>：<b>{house.name}</b>家族必须销毁{" "}
            {joinReactNodes(
              units.map(([region, unitTypes], i) => (
                <span key={`crow-killers-kill_${i}`}>
                  在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的<b>{unitTypes.length}</b>个骑士
                </span>
              )),
              "、",
            )}
            。
          </p>
        );
      }

      case "crow-killers-footman-upgraded": {
        const house = this.game.houses.get(data.house);
        const units = data.units.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]) as [Region, UnitType[]][];

        return units.length > 0 ? (
          <p>
            <b>乌鸦杀手</b>：<b>{house.name}</b>家族将{" "}
            {joinReactNodes(
              units.map(([region, unitTypes], i) => (
                <span key={`crow-killers-upgrade_${i}`}>
                  在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的<b>{unitTypes.length}</b>个步兵
                </span>
              )),
              "、",
            )}{" "}
            替换为骑士。
          </p>
        ) : (
          <p>
            <b>乌鸦杀手</b>：<b>{house.name}</b>家族无法将任何步兵替换为骑士。
          </p>
        );
      }
      case "skinchanger-scout-nights-watch-victory": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>易肤者侦察兵</b>：<b>{house.name}</b>家族取回了<b>{data.powerToken}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "skinchanger-scout-wildling-victory": {
        const house = this.game.houses.get(data.house);
        const powerTokensLost = data.powerTokensLost.map(
          ([hid, amount]) =>
            [this.game.houses.get(hid), amount] as [House, number],
        );

        return (
          <>
            <p>
              <b>易肤者侦察兵</b>：<b>{house.name}</b>家族失去了所有权力&nbsp;令牌，所有其他家族失去了2枚权力&nbsp;令牌。
            </p>
            <ul>
              {powerTokensLost.map(([house, amount]) => (
                <li key={`skinchanger-scout_${house.id}_${amount}`}>
                  <b>{house.name}</b>家族失去了<b>{amount}</b>枚权力&nbsp;令牌。
                </li>
              ))}
            </ul>
          </>
        );
      }
      case "rattleshirts-raiders-nights-watch-victory":
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>Rattleshirt的强盗</b>：<b>{house.name}</b>家族获得了一级补给，现在为<b>{data.newSupply}</b>级。
          </p>
        );

      case "rattleshirts-raiders-wildling-victory": {
        const lowestBidder = this.game.houses.get(data.lowestBidder);
        const newSupply = data.newSupply.map(
          ([hid, supply]) =>
            [this.game.houses.get(hid), supply] as [House, number],
        );

        return (
          <>
            <b>Rattleshirt的强盗</b>：<b>{lowestBidder.name}</b>家族失去了2级补给，所有其他家族失去了1级补给。
            <ul>
              {newSupply.map(([house, supply]) => (
                <li key={`rattleshirts-raiders_${house.id}_${supply}`}>
                  <b>{house.name}</b>家族现在为<b>{supply}</b>级。
                </li>
              ))}
            </ul>
          </>
        );
      }
      case "game-of-thrones-power-tokens-gained":
        const gains = data.gains.map(
          ([hid, gain]) => [this.game.houses.get(hid), gain] as [House, number],
        );

        return (
          <ul>
            {gains.map(([house, gain]) => (
              <li key={`got_${house.id}_${gain}`}>
                <b>{house.name}</b>家族获得了<b>{gain}</b>枚权力&nbsp;令牌。
              </li>
            ))}
          </ul>
        );
      case "immediatly-killed-after-combat": {
        const house = this.game.houses.get(data.house);
        const killedBecauseWounded = data.killedBecauseWounded.map(
          (utid) => unitTypes.get(utid).name,
        );
        const killedBecauseCantRetreat = data.killedBecauseCantRetreat.map(
          (utid) => unitTypes.get(utid).name,
        );
        return (
          <p>
            {killedBecauseWounded.length > 0 && (
              <>
                <b>{house.name}</b>家族因这些单位受伤而遭受战斗伤亡：{" "}
                <>
                  {joinReactNodes(
                    killedBecauseWounded.map((unitType, i) => (
                      <b key={`wounded_${unitType}_${i}`}>{unitType}</b>
                    )),
                    "、",
                  )}
                </>
                。
              </>
            )}
            {killedBecauseWounded.length > 0 &&
              killedBecauseCantRetreat.length > 0 && <br />}
            {killedBecauseCantRetreat.length > 0 && (
              <>
                <b>{house.name}</b>家族因这些单位无法撤退而遭受战斗伤亡：{" "}
                <>
                  {joinReactNodes(
                    killedBecauseCantRetreat.map((unitType, i) => (
                      <b key={`cant-retreat_${unitType}_${i}`}>{unitType}</b>
                    )),
                    "、",
                  )}
                </>
                。
              </>
            )}
          </p>
        );
      }
      case "killed-after-combat": {
        const house = this.game.houses.get(data.house);
        const killed = data.killed.map((utid) => unitTypes.get(utid).name);
        return killed.length > 0 ? (
          <>
            <b>{house.name}</b>家族遭受了战斗伤亡，选择销毁这些单位：{" "}
            <>
              {joinReactNodes(
                killed.map((unitType, i) => (
                  <b key={`casualties_${unitType}_${i}`}>{unitType}</b>
                )),
                "、",
              )}
            </>
            。
          </>
        ) : (
          <></>
        );
      }
      case "supply-adjusted":
        const supplies: [House, number][] = data.supplies.map(
          ([hid, supply]) => [this.game.houses.get(hid), supply],
        );

        return (
          <>
            <p>补给等级已调整：</p>
            <div className="mt-1">
              <HouseNumberResultsComponent
                results={supplies}
                keyPrefix="supply"
              />
            </div>
          </>
        );
      case "player-replaced": {
        const oldUser = this.ingame.entireGame.users.get(data.oldUser);
        const newUser = data.newUser
          ? this.ingame.entireGame.users.get(data.newUser)
          : null;
        const house = this.game.houses.get(data.house);
        const newCommanderHouse = data.newCommanderHouse
          ? this.game.houses.get(data.newCommanderHouse)
          : null;
        const newUserLabel = newUser ? getUserLinkOrLabel(newUser) : null;
        const reason =
          data.reason == ReplacementReason.CLOCK_TIMEOUT
            ? "（因计时超时）"
            : data.reason == ReplacementReason.VOTE
              ? "（因投票）"
              : "";

        return (
          <>
            <b>{getUserLinkOrLabel(oldUser)}</b>（{this.renderHouseName(house)}）
            被{newUserLabel ? <b>{newUserLabel}</b> : "附庸"}替代{reason}。<br />
            {newCommanderHouse && (
              <>
                在下一个附庸宣称阶段之前，{this.renderHouseName(house)}已随机分配给{" "}
                {this.renderHouseName(newCommanderHouse)}。
              </>
            )}
          </>
        );
      }
      case "vassal-replaced": {
        const user = this.ingame.entireGame.users.get(data.user);
        const house = this.game.houses.get(data.house);

        return (
          <>
            附庸家族<b>{house.name}</b>被<b>{getUserLinkOrLabel(user)}</b>替代。
          </>
        );
      }
      case "vassals-claimed": {
        const vassals = data.vassals.map((hid) => this.game.houses.get(hid));
        const house = this.game.houses.get(data.house);

        return (
          <p>
            {vassals.length > 0 ? (
              <>
                <b>{house.name}</b>家族宣称了{" "}
                {joinReactNodes(
                  vassals.map((v) => (
                    <b key={`vassals-claimed_${v.id}`}>{v.name}</b>
                  )),
                  "、",
                )}{" "}
                为附庸。
              </>
            ) : (
              <>
                <b>{house.name}</b>家族拒绝了指挥附庸，并将其附庸令牌组传给了铁王座轨道上的下一个玩家。
              </>
            )}
          </p>
        );
      }
      case "commander-power-token-gained": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            指挥家族<b>{house.name}</b>因此战获得了一枚权力&nbsp;令牌。
          </p>
        );
      }
      case "beric-dondarrion-used": {
        const house = this.game.houses.get(data.house);
        const casualty = unitTypes.get(data.casualty).name;
        return (
          <p>
            <b>Beric Dondarrion</b>：<b>{house.name}</b>家族选择销毁一个<b>{casualty}</b>。
          </p>
        );
      }
      case "varys-used": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>Varys</b>：<b>{house.name}</b>家族现在位于封邑轨道顶部。
          </p>
        );
      }
      case "jaqen-h-ghar-house-card-replaced": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const newHouseCard = this.allHouseCards.get(data.newHouseCard);
        const usedByHouseCard = this.allHouseCards.get(data.usedById);

        return (
          <p>
            <b>{usedByHouseCard.name}</b>：<b>{house.name}</b>家族随机选择了<b>{newHouseCard.name}</b>作为<b>{affectedHouse.name}</b>家族的新家族卡。
          </p>
        );
      }
      case "jon-connington-used": {
        const house = this.game.houses.get(data.house);
        const region = this.game.world.regions.get(data.region);
        return (
          <p>
            <b>Jon Connington</b>：<b>{house.name}</b>家族选择在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>招募一个骑士。
          </p>
        );
      }
      case "bronn-used": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>Bronn</b>：<b>{house.name}</b>家族选择弃置2枚权力&nbsp;令牌，将Bronn的战斗力降至0。
          </p>
        );
      }
      case "littlefinger-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>Littlefinger</b>：<b>{house.name}</b>家族获得了<b>{data.powerTokens}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "alayne-stone-used": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        return (
          <p>
            <b>Alayne Stone</b>：<b>{house.name}</b>家族迫使<b>{affectedHouse.name}</b>家族弃置所有<b>{data.lostPowerTokens}</b>枚可用权力&nbsp;令牌。
          </p>
        );
      }
      case "lysa-arryn-ffc-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>Lysa Arryn</b>：<b>{house.name}</b>家族获得了<b>{data.powerTokens}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "anya-waynwood-power-tokens-gained": {
        const gains = data.gains.map(
          ([hid, gain]) => [this.game.houses.get(hid), gain] as [House, number],
        );

        return (
          <>
            <p>
              <b>Anya Waynwood</b>：
            </p>
            <ul>
              {gains.map(([house, gain]) => (
                <li key={`anya-waynwood_${house.id}_${gain}`}>
                  <b>{house.name}</b>家族获得了<b>{gain}</b>枚权力&nbsp;令牌。
                </li>
              ))}
            </ul>
          </>
        );
      }
      case "robert-arryn-used": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const removedHouseCard = data.removedHouseCard
          ? this.allHouseCards.get(data.removedHouseCard)
          : null;

        return (
          <p>
            <b>Robert Arryn</b>：<b>{house.name}</b>家族决定将<b>Robert Arryn</b>{" "}
            {removedHouseCard && (
              <>
                以及<b>{affectedHouse.name}</b>家族的<b>{removedHouseCard.name}</b>{" "}
              </>
            )}
            从游戏中移除。
          </p>
        );
      }
      case "house-card-removed-from-game": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);

        return (
          <p>
            <b>{house.name}</b>家族的<b>{houseCard.name}</b>已从游戏中移除。
          </p>
        );
      }
      case "viserys-targaryen-used": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);

        return (
          <p>
            <b>Viserys Targaryen</b>：<b>{house.name}</b>家族决定添加<b>{houseCard.name}</b>的战斗力<b>{houseCard.combatStrength}</b>。
          </p>
        );
      }
      case "illyrio-mopatis-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        const powerTokensGained = data.powerTokensGained;

        return (
          <p>
            <b>Illyrio Mopatis</b>：<b>{house.name}</b>家族获得了<b>{powerTokensGained}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "daenerys-targaryen-b-power-tokens-discarded": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);

        return (
          <p>
            <b>Daenerys Targaryen</b>：<b>{house.name}</b>家族迫使<b>{affectedHouse.name}</b>家族弃置<b>{data.powerTokensDiscarded}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "missandei-used": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);
        return (
          <p>
            <b>Missandei</b>：<b>{house.name}</b>家族决定将<b>{houseCard.name}</b>返回手中。
          </p>
        );
      }
      case "power-tokens-gifted": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);

        return (
          <Row className="align-items-center">
            <Col xs="auto">
              <img src={presentImage} width="32px" />
            </Col>
            <Col>
              <b>{house.name}</b>家族赠予了<b>{affectedHouse.name}</b>家族<b>{data.powerTokens}</b>枚权力&nbsp;令牌。
            </Col>
          </Row>
        );
      }
      case "influence-track-position-chosen": {
        const house = this.game.houses.get(data.house);
        const track = this.game.getNameInfluenceTrack(data.trackerI);
        return (
          <p>
            <b>{house.name}</b>家族已选择<b>{track}轨道</b>的第<b>{data.position}</b>位。
          </p>
        );
      }
      case "ties-decided": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>{house.name}</b>家族已决定了平局。
          </p>
        );
      }
      case "place-loyalty-choice": {
        const house = this.game.houses.get(data.house);
        const verb =
          data.discardedPowerTokens == 0
            ? "不放置忠诚\xa0令牌"
            : data.discardedPowerTokens == 1
              ? `放置${data.loyaltyTokenCount > 1 ? "忠诚\xa0令牌" : "一枚忠诚\xa0令牌"}`
              : null;
        return (
          <p>
            <b>{house.name}</b>家族决定弃置<b>{data.discardedPowerTokens}</b>枚权力&nbsp;令牌
            {verb && `并${verb}`}。
          </p>
        );
      }
      case "loyalty-token-placed": {
        const region = this.world.regions.get(data.region);
        return (
          <p>
            一枚忠诚&nbsp;令牌已放置在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>。
          </p>
        );
      }
      case "loyalty-token-gained": {
        const region = this.world.regions.get(data.region);
        return (
          <p>
            <b>{this.game.targaryen?.name ?? "坦格利安"}</b>家族在{" "}
            <b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>获得了{" "}
            {data.count} 枚忠诚&nbsp;令牌。
          </p>
        );
      }
      case "fire-made-flesh-choice": {
        const house = this.game.houses.get(data.house);

        if (data.ignored) {
          return (
            <p>
              <b>血火同源</b>：<b>{house.name}</b>家族决定什么都不做。
            </p>
          );
        } else if (data.dragonKilledInRegion) {
          const region = this.world.regions.get(data.dragonKilledInRegion);
          return (
            <p>
              <b>血火同源</b>：<b>{house.name}</b>家族决定在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>销毁一条龙。
            </p>
          );
        } else if (data.removedDragonStrengthToken) {
          return (
            <p>
              <b>血火同源</b>：<b>{house.name}</b>家族决定移除第{data.removedDragonStrengthToken}轮的龙力量令牌。
            </p>
          );
        } else if (data.regainedDragonRegion) {
          const region = this.world.regions.get(data.regainedDragonRegion);
          return (
            <p>
              <b>血火同源</b>：<b>{house.name}</b>家族决定在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>放置一条龙。
            </p>
          );
        } else {
          return <></>;
        }
      }
      case "playing-with-fire-choice": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        const unitType = unitTypes.get(data.unitType);

        return (
          <p>
            <b>玩火自焚</b>：<b>{house.name}</b>家族选择在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>放置一个<b>{unitType.name}</b>。
          </p>
        );
      }
      case "the-long-plan-choice": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);

        return (
          <p>
            <b>长远计划</b>：<b>{house.name}</b>家族选择了<b>{affectedHouse.name}</b>家族放置2枚忠诚&nbsp;令牌。
          </p>
        );
      }
      case "move-loyalty-token-choice": {
        const house = this.game.houses.get(data.house);

        if (data.powerTokensDiscardedToCancelMovement == 0) {
          return (
            <p>
              <b>{house.name}</b>家族选择不取消之前的移动。
            </p>
          );
        } else if (
          data.powerTokensDiscardedToCancelMovement &&
          data.powerTokensDiscardedToCancelMovement > 0
        ) {
          return (
            <p>
              <b>{house.name}</b>家族弃置了<b>{data.powerTokensDiscardedToCancelMovement}</b>枚权力&nbsp;令牌以取消之前的移动。
            </p>
          );
        } else if (data.regionFrom && data.regionTo) {
          const regionFrom = this.world.regions.get(data.regionFrom);
          const regionTo = this.world.regions.get(data.regionTo);

          return (
            <p>
              <b>{house.name}</b>家族将一枚忠诚&nbsp;令牌从<b>{this.fogOfWar ? fogOfWarPlaceholder : regionFrom.name}</b>移至<b>{this.fogOfWar ? fogOfWarPlaceholder : regionTo.name}</b>。
            </p>
          );
        } else {
          return <></>;
        }
      }
      case "loan-purchased": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        const loan = loanCardTypes.get(data.loanType);

        return (
          <>
            <p>
              <b>{house.name}</b>家族在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>执行了<b>铁&nbsp;银行</b>令牌，支付了<b>{data.paid}</b>枚权力&nbsp;令牌，获得了
            </p>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <LoanCardComponent loanCard={loan} />
            </div>
          </>
        );
      }
      case "order-removed": {
        const house = data.house ? this.game.houses.get(data.house) : null;
        const region = this.world.regions.get(data.region);
        const orderType = orderTypes.get(data.order);

        return house ? (
          <p>
            <b>{house.name}</b>家族移除了在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的<b>{orderType.name}</b>令牌。
          </p>
        ) : (
          <p>
            <b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>中的一个<b>{orderType.name}</b>令牌已被移除。
          </p>
        );
      }
      case "interest-paid": {
        const house = this.game.houses.get(data.house);
        const debt = data.cost + data.paid;
        return (
          <p>
            <b>{house.name}</b>家族向铁&nbsp;银行支付了<b>{Math.abs(data.paid)}</b>枚权力令牌的利息。
            {debt > 0 ? (
              <>
                &nbsp;<b>{debt}</b>枚利息债务无法支付。
              </>
            ) : (
              ""
            )}
          </p>
        );
      }
      case "debt-paid": {
        const house = this.game.houses.get(data.house);
        const resolver = this.game.houses.get(data.resolver);
        const units = data.units.map(([rid, utids]) => [
          this.world.regions.get(rid),
          utids.map((utid) => unitTypes.get(utid)),
        ]) as [Region, UnitType[]][];

        return (
          <p>
            <b>铁&nbsp;银行债务</b>：{" "}
            {units.length > 0 ? (
              <>
                <b>{resolver.name}</b>家族选择销毁<b>{house.name}</b>家族的{" "}
                {joinReactNodes(
                  units.map(([region, unitTypes]) => (
                    <span key={`pay-debt_${region.id}_${house.id}`}>
                      在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的{" "}
                      {joinReactNodes(
                        unitTypes.map((ut, i) => (
                          <b key={`pay-debt_${ut.id}_${i}`}>{ut.name}</b>
                        )),
                        "、",
                      )}
                    </span>
                  )),
                  "、",
                )}
                。
              </>
            ) : (
              <>
                <b>{house.name}</b>家族没有单位可以销毁。
              </>
            )}
          </p>
        );
      }
      case "customs-officer-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>海关官员</b>：<b>{house.name}</b>家族获得了<b>{data.gained}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "sellswords-placed": {
        const house = this.game.houses.get(data.house);
        const placedSellswords = data.units.map(
          ([regionId, units]) =>
            [
              this.world.regions.get(regionId),
              units.map((ut) => unitTypes.get(ut)),
            ] as [Region, UnitType[]],
        );
        const loan = loanCardTypes.get(data.loanType);
        return (
          <p>
            <b>{loan.name}</b>：<b>{house.name}</b>家族
            {placedSellswords.length > 0 ? (
              <>
                {" "}
                选择放置{" "}
                {joinReactNodes(
                  placedSellswords.map(([region, unitTypes]) => (
                    <span key={`place-sellsword_${region.id}`}>
                      在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>的{" "}
                      {joinReactNodes(
                        unitTypes.map((ut, i) => (
                          <b key={`place-sellsword_${region.id}_${ut.id}_${i}`}>
                            {ut.name}
                          </b>
                        )),
                        "、",
                      )}
                    </span>
                  )),
                  "和",
                )}
                。
              </>
            ) : (
              <>没有放置雇佣兵。</>
            )}
          </p>
        );
      }
      case "the-faceless-men-units-destroyed": {
        const house = this.game.houses.get(data.house);
        const destroyedUnits = data.units.map((unitInfo) => ({
          region: this.world.regions.get(unitInfo.regionId),
          house: unitInfo.houseId
            ? this.game.houses.get(unitInfo.houseId)
            : null,
          unitType: unitTypes.get(unitInfo.unitTypeId),
        }));
        return (
          <p>
            <b>无面者</b>：<b>{house.name}</b>家族选择{" "}
            {destroyedUnits.length > 0 ? (
              <>
                摧毁{" "}
                {joinReactNodes(
                  destroyedUnits.map((unitInfo) => (
                    <span
                      key={`the-faceless-men_${unitInfo.region.id}_${unitInfo.unitType.id}`}
                    >
                      <b>{unitInfo.house?.name ?? "未知"}</b>家族在{" "}
                      <b>{unitInfo.region.name}</b>的{" "}
                      <b>{unitInfo.unitType.name}</b>
                    </span>
                  )),
                  "和",
                )}
                。
              </>
            ) : (
              <>不摧毁任何单位。</>
            )}
          </p>
        );
      }
      case "pyromancer-executed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        return (
          <p>
            <b>炼火师</b>：<b>{house.name}</b>家族选择降级<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>并在那里放置一个<b>{data.upgradeType}</b>。
          </p>
        );
      }
      case "expert-artificer-executed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        return (
          <p>
            <b>专家工匠</b>：<b>{house.name}</b>家族选择在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>放置一顶<b>皇冠</b>，并获得了<b>{data.gainedPowerTokens}</b>枚权力令牌。
          </p>
        );
      }
      case "loyal-maester-executed": {
        const house = this.game.houses.get(data.house);
        const regions = data.regions.map((rid) => this.world.regions.get(rid));
        return (
          <p>
            <b>忠诚学士</b>：<b>{house.name}</b>家族选择在{" "}
            {joinReactNodes(
              regions.map((r) => (
                <b key={`loyal_maester_${r.id}`}>
                  {this.fogOfWar ? fogOfWarPlaceholder : r.name}
                </b>
              )),
              "和",
            )}
            放置一个<b>木桶</b>。
          </p>
        );
      }
      case "master-at-arms-executed": {
        const house = this.game.houses.get(data.house);
        const regions = data.regions.map((rid) => this.world.regions.get(rid));
        return (
          <p>
            <b>军械长</b>：<b>{house.name}</b>家族选择升级{" "}
            {joinReactNodes(
              regions.map((r) => (
                <b key={`master-at-arms_${r.id}`}>
                  {this.fogOfWar ? fogOfWarPlaceholder : r.name}
                </b>
              )),
              "和",
            )}
            的城堡。
          </p>
        );
      }
      case "savvy-steward-executed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        return (
          <p>
            <b>精明管家</b>：<b>{house.name}</b>家族选择在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>放置一个<b>木桶</b>。其新补给等级为<b>{data.newSupply}</b>。
          </p>
        );
      }
      case "spymaster-executed": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>间谍大师</b>：<b>{house.name}</b>家族选择了韦斯特洛牌组<b>{data.westerosDeckI + 1}</b>，将<b>{data.westerosCardsCountForTopOfDeck}</b>张牌放在牌堆顶部，将<b>{data.westerosCardsCountForBottomOfDeck}</b>张牌放在牌堆底部。
          </p>
        );
      }
      case "objectives-chosen": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族已选择了他们的3个目标。
          </p>
        );
      }
      case "new-objective-card-drawn": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族抽取了一张新的目标卡。
          </p>
        );
      }
      case "special-objective-scored": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族{" "}
            {data.scored ? (
              <>
                获得了特殊目标的分数，现在共有<b>{data.newTotal}</b>个胜利点数
              </>
            ) : (
              <>没有获得特殊目标的分数</>
            )}
            。
          </p>
        );
      }
      case "objective-scored": {
        const house = this.game.houses.get(data.house);
        const objective =
          data.objectiveCard != null
            ? objectiveCards.get(data.objectiveCard)
            : null;

        return objective != null ? (
          <>
            <p>
              <b>{house.name}</b>家族完成了<b>{objective.name}</b>，获得了<b>{data.victoryPoints}</b>&nbsp;个胜利点数，现在共有<b>{data.newTotal}</b>&nbsp;个胜利点数。
            </p>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <ObjectiveCardComponent objectiveCard={objective} size="small" />
            </div>
          </>
        ) : (
          <>
            <b>{house.name}</b>家族没有完成目标卡。
          </>
        );
      }
      case "ironborn-raid": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>铁人突袭</b>：<b>{house.name}</b>家族在胜利轨道上降低了一个位置，现在共有<b>{data.newTotal}</b>个胜利点数。
          </p>
        );
      }
      case "shifting-ambitions-objective-chosen-from-hand": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>转变野心</b>：<b>{house.name}</b>家族将一张目标卡放入牌池。
          </p>
        );
      }
      case "shifting-ambitions-objective-chosen-from-pool": {
        const house = this.game.houses.get(data.house);
        const objective = objectiveCards.get(data.objectiveCard);

        return (
          <>
            <p>
              <b>转变野心</b>：<b>{house.name}</b>家族从目标卡牌池中选择了<b>{objective.name}</b>。
            </p>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <ObjectiveCardComponent objectiveCard={objective} size="small" />
            </div>
          </>
        );
      }
      case "new-information-objective-card-chosen": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>新情报</b>：<b>{house.name}</b>家族选择了手中的一张目标卡并将其洗回目标牌组。
          </p>
        );
      }
      case "reveal-all-objectives": {
        const objectivesOfHouses = data.objectivesOfHouses.map(
          ([hid, ocids]) =>
            [
              this.game.houses.get(hid),
              ocids.map((ocid) => objectiveCards.get(ocid)),
            ] as [House, ObjectiveCard[]],
        );

        return objectivesOfHouses.map(([house, objectives]) => (
          <Col xs={12} key={`objectives-of-house_${house.id}`}>
            <Col xs={12} className="text-center">
              <b>{house.name}</b>家族的剩余目标。
            </Col>
            <Col xs="12">
              <Row className="justify-content-center">
                {objectives.map((oc) => (
                  <Col xs="auto" key={oc.id}>
                    <ObjectiveCardComponent objectiveCard={oc} size="small" />
                  </Col>
                ))}
              </Row>
            </Col>
          </Col>
        ));
      }
      case "garrison-removed": {
        const region = this.world.regions.get(data.region);

        return (
          <p>
            一枚强度为<b>{data.strength}</b>的<b>驻军令牌</b>已从<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b><b>移除</b>。
          </p>
        );
      }
      case "garrison-returned": {
        const region = this.world.regions.get(data.region);

        return (
          <p>
            一枚强度为<b>{data.strength}</b>的<b>驻军令牌</b>已<b>返回</b>至<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>。
          </p>
        );
      }
      case "objective-deck-empty": {
        const house = this.game.houses.get(data.house);

        return (
          <p>
            <b>{house.name}</b>家族无法抽取新的目标卡，因为牌组已空。
          </p>
        );
      }
      case "orders-revealed": {
        if (data.onlySnapshot) return null;
        return (
          <p id={`gamelog-orders-revealed-round-${currentRound}`}>
            令牌已揭示。
          </p>
        );
      }
      case "house-cards-returned": {
        const house = this.game.houses.get(data.house);
        const returnedHouseCards = data.houseCards.map((hcid) =>
          this.allHouseCards.get(hcid),
        );
        const houseCardDiscarded = data.houseCardDiscarded
          ? this.allHouseCards.get(data.houseCardDiscarded)
          : null;

        return (
          <p>
            <b>{house.name}</b>家族取回了弃置的家族卡（
            {joinReactNodes(
              returnedHouseCards.map((hc) => (
                <b key={`house-cards-returned_${hc.id}`}>{hc.name}</b>
              )),
              "、",
            )}
            ）。
            {houseCardDiscarded ? (
              <>
                <br />
                <b>{houseCardDiscarded.name}</b>作为最后一张牌被打出，仍处于弃置状态。
              </>
            ) : (
              <></>
            )}
          </p>
        );
      }
      case "balon-greyjoy-asos-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        const powerTokensGained = data.powerTokensGained;

        return (
          <p>
            <b>Balon Greyjoy</b>：<b>{house.name}</b>家族获得了<b>{powerTokensGained}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "mace-tyrell-asos-order-placed": {
        const house = this.game.houses.get(data.house);
        const region = this.world.regions.get(data.region);
        const order = orders.get(data.order);

        return (
          <p>
            <b>Mace Tyrell</b>：<b>{house.name}</b>家族决定在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>放置一个<b>{order.type.name}</b>令牌。
          </p>
        );
      }
      case "bran-stark-used": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);
        return (
          <p>
            <b>Bran Stark</b>：<b>{house.name}</b>家族决定将<b>{houseCard.name}</b>返回手中。
          </p>
        );
      }
      case "cersei-lannister-asos-power-tokens-discarded": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);

        return (
          <p>
            <b>Cersei Lannister</b>：<b>{house.name}</b>家族迫使<b>{affectedHouse.name}</b>家族弃置<b>{data.powerTokensDiscarded}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "doran-martell-asos-used": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);

        return (
          <p>
            <b>Doran Martell</b>：<b>{house.name}</b>家族将<b>{affectedHouse.name}</b>家族移至<b>封邑</b>轨道底部。
          </p>
        );
      }
      case "melisandre-of-asshai-power-tokens-gained": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>阿夏的梅丽珊卓</b>：<b>{house.name}</b>家族获得了<b>{data.powerTokens}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "salladhar-saan-asos-power-tokens-changed": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        return (
          <p>
            <b>Salladhar Saan</b>：<b>{house.name}</b>家族获得了<b>{data.powerTokensGained}</b>枚权力&nbsp;令牌。<b>{affectedHouse.name}</b>家族失去了<b>{data.powerTokensLost}</b>枚权力&nbsp;令牌。
          </p>
        );
      }
      case "ser-davos-seaworth-asos-fortification-gained": {
        const house = this.game.houses.get(data.house);
        return (
          <p>
            <b>Ser Davos Seaworth</b>：<b>{house.name}</b>家族花费了<b>2</b>枚权力&nbsp;令牌并获得了1个防御图标。
          </p>
        );
      }
      case "casualties-prevented": {
        const house = this.game.houses.get(data.house);
        const houseCard = this.allHouseCards.get(data.houseCard);

        return (
          <p>
            <b>{houseCard.name}</b>阻止了<b>{house.name}</b>家族的伤亡。
          </p>
        );
      }
      case "ser-ilyn-payne-asos-casualty-suffered": {
        const house = this.game.houses.get(data.house);
        const affectedHouse = this.game.houses.get(data.affectedHouse);
        const unitType = unitTypes.get(data.unit);

        return (
          <p>
            <b>Ser Ilyn Payne</b>：<b>{house.name}</b>家族迫使<b>{affectedHouse.name}</b>家族承受一个伤亡。<b>{affectedHouse.name}</b>家族选择了一个<b>{unitType.name}</b>。
          </p>
        );
      }
      case "stannis-baratheon-asos-used": {
        const house = this.game.houses.get(data.house);
        const oldThroneOwner = this.game.houses.get(data.oldThroneOwner);

        return (
          <p>
            <b>Stannis Baratheon</b>：<b>{house.name}</b>家族从<b>{oldThroneOwner.name}</b>家族夺取了铁王座支配令牌。
          </p>
        );
      }
      case "aeron-damphair-house-card-changed": {
        const house = this.game.houses.get(data.house);
        const newHouseCard = this.allHouseCards.get(data.newHouseCard);

        return (
          <p>
            <b>Aeron Damphair</b>：<b>{house.name}</b>家族选择弃置<b>2</b>枚权力令牌，使用<b>{newHouseCard.name}</b>作为新家族卡
            {data.reducedCombatStrength ? (
              <>
                ，代价是<b>-1</b>战斗力
              </>
            ) : (
              ""
            )}
            。
          </p>
        );
      }
      case "control-power-token-removed": {
        const region = this.world.regions.get(data.regionId);
        const house = this.game.houses.get(data.houseId);

        return (
          <p>
            <b>{house.name}</b>家族的一枚<b>权力令牌</b>从<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>被移除。
          </p>
        );
      }
      case "game-paused": {
        return <p>游戏已通过投票暂停。</p>;
      }
      case "game-resumed": {
        return (
          <p>
            游戏已{data.autoResumed ? "自动恢复" : "通过投票恢复"}。
            暂停时间：{secondsToString(data.pauseTimeInSeconds, true)}
          </p>
        );
      }
      case "support-attack-against-neutral-force": {
        const region = this.world.regions.get(data.region);
        const house = this.game.houses.get(data.house);
        const supporter = this.game.houses.get(data.supporter);

        return (
          <p>
            <b>{supporter.name}</b>家族{" "}
            {data.refused ? (
              <>
                拒绝向<b>{house.name}</b>家族提供支援
              </>
            ) : (
              <>
                愿意支援<b>{house.name}</b>家族
              </>
            )}{" "}
            攻击<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>中的中立势力。
          </p>
        );
      }
      case "houses-swapped": {
        const initiator = this.ingame.entireGame.users.get(data.initiator);
        const swappingUser = this.ingame.entireGame.users.get(
          data.swappingUser,
        );
        const initiatorHouse = this.game.houses.get(data.initiatorHouse);
        const swappingHouse = this.game.houses.get(data.swappingHouse);
        const newUserLabel = getUserLinkOrLabel(swappingUser);

        return (
          <>
            <b>{getUserLinkOrLabel(initiator)}</b>（<b>{initiatorHouse.name}</b>家族）与{<b>{newUserLabel}</b>}（<b>{swappingHouse.name}</b>家族）互换了家族。
          </>
        );
      }
      case "westeros-deck-4-skipped": {
        const westerosCardType = data.westerosCardType
          ? westerosCardTypes.get(data.westerosCardType)
          : null;
        return (
          <>
            {westerosCardType ? (
              <>
                韦斯特洛卡<b>{westerosCardType.name}</b>的执行：{" "}
              </>
            ) : (
              <>韦斯特洛牌组4</>
            )}
            已跳过，因为<b>坦格利安</b>家族是<b>{data.reason}</b>。
          </>
        );
      }
      case "no-loyalty-token-available": {
        const region = this.world.regions.get(data.region);

        return (
          <p>
            没有可用的忠诚令牌可以放置在<b>{this.fogOfWar ? fogOfWarPlaceholder : region.name}</b>。
          </p>
        );
      }
      case "last-land-unit-transformed-to-dragon": {
        const house = this.game.houses.get(data.house);
        const unitType = unitTypes.get(data.transformedUnitType);
        const region = this.world.regions.get(data.region);

        return (
          <>
            <b>龙的复仇</b>：<b>{house.name}</b>家族的最后一个<b>{unitType.name}</b>在<b>{region.name}</b>中被转化为一条<b>龙</b>。
          </>
        );
      }
      case "live-pbem-switch": {
        return (
          <p>
            <h5 className="text-center">游戏类型已更改</h5>
            <div className="text-center">
              当前模式为 <b>{data.isNowPbem ? "PBEM" : "实时"}</b>。
            </div>
          </p>
        );
        break;
      }
    }
  }

  renderHouseName(house: House): ReactNode {
    return (
      <>
        <b style={{ color: house.color }}>{house.name}</b>家族
      </>
    );
  }

  debounceSendGameLogSeen = _.debounce(
    (time) => {
      this.logManager.sendGameLogSeen(time);
    },
    2000,
    { trailing: true },
  );

  componentDidUpdate(
    prevProps: Readonly<GameLogListComponentProps>,
    _prevState: Readonly<Record<string, unknown>>,
  ): void {
    if (this.props.currentlyViewed) {
      this.debounceSendGameLogSeen(timeToTicks(new Date()));
    }

    if (
      this.props.gameClient.authenticatedUser &&
      prevProps.currentlyViewed == true &&
      !this.props.currentlyViewed
    ) {
      this.logManager.lastSeenLogTimes.set(
        this.props.gameClient.authenticatedUser,
        timeToTicks(new Date()),
      );
    }
  }

  componentDidMount(): void {
    if (this.props.currentlyViewed) {
      this.logManager.sendGameLogSeen(timeToTicks(new Date()));
    }
  }
}
