import { observer } from "mobx-react";
import { Component, ReactNode } from "react";
import * as React from "react";
import FormCheck from "react-bootstrap/FormCheck";
import GameClient from "./GameClient";
import { GameSettings, HouseCardDecks } from "../common/GameSettings";
import EntireGame from "../common/EntireGame";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import LobbyGameState from "../common/lobby-game-state/LobbyGameState";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import {
  allGameSetups,
  getGameSetupContainer,
} from "../common/ingame-game-state/game-data-structure/createGame";
import IngameGameState from "../common/ingame-game-state/IngameGameState";
import { isMobile } from "react-device-detect";

interface GameSettingsComponentProps {
  gameClient: GameClient;
  entireGame: EntireGame;
}

@observer
export default class GameSettingsComponent extends Component<GameSettingsComponentProps> {
  get entireGame(): EntireGame {
    return this.props.entireGame;
  }

  get gameSettings(): GameSettings {
    return this.entireGame.gameSettings;
  }

  get canChangeGameSettings(): boolean {
    if (this.entireGame.lobbyGameState) {
      return this.props.gameClient.isRealOwner();
    } else if (this.entireGame.ingameGameState) {
      return this.props.gameClient.canActAsOwner();
    }
    return false;
  }

  get selectedGameSetupName(): string {
    const name = allGameSetups.get(
      this.props.entireGame.gameSettings.setupId,
    ).name;
    return name.substring(0, name.indexOf(" ("));
  }

  render(): ReactNode {
    const isIngame =
      this.props.entireGame.childGameState instanceof IngameGameState;
    return (
      <Col id="game-settings-container" xs={12} className="mt-2">
        <Row id="live-pbem-row" className="justify-content-center mb-2">
          {isIngame && (
            <Col xs={12} className="text-center mb-2">
              {this.selectedGameSetupName}
            </Col>
          )}
          <Row className="justify-content-center">
            <Col xs={12} className="d-flex align-items-center">
              {isIngame && this.props.entireGame.gameSettings.onlyLive ? (
                <></>
              ) : (
                <OverlayTrigger
                  overlay={
                    <Tooltip id="pbem-tooltip">
                      <b>实时游戏</b>
                      <br />
                      实时游戏在所有玩家在线时进行。轮到某位玩家时，系统将以声音提醒。
                      <br />
                      <br />
                      <b>邮件游戏（PBEM）</b>
                      <br />
                      异步游戏模式。轮到玩家时，系统将发送电子邮件通知。此类游戏通常持续数天或数周。
                    </Tooltip>
                  }
                >
                  <select
                    id="pbem-setting"
                    name="pbem"
                    value={this.gameSettings.pbem ? "PBEM" : "Live"}
                    onChange={(e) =>
                      this.changeGameSettings(
                        () =>
                          (this.gameSettings.pbem = e.target.value == "PBEM"),
                      )
                    }
                  >
                    <option key="Live" value="Live">
                      实时游戏
                    </option>
                    <option key="PBEM" value="PBEM">
                      邮件游戏
                    </option>
                  </select>
                </OverlayTrigger>
              )}
              {this.gameSettings.pbem && !isIngame && (
                <FormCheck
                  id="start-when-full-setting"
                  className="mx-3 mt-2"
                  type="switch"
                  label={
                    <OverlayTrigger
                      overlay={
                        <Tooltip id="start-when-full-setting-tooltip">
                          启用后，游戏将在所有座位被占满时自动开始。
                        </Tooltip>
                      }
                    >
                      <label htmlFor="start-when-full-setting">
                        满员自动开始
                      </label>
                    </OverlayTrigger>
                  }
                  checked={this.gameSettings.startWhenFull}
                  onChange={() =>
                    this.changeGameSettings(
                      () =>
                        (this.gameSettings.startWhenFull =
                          !this.gameSettings.startWhenFull),
                    )
                  }
                />
              )}
              {!this.gameSettings.pbem && !isIngame && (
                <FormCheck
                  id="only-live-setting"
                  className="mx-3 mt-2"
                  type="switch"
                  label={
                    <OverlayTrigger
                      overlay={
                        <Tooltip
                          id="only-live-setting-tooltip"
                          className="tooltip-w-100"
                        >
                          启用后，每位玩家将拥有30、45、60、75、90或120分钟的游戏时钟。
                          <br />
                          当玩家时间耗尽时，该玩家将自动变为附庸，此操作不可撤销！
                          <br />
                          最后剩余的玩家立即赢得游戏。
                          <br />
                          所有玩家时钟可通过投票延长：第一次延长15分钟，最后一轮可再次延长。
                          <br />
                          两次投票失败后，将无法再发起投票。
                          <br />
                          这些游戏可以暂停，但公开游戏将在10分钟后自动恢复，
                          <br />
                          且游戏主持人将无法在游戏中切换到邮件游戏模式。
                        </Tooltip>
                      }
                    >
                      <label htmlFor="only-live-setting">游戏时钟</label>
                    </OverlayTrigger>
                  }
                  checked={this.gameSettings.onlyLive}
                  onChange={() =>
                    this.changeGameSettings(
                      () =>
                        (this.gameSettings.onlyLive =
                          !this.gameSettings.onlyLive),
                    )
                  }
                />
              )}
              {this.gameSettings.onlyLive && !isIngame && (
                <div>
                  <select
                    id="initial-live-clock"
                    value={this.gameSettings.initialLiveClock}
                    onChange={(e) =>
                      this.onInitialLiveClockChange(e.target.value)
                    }
                  >
                    <option key="30" value={30}>
                      30
                    </option>
                    <option key="45" value={45}>
                      45
                    </option>
                    <option key="60" value={60}>
                      60
                    </option>
                    <option key="75" value={75}>
                      75
                    </option>
                    <option key="90" value={90}>
                      90
                    </option>
                    <option key="120" value={120}>
                      120
                    </option>
                  </select>
                  &nbsp;分钟
                </div>
              )}
              {this.gameSettings.onlyLive && !isIngame && (
                <FormCheck
                  id="fixed-clock-setting"
                  className="mx-3 mt-2"
                  type="switch"
                  label={
                    <OverlayTrigger
                      overlay={
                        <Tooltip id="fixed-clock-setting-tooltip">
                          启用后，玩家将无法投票延长时钟。
                        </Tooltip>
                      }
                    >
                      <label htmlFor="fixed-clock-setting">固定时钟</label>
                    </OverlayTrigger>
                  }
                  checked={this.gameSettings.fixedClock}
                  onChange={() =>
                    this.changeGameSettings(
                      () =>
                        (this.gameSettings.fixedClock =
                          !this.gameSettings.fixedClock),
                    )
                  }
                />
              )}
              {!isIngame && (
                <FormCheck
                  id="private-game-setting"
                  className="mx-3 mt-2"
                  type="switch"
                  label={
                    <OverlayTrigger
                      overlay={
                        <Tooltip id="private-game-setting-tooltip">
                          如果您认识所有参与者并希望禁用安全和替换机制，请启用此选项。
                        </Tooltip>
                      }
                    >
                      <label htmlFor="private-game-setting">私人游戏</label>
                    </OverlayTrigger>
                  }
                  checked={this.gameSettings.private}
                  onChange={() =>
                    this.changeGameSettings(
                      () =>
                        (this.gameSettings.private =
                          !this.gameSettings.private),
                    )
                  }
                />
              )}
            </Col>
          </Row>
        </Row>
        {this.props.entireGame.childGameState instanceof LobbyGameState &&
          this.renderLobbySettings()}
      </Col>
    );
  }

  renderGameSetupsTooltipContent(): ReactNode {
    switch (this.gameSettings.setupId) {
      case "base-game":
        return (
          <>
            <h5>
              官方{" "}
              <i>
                权力的游戏桌游&nbsp;-&nbsp;第二版
              </i>
            </h5>
            此配置支持3人和6人模式。规则书可在线获取。
            <br />
            4人和5人模式的中立势力令牌未实现，因为非官方变体
            <br />
            以及《龙母》扩展中的附庸规则更为优秀。
          </>
        );
      case "mother-of-dragons":
        return (
          <>
            <h5>
              官方 <i>Mother&nbsp;of&nbsp;Dragons</i> 扩展
            </h5>
            此扩展新增2个家族：艾林和坦格利安，以及一些更有趣的机制：
            <br />
            附庸、海洋命令和铁金库。若以8名玩家和坦格利安家族选择此模式，
            <br />还将添加全新地图区域"厄索斯"。规则书可在线获取。
          </>
        );
      case "a-dance-with-dragons":
        return (
          <>
            <h5>
              官方 <i>Dance&nbsp;with&nbsp;Dragons</i> 扩展
            </h5>
            此扩展在主题上反映了权力的游戏故事中较晚的时间点，
            <br />
            因此{" "}
            <i>
              只持续<b>6</b>回合！
            </i>{" "}
            它为基础游戏中所有6个家族添加了新的家族卡牌和新的起始位置。
          </>
        );
      case "a-feast-for-crows":
        return (
          <>
            <h5>
              官方 <i>A&nbsp;Feast&nbsp;for&nbsp;Crows</i> 扩展
            </h5>
            这是一个4人扩展。它新增了艾林家族以及全新的胜利点得分方式。
            <br />
            你不再是占领城堡，而是需要完成秘密目标。
            <br />
            具体规则可在游戏的"目标"标签页中作为提示查看。
          </>
        );
      case "a-dance-with-mother-of-dragons":
        return (
          <>
            <h5>
              非官方{" "}
              <i>A&nbsp;Dance&nbsp;with&nbsp;Mother&nbsp;of&nbsp;Dragons</i>{" "}
              变体
            </h5>
            这是一个社区创建的变体，结合了《与龙共舞》和《龙母》。
            <br />
            因此它也{" "}
            <i>
              只持续<b>6</b>回合
            </i>
            ，提供新的起始位置，并使用《与龙共舞》/《乌鸦的盛宴》家族卡牌
            <br />
            以及坦格利安的《龙母》B牌组。
          </>
        );
      case "struggle-in-the-north":
        return (
          <>
            <h5>
              非官方 <i>Struggle&nbsp;in&nbsp;the&nbsp;North</i> 变体
            </h5>
            这是一个仅适用于4人和5人的社区创建变体。
            <br />
            它与玩家较少的基础游戏非常相似，但不使用中立势力令牌，
            <br />
            而是分别将马泰尔家族和提利尔家族的南部领地设为封锁区域。
          </>
        );
      case "rumble-in-the-south":
        return (
          <>
            <h5>
              非官方 <i>Rumbe&nbsp;in&nbsp;the&nbsp;South</i> 变体
            </h5>
            这是一个仅适用于4人的社区创建变体。
            <br />
            史塔克家族和葛雷乔伊家族不参与游戏，因此派克被封锁，
            <br />
            北境的大部分地区也被封锁。
          </>
        );
      case "race-to-kings-landing":
        return (
          <>
            <h5>
              非官方 <i>Race&nbsp;to&nbsp;Kings&nbsp;Landing</i> 变体
            </h5>
            这是一个仅适用于5人的社区创建变体。
            <br />
            拜拉席恩家族不参与游戏，因此龙石岛被封锁。
          </>
        );
      case "no-kraken-for-dinner":
        return (
          <>
            <h5>
              非官方 <i>No&nbsp;Kraken&nbsp;for&nbsp;Dinner</i> 变体
            </h5>
            这是一个仅适用于5人的社区创建变体。
            <br />
            葛雷乔伊家族不参与游戏，因此派克被封锁。
          </>
        );
      case "learn-the-game":
        return (
          <>
            <h5>教学模式</h5>
            此模式允许仅2名玩家开始游戏，以便向朋友讲解基本机制。
            <br />
            此外，该模式可结合《龙母》扩展的附庸规则
            <br />
            以及"随机附庸分配"选项，使游戏在两名玩家间半可玩。
            <br />
            但是，此模式中的胜利不计入胜率。
          </>
        );
      default:
        return null;
    }
  }

  renderLobbySettings(): ReactNode {
    return (
      <Row className="mt-2 justify-content-center">
        <Col xs="auto" id="base-settings-col" className="no-gutters">
          <OverlayTrigger
            overlay={
              <Tooltip id="game-setups-tooltip" className="tooltip-w-100">
                {this.renderGameSetupsTooltipContent()}
              </Tooltip>
            }
            placement="top"
            delay={{ show: 250, hide: 750 }}
          >
            <Col xs="12">
              <select
                className="custom-select"
                id="game-setups"
                name="setups"
                value={this.gameSettings.setupId}
                onChange={(e) => this.onSetupChange(e.target.value)}
                style={{ marginBottom: "8px" }}
              >
                {this.createSetupItems()}
              </select>
            </Col>
          </OverlayTrigger>
          <Col xs="auto" className="d-flex justify-content-between">
            <div className="mr-2">
              <select
                id="player-count"
                name="playerCount"
                value={this.gameSettings.playerCount}
                onChange={(e) => this.onPlayerCountChange(e.target.value)}
                style={{ marginBottom: "8px" }}
              >
                {this.createPlayerCountItems()}
              </select>
              &nbsp;人
            </div>
            <OverlayTrigger
              overlay={
                <Tooltip id="vp-count-setting-tooltip">
                  定义赢得游戏所需的胜利点数。
                </Tooltip>
              }
            >
              <div>
                <select
                  id="vp-count-setting"
                  value={this.gameSettings.victoryPointsCountNeededToWin}
                  onChange={(e) => this.onVpCountChange(e.target.value)}
                  style={{ marginBottom: "8px" }}
                >
                  <option key="6" value={6}>
                    6
                  </option>
                  <option key="7" value={7}>
                    7
                  </option>
                  <option key="8" value={8}>
                    8
                  </option>
                  <option key="9" value={9}>
                    9
                  </option>
                  <option key="10" value={10}>
                    10
                  </option>
                  <option key="11" value={11}>
                    11
                  </option>
                  <option key="12" value={12}>
                    12
                  </option>
                  <option key="13" value={13}>
                    13
                  </option>
                  <option key="14" value={14}>
                    14
                  </option>
                  <option key="15" value={15}>
                    15
                  </option>
                </select>
                &nbsp;胜利点
              </div>
            </OverlayTrigger>
            {this.props.entireGame.gameSettings.playerCount >= 8 && (
              <OverlayTrigger
                overlay={
                  <Tooltip id="lt-count-setting-tooltip">
                    定义赢得游戏所需的忠诚令牌数量。
                  </Tooltip>
                }
              >
                <div>
                  <select
                    id="lt-count-setting"
                    value={this.gameSettings.loyaltyTokenCountNeededToWin}
                    onChange={(e) => this.onLtCountChange(e.target.value)}
                    style={{ marginBottom: "8px" }}
                  >
                    <option key="6" value={6}>
                      6
                    </option>
                    <option key="7" value={7}>
                      7
                    </option>
                    <option key="8" value={8}>
                      8
                    </option>
                    <option key="9" value={9}>
                      9
                    </option>
                    <option key="10" value={10}>
                      10
                    </option>
                    <option key="11" value={11}>
                      11
                    </option>
                    <option key="12" value={12}>
                      12
                    </option>
                    <option key="13" value={13}>
                      13
                    </option>
                    <option key="14" value={14}>
                      14
                    </option>
                    <option key="15" value={15}>
                      15
                    </option>
                  </select>
                  &nbsp;忠诚令牌
                </div>
              </OverlayTrigger>
            )}
          </Col>
          {this.props.entireGame.isFeastForCrows && (
            <Col xs="12">
              <FormCheck
                id="add-port-to-the-eyrie-setting"
                type="switch"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="add-port-to-the-eyrie-setting-tooltip">
                        启用后，鹰巢城将拥有一个港口，艾林家族在"商业冒险"（港口相关目标）中仅得1个胜利点。
                      </Tooltip>
                    }
                  >
                    <label htmlFor="add-port-to-the-eyrie-setting">
                      为鹰巢城添加港口
                    </label>
                  </OverlayTrigger>
                }
                checked={this.gameSettings.addPortToTheEyrie}
                onChange={() =>
                  this.changeGameSettings(
                    () =>
                      (this.gameSettings.addPortToTheEyrie =
                        !this.gameSettings.addPortToTheEyrie),
                  )
                }
              />
            </Col>
          )}
          <Col xs="12">
            <FormCheck
              id="adwd-house-cards"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="adwd-house-cards-tooltip">
                      启用后，将使用来自《与龙共舞》和《乌鸦的盛宴》扩展的家族卡牌。
                    </Tooltip>
                  }
                >
                  <label htmlFor="adwd-house-cards">
                    使用 <i>ADwD</i> 家族卡牌
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.adwdHouseCards}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.adwdHouseCards =
                      !this.gameSettings.adwdHouseCards),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="asos-house-cards-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="asos-house-cards-setting-tooltip">
                      启用后，将使用第一版扩展《剑刃风暴》中的家族卡牌。
                    </Tooltip>
                  }
                >
                  <label htmlFor="asos-house-cards-setting">
                    使用 <i>ASoS</i> 家族卡牌
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.asosHouseCards}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.asosHouseCards =
                      !this.gameSettings.asosHouseCards),
                )
              }
            />
          </Col>
          <Col xs="auto" className="d-flex justify-content-between">
            <FormCheck
              id="decks-evolution-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="decks-evolution-setting-tooltip">
                      这是一个社区变体规则，以基础游戏的家族卡牌开始。从第<b>5</b>回合起，每个家族在打出最后一张家族卡牌后将获得其替代牌组。
                    </Tooltip>
                  }
                >
                  <label htmlFor="decks-evolution-setting">
                    家族卡牌进化
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.houseCardsEvolution}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.houseCardsEvolution =
                      !this.gameSettings.houseCardsEvolution),
                )
              }
            />
            {this.gameSettings.houseCardsEvolution && (
              <div>
                <span className="ml-1">- 回合：</span>
                <select
                  id="decks-evolution-setting-round"
                  className="ml-2"
                  value={this.gameSettings.houseCardsEvolutionRound}
                  onChange={(e) =>
                    this.onHouseCardsEvolutionRoundChange(e.target.value)
                  }
                  style={{ marginBottom: "8px" }}
                >
                  <option key="2" value={2}>
                    2
                  </option>
                  <option key="3" value={3}>
                    3
                  </option>
                  <option key="4" value={4}>
                    4
                  </option>
                  <option key="5" value={5}>
                    5
                  </option>
                  <option key="6" value={6}>
                    6
                  </option>
                  <option key="7" value={7}>
                    7
                  </option>
                  <option key="8" value={8}>
                    8
                  </option>
                  <option key="9" value={9}>
                    9
                  </option>
                  <option key="10" value={10}>
                    10
                  </option>
                </select>
              </div>
            )}
          </Col>
          {this.props.entireGame.isCustomBalancingOptionAvailable(
            this.gameSettings,
          ) && (
            <Col xs="12">
              <FormCheck
                id="custom-balancing-setting"
                type="switch"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="custom-balancing-tooltip">
                        {this.props.entireGame.isMotherOfDragons ? (
                          <>
                            这是一个社区提案，旨在避免对坦格利安家族的早期围攻。详情请参阅
                            <br />
                            <a
                              href="https://www.boardgamedungeon.net/threads/my-balance-proposition-for-a-game-of-thrones-mother-of-dragons-expansion-targaryen.11/"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Tex的平衡提案
                            </a>
                            。
                          </>
                        ) : (
                          <>
                            这是一个社区提案，通过在雷德温海峡增加一艘船来改善提利尔家族的起始位置。
                          </>
                        )}
                      </Tooltip>
                    }
                    delay={{ show: 0, hide: 1500 }}
                    placement={isMobile ? "auto" : "bottom"}
                  >
                    <label htmlFor="custom-balancing-setting">
                      自定义平衡
                    </label>
                  </OverlayTrigger>
                }
                checked={this.gameSettings.customBalancing}
                onChange={() =>
                  this.changeGameSettings(
                    () =>
                      (this.gameSettings.customBalancing =
                        !this.gameSettings.customBalancing),
                  )
                }
              />
            </Col>
          )}
        </Col>
        <Col xs="6" lg="auto" id="mod-settings-col" className="no-gutters">
          <Col xs="12">
            <FormCheck
              id="vassals-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="vassals-tooltip">
                      未分配的家族将成为《龙母》扩展中引入的附庸。
                    </Tooltip>
                  }
                >
                  <label htmlFor="vassals-setting">MoD 附庸</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.vassals}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.vassals = !this.gameSettings.vassals),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="iron-bank-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="iron-bank-setting-tooltip">
                      启用来自《龙母》扩展的铁金库。所有玩家家族初始拥有7个权力令牌，而非5个。
                      <br />
                      <br />
                      <i>
                        注意：启用铁金库后，即使海洋命令被禁用，铁金库海洋命令仍然可用。
                      </i>
                    </Tooltip>
                  }
                >
                  <label htmlFor="iron-bank-setting">MoD 铁金库</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.ironBank}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.ironBank = !this.gameSettings.ironBank),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="sea-orders-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="sea-orders-tooltip">
                      启用来自《龙母》扩展的海洋命令令牌。
                    </Tooltip>
                  }
                >
                  <label htmlFor="sea-orders-setting">
                    MoD 海洋命令令牌
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.seaOrderTokens}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.seaOrderTokens =
                      !this.gameSettings.seaOrderTokens),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="gift-power-tokens-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="gift-power-tokens-tooltip">
                      玩家可以自由赠送权力令牌给其他玩家。
                    </Tooltip>
                  }
                >
                  <label htmlFor="gift-power-tokens-setting">
                    MoD 赠送权力令牌
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.allowGiftingPowerTokens}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.allowGiftingPowerTokens =
                      !this.gameSettings.allowGiftingPowerTokens),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="random-vassal-assignment-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="random-vassal-assignment-tooltip">
                      附庸将随机分配给玩家家族。
                    </Tooltip>
                  }
                >
                  <label htmlFor="random-vassal-assignment-setting">
                    随机附庸分配
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.randomVassalAssignment}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.randomVassalAssignment =
                      !this.gameSettings.randomVassalAssignment),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="dragon-war-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="dragon-war-tooltip">
                      坦格利安家族以外的所有家族将以龙取代其初始骑士。{" "}
                      <small>
                        <i>（灵感来自LordWazza）</i>
                      </small>
                    </Tooltip>
                  }
                >
                  <label htmlFor="dragon-war-setting">龙战</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.dragonWar}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.dragonWar =
                      !this.gameSettings.dragonWar),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="dragon-revenge-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="dragon-revenge-tooltip">
                      如果玩家只剩下一个非龙的陆地单位且没有城堡，该单位将变为龙。
                    </Tooltip>
                  }
                >
                  <label htmlFor="dragon-revenge-setting">龙之复仇</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.dragonRevenge}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.dragonRevenge =
                      !this.gameSettings.dragonRevenge),
                )
              }
            />
          </Col>
        </Col>
        <Col
          xs="6"
          lg="auto"
          id="extended-base-settings-col"
          className="no-gutters"
        >
          <Col xs="12">
            <FormCheck
              id="random-houses-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="random-houses-tooltip">
                      House assignments are created randomly.
                    </Tooltip>
                  }
                >
                  <label htmlFor="random-houses-setting">随机家族</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.randomHouses}
              onChange={() => this.onRandomHousesChange()}
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="random-chosen-houses-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="random-chosen-houses-tooltip">
                      仅随机交换已选定的家族分配。这允许您指定玩家和附庸家族，同时仍然随机化玩家家族分配。
                    </Tooltip>
                  }
                >
                  <label htmlFor="random-chosen-houses-setting">
                    随机选定家族
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.randomChosenHouses}
              onChange={() => this.onRandomChosenHousesChange()}
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="tides-of-battle-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="tides-of-battle-tooltip">
                      可选游戏模块，增加战斗的风险和不确定性。
                    </Tooltip>
                  }
                >
                  <label htmlFor="tides-of-battle-setting">
                    战潮
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.tidesOfBattle}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.tidesOfBattle =
                      !this.gameSettings.tidesOfBattle),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="remove-tob3-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="remove-tob3-setting-tooltip">
                      启用后，战潮牌组中的3点卡将被移除。
                    </Tooltip>
                  }
                >
                  <label htmlFor="remove-tob3-setting">
                    从战潮移除3点卡
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.removeTob3}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.removeTob3 =
                      !this.gameSettings.removeTob3),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="remove-tob-skulls-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="remove-tob-skulls-setting-tooltip">
                      启用后，战潮牌组中的骷髅牌将被移除。
                    </Tooltip>
                  }
                >
                  <label htmlFor="remove-tob-skulls-setting">
                    从战潮移除骷髅牌
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.removeTobSkulls}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.removeTobSkulls =
                      !this.gameSettings.removeTobSkulls),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="limit-tob2-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="limit-tob2-setting-tooltip">
                      启用后，战潮牌组中的2点卡数量将从四张减少为两张。
                    </Tooltip>
                  }
                >
                  <label htmlFor="limit-tob2-setting">限制战潮2点卡</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.limitTob2}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.limitTob2 =
                      !this.gameSettings.limitTob2),
                )
              }
            />
          </Col>
        </Col>
        <Col xs="6" lg="auto" id="custom-settings-col" className="no-gutters">
          <Col xs="12">
            <FormCheck
              id="mixed-wd1-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="mixed-wd1-setting-tooltip">
                      启用后，一张<i>征召</i>卡将被<i>集结男儿</i>替换，一张<i>刀锋王座</i>卡将被<i>权力之重</i>替换，<i>夏末时光</i>卡将被<i>饥荒</i>替换。
                    </Tooltip>
                  }
                >
                  <label htmlFor="mixed-wd1-setting">
                    混合维斯特洛牌组1
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.mixedWesterosDeck1}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.mixedWesterosDeck1 =
                      !this.gameSettings.mixedWesterosDeck1),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="westeros-phase-variant-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="westeros-phase-variant-tooltip">
                      玩家可以随时查看每个牌组的下3张维斯特洛牌。
                    </Tooltip>
                  }
                >
                  <label htmlFor="westeros-phase-variant-setting">
                    CoK 维斯特洛阶段
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.cokWesterosPhase}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.cokWesterosPhase =
                      !this.gameSettings.cokWesterosPhase),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="endless-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="endless-setting-tooltip">
                      The number of game rounds is increased to 1000.
                    </Tooltip>
                  }
                >
                  <label htmlFor="endless-setting">无限</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.endless}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.endless = !this.gameSettings.endless),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="faceless-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="faceless-setting-tooltip">
                      Player names will be hidden and revealed after the game
                      ends.
                    </Tooltip>
                  }
                >
                  <label htmlFor="faceless-setting">无面者</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.faceless}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.faceless = !this.gameSettings.faceless),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="fog-of-war-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="fog-of-war-setting-tooltip">
                      将可见范围限制为己方控制区域、相邻区域以及进攻或被攻击的区域。
                    </Tooltip>
                  }
                >
                  <label htmlFor="fog-of-war-setting">
                    战争迷雾 <i>（测试版！）</i>
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.fogOfWar}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.fogOfWar = !this.gameSettings.fogOfWar),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="no-private-chats-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="no-private-chats-setting-tooltip">
                      玩家将无法创建私人聊天室。
                    </Tooltip>
                  }
                >
                  <label htmlFor="no-private-chats-setting">
                    禁用私人聊天
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.noPrivateChats}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.noPrivateChats =
                      !this.gameSettings.noPrivateChats),
                )
              }
            />
          </Col>
        </Col>
        <Col xs="6" lg="auto" id="custom-settings-2-col" className="no-gutters">
          <Col xs="12">
            <FormCheck
              id="preceding-mustering-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="preceding-mustering-tooltip">
                      游戏开始前，所有玩家可以在其城堡中像征召事件一样招募单位。
                    </Tooltip>
                  }
                >
                  <label htmlFor="preceding-mustering-setting">
                    提前征召
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.precedingMustering}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.precedingMustering =
                      !this.gameSettings.precedingMustering),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="random-start-positions-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="random-start-positions-setting-tooltip">
                      家族随机更换其起始位置。
                    </Tooltip>
                  }
                >
                  <label htmlFor="random-start-positions-setting">
                    随机起始位置
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.randomStartPositions}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.randomStartPositions =
                      !this.gameSettings.randomStartPositions),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="use-vassal-positions-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="use-vassal-positions-tooltip">
                      玩家家族也将以附庸起始位置开始游戏。
                    </Tooltip>
                  }
                >
                  <label htmlFor="use-vassal-positions-setting">
                    附庸起始位置
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.useVassalPositions}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.useVassalPositions =
                      !this.gameSettings.useVassalPositions),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="hold-vps-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="hold-vps-setting-tooltip">
                      When this option is enabled, players do not win
                      immediately upon reaching the required number of victory
                      points. Instead, they must hold the required victory
                      points until the end of the round to win.
                    </Tooltip>
                  }
                >
                  <label htmlFor="hold-vps-setting">持有胜利点</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.holdVictoryPointsUntilEndOfRound}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.holdVictoryPointsUntilEndOfRound =
                      !this.gameSettings.holdVictoryPointsUntilEndOfRound),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="tournament-mode-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="tournament-mode-tooltip">
                      此选项适用于锦标赛。它将禁用以下投票：
                      <br />
                      提供替换、替换附庸、交换家族、延长玩家时钟、宣布胜者、中止游戏和结束游戏。
                    </Tooltip>
                  }
                >
                  <label htmlFor="tournament-mode-setting">
                    锦标赛模式
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.tournamentMode}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.tournamentMode =
                      !this.gameSettings.tournamentMode),
                )
              }
            />
          </Col>
        </Col>
        <Col xs="6" lg="auto" id="draft-settings-col" className="no-gutters">
          <Col xs="12">
            <FormCheck
              id="draft-house-cards-settings"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="draft-house-cards-tooltip">
                      玩家将在游戏开始前以随机顺序逐步选取家族卡牌。
                      <br />
                      若启用<b>选取影响力轨道</b>，玩家还可以选择在影响力轨道上占据一个位置，而非选取家族卡牌。
                      <br />
                      家族卡牌可从所有第二版基础游戏及扩展（ASoS、ADwD、AFfC、MoD）的家族卡牌中选择。
                    </Tooltip>
                  }
                >
                  <label htmlFor="draft-house-cards-settings">
                    选秀家族卡牌
                  </label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.draftHouseCards}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.draftHouseCards =
                      !this.gameSettings.draftHouseCards),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="thematic-draft-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="thematic-draft-tooltip">
                      玩家从各自家族的可用牌组中同时进行家族卡牌选秀。
                    </Tooltip>
                  }
                >
                  <label htmlFor="thematic-draft-setting">主题选秀</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.thematicDraft}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.thematicDraft =
                      !this.gameSettings.thematicDraft),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="random-draft-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="random-draft-tooltip">
                      玩家将随机获得家族卡牌和影响力位置。可与<b>限制选秀</b>组合使用。
                    </Tooltip>
                  }
                >
                  <label htmlFor="random-draft-setting">随机选秀</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.randomDraft}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.randomDraft =
                      !this.gameSettings.randomDraft),
                )
              }
            />
          </Col>
          <Col xs="12">
            <FormCheck
              id="draft-map-setting"
              type="switch"
              label={
                <OverlayTrigger
                  overlay={
                    <Tooltip id="draft-map-tooltip">
                      <p>
                        玩家可以通过添加或移除单位、权力令牌或驻军来调整起始位置。
                        <br />
                        <small>
                          任何时候都必须遵守单位和补给限制。
                        </small>
                      </p>
                      <p>
                        无主领地将在家族间公平分配：
                        <ul>
                          <li>
                            只有一个相邻家族的领地将分配给该家族。
                          </li>
                          <li>
                            有多个相邻家族的领地保持未分配状态。
                          </li>
                        </ul>
                        游戏开始前，所有玩家必须确认更改。
                      </p>
                    </Tooltip>
                  }
                >
                  <label htmlFor="draft-map-setting">选秀场景</label>
                </OverlayTrigger>
              }
              checked={this.gameSettings.draftMap}
              onChange={() =>
                this.changeGameSettings(
                  () =>
                    (this.gameSettings.draftMap = !this.gameSettings.draftMap),
                )
              }
            />
          </Col>
        </Col>
        {this.gameSettings.draftHouseCards && (
          <Col
            xs="6"
            lg="auto"
            id="draft-decks-settings-col"
            className="no-gutters"
          >
            <Col xs="12">
              <FormCheck
                id="draft-tracks-settings"
                type="switch"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="draft-tracks-tooltip">
                        启用后，玩家可以在选秀回合中选择在三条影响力轨道之一上占据位置，而非选取家族卡牌。
                        <br />
                        若在随机选秀或盲选模式中启用，影响力轨道也将与家族卡牌一起随机分配。
                      </Tooltip>
                    }
                  >
                    <label htmlFor="draft-tracks-settings">
                      选取影响力轨道
                    </label>
                  </OverlayTrigger>
                }
                checked={this.gameSettings.draftTracks}
                onChange={() =>
                  this.changeGameSettings(
                    () =>
                      (this.gameSettings.draftTracks =
                        !this.gameSettings.draftTracks),
                  )
                }
              />
            </Col>
            <Col xs="12">
              <FormCheck
                id="limited-draft-setting"
                type="switch"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="limited-draft-tooltip">
                        此选项将移除未参与游戏的家族的卡牌牌组。
                      </Tooltip>
                    }
                  >
                    <label htmlFor="limited-draft-setting">限制选秀</label>
                  </OverlayTrigger>
                }
                checked={this.gameSettings.limitedDraft}
                onChange={() =>
                  this.changeGameSettings(
                    () =>
                      (this.gameSettings.limitedDraft =
                        !this.gameSettings.limitedDraft),
                  )
                }
              />
            </Col>
            {this.gameSettings.randomDraft && (
              <>
                <Col xs="12">
                  <FormCheck
                    id="blind-draft-setting"
                    type="switch"
                    label={
                      <OverlayTrigger
                        overlay={
                          <Tooltip id="blind-draft-tooltip">
                            玩家将随机获得家族卡牌和影响力位置。家族卡牌在整个游戏过程中保持隐藏。可与<i>限制选秀</i>组合使用。
                          </Tooltip>
                        }
                      >
                        <label htmlFor="blind-draft-setting">盲选</label>
                      </OverlayTrigger>
                    }
                    checked={this.gameSettings.blindDraft}
                    onChange={() =>
                      this.changeGameSettings(
                        () =>
                          (this.gameSettings.blindDraft =
                            !this.gameSettings.blindDraft),
                      )
                    }
                  />
                </Col>
                <Col xs="12">
                  <FormCheck
                    id="perpetuum-draft-setting"
                    type="switch"
                    label={
                      <OverlayTrigger
                        overlay={
                          <Tooltip id="perpetuum-draft-tooltip">
                            每次打出最后一张家族卡牌后，玩家将获得一副新牌组。
                          </Tooltip>
                        }
                      >
                        <label htmlFor="perpetuum-draft-setting">
                          永续随机
                        </label>
                      </OverlayTrigger>
                    }
                    checked={this.gameSettings.perpetuumRandom}
                    onChange={() =>
                      this.changeGameSettings(
                        () =>
                          (this.gameSettings.perpetuumRandom =
                            !this.gameSettings.perpetuumRandom),
                      )
                    }
                  />
                </Col>
              </>
            )}
            <Col xs="12">
              <FormCheck
                id="base-deck-setting"
                type="checkbox"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="base-deck-setting-tooltip">
                        此选项添加<b>第二版基础游戏</b>牌组以及<b>艾林</b>和<b>坦格利安</b>的<b>龙母A</b>牌组。
                      </Tooltip>
                    }
                  >
                    <label htmlFor="base-deck-setting">
                      第二版基础与MoD A
                    </label>
                  </OverlayTrigger>
                }
                checked={
                  (this.gameSettings.selectedDraftDecks &
                    HouseCardDecks.BaseAndModA) ==
                  HouseCardDecks.BaseAndModA
                }
                onChange={(e) =>
                  this.selectHouseCardDeck(e, HouseCardDecks.BaseAndModA)
                }
              />
            </Col>
            <Col xs="12">
              <FormCheck
                id="alternative-deck-setting"
                type="checkbox"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="alternative-deck-setting-tooltip">
                        此选项添加基础游戏家族的<b>与龙共舞</b>扩展牌组、<b>艾林</b>的<b>乌鸦的盛宴</b>牌组以及<b>坦格利安</b>的<b>龙母B</b>牌组。
                      </Tooltip>
                    }
                  >
                    <label htmlFor="alternative-deck-setting">
                      DwD、FfC与MoD B
                    </label>
                  </OverlayTrigger>
                }
                checked={
                  (this.gameSettings.selectedDraftDecks &
                    HouseCardDecks.DwdFfcModB) ==
                  HouseCardDecks.DwdFfcModB
                }
                onChange={(e) =>
                  this.selectHouseCardDeck(e, HouseCardDecks.DwdFfcModB)
                }
              />
            </Col>
            <Col xs="12">
              <FormCheck
                id="sos-deck-setting"
                type="checkbox"
                label={
                  <OverlayTrigger
                    overlay={
                      <Tooltip id="sos-deck-setting-tooltip">
                        此选项添加<b>剑刃风暴</b>扩展的牌组以及<b>艾林</b>和<b>坦格利安</b>的<b>龙母A</b>牌组。
                      </Tooltip>
                    }
                  >
                    <label htmlFor="sos-deck-setting">SoS与MoD A</label>
                  </OverlayTrigger>
                }
                checked={
                  (this.gameSettings.selectedDraftDecks &
                    HouseCardDecks.StormOfSwords) ==
                  HouseCardDecks.StormOfSwords
                }
                onChange={(e) =>
                  this.selectHouseCardDeck(e, HouseCardDecks.StormOfSwords)
                }
              />
            </Col>
          </Col>
        )}
      </Row>
    );
  }

  createSetupItems(): ReactNode {
    const items: JSX.Element[] = [];

    allGameSetups.forEach((setupData, setupId) => {
      items.push(
        <option key={setupId} value={setupId}>
          {setupData.name}
        </option>,
      );
    });

    return items;
  }

  createPlayerCountItems(): ReactNode {
    const items: JSX.Element[] = [];

    const playerSetups = getGameSetupContainer(
      this.gameSettings.setupId,
    ).playerSetups;

    playerSetups.forEach((gameSetup) => {
      items.push(
        <option key={gameSetup.playerCount} value={gameSetup.playerCount}>
          {gameSetup.playerCount}
        </option>,
      );
    });

    return items;
  }

  onSetupChange(newVal: string): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    this.gameSettings.setupId = newVal;

    // On setup change set player count to it's default value which should be the highest value (last element)
    const container = getGameSetupContainer(newVal);
    const playerCounts = container.playerSetups.map(
      (playerSetup) => playerSetup.playerCount,
    );
    const defaultPlayerCount = playerCounts[playerCounts.length - 1];
    this.gameSettings.playerCount = defaultPlayerCount;

    this.changeGameSettings();
  }

  onPlayerCountChange(newVal: string): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    this.gameSettings.playerCount = parseInt(newVal);

    this.changeGameSettings();
  }

  onInitialLiveClockChange(newVal: string): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    this.gameSettings.initialLiveClock = parseInt(newVal);

    this.changeGameSettings();
  }

  onVpCountChange(newVal: string): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    this.gameSettings.victoryPointsCountNeededToWin = parseInt(newVal);

    this.changeGameSettings();
  }

  onLtCountChange(newVal: string): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    this.gameSettings.loyaltyTokenCountNeededToWin = parseInt(newVal);

    this.changeGameSettings();
  }

  onHouseCardsEvolutionRoundChange(newVal: string): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    if (!this.gameSettings.houseCardsEvolution) {
      return;
    }

    this.gameSettings.houseCardsEvolutionRound = parseInt(newVal);

    this.changeGameSettings();
  }

  onRandomChosenHousesChange(): void {
    if (
      !this.entireGame.gameSettings.randomChosenHouses &&
      this.entireGame.gameSettings.randomHouses
    ) {
      return;
    }

    this.changeGameSettings(
      () =>
        (this.entireGame.gameSettings.randomChosenHouses =
          !this.entireGame.gameSettings.randomChosenHouses),
    );
  }

  onRandomHousesChange(): void {
    if (
      !this.entireGame.gameSettings.randomHouses &&
      this.entireGame.gameSettings.randomChosenHouses
    ) {
      return;
    }

    this.changeGameSettings(
      () =>
        (this.entireGame.gameSettings.randomHouses =
          !this.entireGame.gameSettings.randomHouses),
    );
  }

  /**
   * Helper function to modify gameSettings and update the game settings.
   * @param action Function that modifies gameSettings
   */
  changeGameSettings(action: () => void = () => {}): void {
    if (!this.canChangeGameSettings) {
      return;
    }

    action();

    this.props.entireGame.updateGameSettings(this.gameSettings);
  }

  selectHouseCardDeck(
    e: React.ChangeEvent<HTMLInputElement>,
    deck: HouseCardDecks,
  ): void {
    if (e.target.checked) {
      this.gameSettings.selectedDraftDecks |= deck;
    } else {
      this.gameSettings.selectedDraftDecks &= ~deck;
    }
    this.changeGameSettings();
  }
}
