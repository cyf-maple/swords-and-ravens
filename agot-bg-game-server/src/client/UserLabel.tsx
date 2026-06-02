/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Component, ReactNode } from "react";
import User from "../server/User";
import React from "react";
import { observer } from "mobx-react";
import { faWifi } from "@fortawesome/free-solid-svg-icons/faWifi";
import Tooltip from "react-bootstrap/Tooltip";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import GameClient from "./GameClient";
import LobbyGameState from "../common/lobby-game-state/LobbyGameState";
import IngameGameState from "../common/ingame-game-state/IngameGameState";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Nav, Navbar, NavDropdown } from "react-bootstrap";
import Player from "../common/ingame-game-state/Player";
import ConditionalWrap from "./utils/ConditionalWrap";
import { faUserGear } from "@fortawesome/free-solid-svg-icons";
import clonesImage from "../../public/images/icons/clones.svg";
import getElapsedSeconds from "../utils/getElapsedSeconds";
import { secondsToString } from "./utils/secondsToString";
import classNames from "classnames";

interface UserLabelProps {
  gameClient: GameClient;
  gameState: IngameGameState | LobbyGameState;
  user: User;
}

@observer
export default class UserLabel extends Component<UserLabelProps> {
  get user(): User {
    return this.props.user;
  }

  get ingame(): IngameGameState | null {
    if (this.props.gameState instanceof IngameGameState) {
      return this.props.gameState;
    }
    return null;
  }

  get player(): Player | null {
    if (!this.ingame) {
      return null;
    }

    return this.ingame.players.get(this.user);
  }

  render(): ReactNode {
    const canActAsOwner =
      this.props.gameState.entireGame.canActAsOwner(this.user) &&
      !this.props.gameState.entireGame.gameSettings.faceless;
    const isRealOwner = this.props.gameState.entireGame.isRealOwner(this.user);

    return (
      <Navbar variant="dark" className="no-space-around">
        <Navbar.Brand className="no-space-around">
          <small>
            <OverlayTrigger
              overlay={
                <Tooltip id={`${this.user.id}-connection-tooltip`}>
                  {this.user.connected ? "已连接" : "已断开"}
                </Tooltip>
              }
            >
              <FontAwesomeIcon
                icon={faWifi}
                className={this.user.connected ? "text-success" : "text-danger"}
              />
            </OverlayTrigger>
            {!this.props.gameState.entireGame.gameSettings.private &&
              this.user.otherUsersFromSameNetwork.size > 0 &&
              this.renderOtherUsersFromSameNetworkTooltip()}
            {canActAsOwner && (
              <>
                <OverlayTrigger
                  overlay={
                    <Tooltip id={`${this.user.id}-owner-tooltip`}>
                      Game host{!isRealOwner ? " deputy" : ""}
                    </Tooltip>
                  }
                >
                  <FontAwesomeIcon
                    icon={faUserGear}
                    style={{ marginLeft: 5 }}
                  />
                </OverlayTrigger>
              </>
            )}
          </small>
        </Navbar.Brand>
        <Navbar.Collapse
          id={`navbar-${this.user.id}`}
          className="no-space-around"
        >
          <Nav className="no-space-around">
            <NavDropdown
              id={`nav-dropdown-${this.user.id}`}
              style={{ position: "static" }}
              className="no-gutters"
              title={
                <span
                  className={classNames("userlabel", {
                    "might-overflow ingame-userlabel": this.ingame != null,
                  })}
                >
                  {this.user.name}
                </span>
              }
            >
              {this.props.gameState.entireGame.gameSettings.faceless ? (
                <NavDropdown.Item className="text-center px-1 enabled" disabled>
                  {this.renderNameAndTimeElapsedDropDownItem()}
                </NavDropdown.Item>
              ) : (
                <NavDropdown.Item
                  className="text-center px-1"
                  href={`/user/${this.user.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Show profile of
                  {this.renderNameAndTimeElapsedDropDownItem()}
                </NavDropdown.Item>
              )}
              {this.renderIngameDropdownItems()}
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Navbar>
    );
  }

  private renderNameAndTimeElapsedDropDownItem(): ReactNode {
    return (
      <>
        <div className="text-larger">
          <b>{this.user.name}</b>
        </div>
        {this.player?.waitedForData != null &&
          !this.player.waitedForData.handled &&
          this.props.gameState.entireGame.now.getTime() > 0 && (
            <OverlayTrigger
              overlay={
                <Tooltip id={`waiting-for-user-${this.user.id}-action-tooltip`}>
                  <small>
                    Time elapsed since waiting for player action <i>(hh:mm)</i>
                  </small>
                </Tooltip>
              }
            >
              <small>
                {secondsToString(
                  getElapsedSeconds(this.player.waitedForData.date),
                )}
              </small>
            </OverlayTrigger>
          )}
      </>
    );
  }

  renderOtherUsersFromSameNetworkTooltip(): ReactNode {
    if (this.props.gameState.entireGame.gameSettings.faceless && this.ingame) {
      return null;
    }

    return (
      <OverlayTrigger
        placement="auto"
        overlay={
          <Tooltip id={`${this.user.id}-other-users-with-same-ip-tooltip`}>
            These users {this.ingame ? "play" : "joined"} from the same network
            as {this.user.name}:
            <br />
            <br />
            {Array.from(this.user.otherUsersFromSameNetwork).map((usr) => (
              <div key={`same-network-user_${usr}`}>{usr}</div>
            ))}
          </Tooltip>
        }
      >
        <img
          src={clonesImage}
          width="18"
          style={{ marginLeft: 5, marginTop: -3 }}
        />
      </OverlayTrigger>
    );
  }

  renderIngameDropdownItems(): ReactNode {
    if (!this.ingame) {
      return null;
    }

    const ingame = this.ingame;

    const {
      result: canLaunchReplacePlayerVote,
      reason: canLaunchReplacePlayerVoteReason,
    } = ingame.canLaunchReplacePlayerVote(
      this.props.gameClient.authenticatedUser,
    );
    const {
      result: canLaunchReplacePlayerByVassalVote,
      reason: canLaunchReplacePlayerByVassalVoteReason,
    } = ingame.canLaunchReplacePlayerVote(
      this.props.gameClient.authenticatedUser,
      true,
      this.player!.house,
    );
    const {
      result: canLaunchSwapHousesVote,
      reason: canLaunchSwapHousesVoteReason,
    } = ingame.canLaunchSwapHousesVote(
      this.props.gameClient.authenticatedUser,
      this.player!,
    );
    const {
      result: canLaunchDeclareWinnerVote,
      reason: canLaunchDeclareWinnerVoteReason,
    } = ingame.canLaunchDeclareWinnerVote(
      this.props.gameClient.authenticatedUser,
    );
    return (
      <>
        <NavDropdown.Divider />
        <ConditionalWrap
          condition={!canLaunchReplacePlayerVote}
          wrap={(children) => (
            <OverlayTrigger
              overlay={
                <Tooltip id="replace-player-tooltip">
                  {canLaunchReplacePlayerVoteReason == "already-playing"
                    ? "您已在本游戏中"
                    : canLaunchReplacePlayerVoteReason == "ongoing-vote"
                      ? "已有投票进行中"
                      : canLaunchReplacePlayerVoteReason == "game-cancelled"
                        ? "游戏已被取消"
                        : canLaunchReplacePlayerVoteReason == "game-ended"
                          ? "游戏已结束"
                          : canLaunchReplacePlayerVoteReason == "game-paused"
                            ? "须先恢复游戏"
                            : canLaunchReplacePlayerVoteReason ==
                                "forbidden-in-tournament-mode"
                              ? "锦标赛模式不允许替换玩家"
                              : "无法发起投票"}
                </Tooltip>
              }
              placement="auto"
            >
              {children}
            </OverlayTrigger>
          )}
        >
          <div id="replace-player-tooltip-wrapper">
            <NavDropdown.Item
              className="px-2"
              onClick={() => this.onLaunchReplacePlayerVoteClick()}
              disabled={!canLaunchReplacePlayerVote}
            >
              提议替换此玩家
            </NavDropdown.Item>
          </div>
        </ConditionalWrap>
        <NavDropdown.Divider />
        <ConditionalWrap
          condition={!canLaunchReplacePlayerByVassalVote}
          wrap={(children) => (
            <OverlayTrigger
              overlay={
                <Tooltip id="replace-player-by-vassal-tooltip">
                  {canLaunchReplacePlayerByVassalVoteReason == "ongoing-vote"
                    ? "已有投票进行中"
                    : canLaunchReplacePlayerByVassalVoteReason ==
                        "game-cancelled"
                      ? "游戏已被取消"
                      : canLaunchReplacePlayerByVassalVoteReason == "game-ended"
                        ? "游戏已结束"
                        : canLaunchReplacePlayerByVassalVoteReason ==
                            "only-players-can-vote"
                          ? "只有玩家可以投票"
                          : canLaunchReplacePlayerByVassalVoteReason ==
                              "game-paused"
                            ? "须先恢复游戏"
                            : canLaunchReplacePlayerByVassalVoteReason ==
                                "min-player-count-reached"
                              ? "已达最低玩家数量"
                              : canLaunchReplacePlayerByVassalVoteReason ==
                                  "vassalizing-yourself-is-forbidden"
                                ? "为防止滥用，您不能再将自己设为附庸"
                                : canLaunchReplacePlayerByVassalVoteReason ==
                                    "only-possible-when-defeated"
                                  ? "只有当家族被视为失败时才能替换为附庸"
                                  : canLaunchReplacePlayerByVassalVoteReason ==
                                      "ongoing-draft"
                                    ? "选秀模式下玩家不能被附庸替换"
                                    : "无法发起投票"}
                </Tooltip>
              }
              placement="auto"
            >
              {children}
            </OverlayTrigger>
          )}
        >
          <div id="replace-by-vassal-tooltip-wrapper">
            <NavDropdown.Item
              className="px-2"
              onClick={() => this.onLaunchReplacePlayerByVassalVoteClick()}
              disabled={!canLaunchReplacePlayerByVassalVote}
            >
              发起投票将此玩家替换为附庸
            </NavDropdown.Item>
          </div>
        </ConditionalWrap>
        <NavDropdown.Divider />
        <ConditionalWrap
          condition={!canLaunchSwapHousesVote}
          wrap={(children) => (
            <OverlayTrigger
              overlay={
                <Tooltip id="swap-houses-tooltip">
                  {canLaunchSwapHousesVoteReason == "ongoing-vote"
                    ? "已有投票进行中"
                    : canLaunchSwapHousesVoteReason == "game-cancelled"
                      ? "游戏已被取消"
                      : canLaunchSwapHousesVoteReason == "game-ended"
                        ? "游戏已结束"
                        : canLaunchSwapHousesVoteReason ==
                            "only-players-can-vote"
                          ? "只有玩家可以投票"
                          : canLaunchSwapHousesVoteReason ==
                              "cannot-swap-with-yourself"
                            ? "您不能与自己互换家族"
                            : canLaunchSwapHousesVoteReason ==
                                "secret-objectives-chosen"
                              ? `您或 ${this.player!.user.name} 已选择了秘密目标`
                              : canLaunchSwapHousesVoteReason ==
                                  "forbidden-in-tournament-mode"
                                ? "锦标赛模式不允许互换家族"
                                : "无法发起投票"}
                </Tooltip>
              }
              placement="auto"
            >
              {children}
            </OverlayTrigger>
          )}
        >
          <div id="swap-houses-tooltip-wrapper">
            <NavDropdown.Item
              className="px-2"
              onClick={() => this.onLaunchSwapHousesVoteClick()}
              disabled={!canLaunchSwapHousesVote}
            >
              发起投票与此玩家互换家族
            </NavDropdown.Item>
          </div>
        </ConditionalWrap>
        <NavDropdown.Divider />
        <ConditionalWrap
          condition={!canLaunchDeclareWinnerVote}
          wrap={(children) => (
            <OverlayTrigger
              overlay={
                <Tooltip id="declare-winner-tooltip">
                  {canLaunchDeclareWinnerVoteReason == "ongoing-vote"
                    ? "已有投票进行中"
                    : canLaunchDeclareWinnerVoteReason == "game-cancelled"
                      ? "游戏已被取消"
                      : canLaunchDeclareWinnerVoteReason == "game-ended"
                        ? "游戏已结束"
                        : canLaunchDeclareWinnerVoteReason ==
                            "only-players-can-vote"
                          ? "只有玩家可以投票"
                          : canLaunchDeclareWinnerVoteReason ==
                              "forbidden-in-tournament-mode"
                            ? "锦标赛模式不允许宣布获胜者"
                            : "无法发起投票"}
                </Tooltip>
              }
              placement="auto"
            >
              {children}
            </OverlayTrigger>
          )}
        >
          <div id="declare-winner-tooltip-wrapper">
            <NavDropdown.Item
              className="px-2"
              onClick={() => this.onLaunchDeclareWinnerClick()}
              disabled={!canLaunchDeclareWinnerVote}
            >
              发起投票宣布 {this.player!.house.name} 获胜
            </NavDropdown.Item>
          </div>
        </ConditionalWrap>
      </>
    );
  }

  onLaunchReplacePlayerVoteClick(): void {
    if (!this.ingame) {
      throw new Error(
        "`launchReplacePlayerVote` called when the game was not in IngameGameState",
      );
    }

    if (
      window.confirm(
        `您要发起投票替换控制 ${this.player!.house.name} 家族的 ${this.player!.user.name} 吗？`,
      )
    ) {
      this.ingame.launchReplacePlayerVote(this.player!);
    }
  }

  onLaunchReplacePlayerByVassalVoteClick(): void {
    if (!this.ingame) {
      throw new Error(
        "`launchReplacePlayerVote` called when the game was not in IngameGameState",
      );
    }

    if (
      window.confirm(
        `您要发起投票将控制 ${this.player!.house.name} 家族的 ${this.player!.user.name} 替换为附庸吗？`,
      )
    ) {
      this.ingame.launchReplacePlayerByVassalVote(this.player!);
    }
  }

  onLaunchSwapHousesVoteClick(): void {
    if (!this.ingame) {
      throw new Error(
        "`onLaunchSwapHousesVoteClick` called when the game was not in IngameGameState",
      );
    }

    if (
      window.confirm(
        `您要发起投票与控制 ${this.player!.house.name} 家族的 ${this.player!.user.name} 互换家族吗？`,
      )
    ) {
      this.ingame.launchSwapHousesVote(this.player!);
    }
  }

  onLaunchDeclareWinnerClick(): void {
    if (!this.ingame) {
      throw new Error(
        "`onLaunchDeclareWinnerClick` called when the game was not in IngameGameState",
      );
    }

    if (
      window.confirm(
        `您要发起投票宣布 ${this.player!.house.name} 家族获胜吗？`,
      )
    ) {
      this.ingame.launchDeclareWinnerVote(this.player!.house);
    }
  }
}
