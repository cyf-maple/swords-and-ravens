import { Component, ReactNode } from "react";
import * as React from "react";
import FormCheck from "react-bootstrap/FormCheck";
import Col from "react-bootstrap/Col";
import { OverlayTrigger, Tooltip, Row } from "react-bootstrap";
import User from "../server/User";
import EntireGame from "../common/EntireGame";
import IngameGameState from "../common/ingame-game-state/IngameGameState";
import { observable } from "mobx";
import { observer } from "mobx-react";

interface UserSettingsComponentProps {
  entireGame: EntireGame;
  user: User | null;
}

@observer
export default class UserSettingsComponent extends Component<UserSettingsComponentProps> {
  @observable mapScrollbar = false;
  @observable chatHouseNames = false;
  @observable gameStateColumnRight = false;

  render(): ReactNode {
    return (
      <>
        {this.props.user &&
          this.props.entireGame.childGameState instanceof IngameGameState && (
            <div className="mt-3">
              <Row>
                <Col xs="auto">
                  <FormCheck
                    id="chat-house-names-setting"
                    type="switch"
                    label={
                      <OverlayTrigger
                        overlay={
                          <Tooltip id="chat-house-names-tooltip">
                            在聊天窗口中显示家族名。
                          </Tooltip>
                        }
                      >
                        <label htmlFor="chat-house-names-setting">
                          聊天显示家族名
                        </label>
                      </OverlayTrigger>
                    }
                    checked={this.chatHouseNames}
                    onChange={() => {
                      this.chatHouseNames = !this.chatHouseNames;
                      this.changeUserSettings();
                    }}
                  />
                </Col>
              </Row>
              <Row>
                <Col xs="auto">
                  <FormCheck
                    id="map-scrollbar-setting"
                    type="switch"
                    label={
                      <OverlayTrigger
                        overlay={
                          <Tooltip id="map-scrollbar-tooltip">
                            将地图高度调整到与窗口一致，并启用滚动条。移动设备不受影响。
                          </Tooltip>
                        }
                      >
                        <label htmlFor="map-scrollbar-setting">
                          地图滚动条（仅桌面端）
                        </label>
                      </OverlayTrigger>
                    }
                    checked={this.mapScrollbar}
                    onChange={() => {
                      this.mapScrollbar = !this.mapScrollbar;
                      this.changeUserSettings();
                    }}
                  />
                </Col>
              </Row>
              <Row>
                <Col xs="auto">
                  <FormCheck
                    id="game-state-column-right-setting"
                    type="switch"
                    label={
                      <OverlayTrigger
                        overlay={
                          <Tooltip id="game-state-column-right-setting-tooltip">
                            交换家族栏与游戏状态栏的位置，将游戏状态显示在地图右侧。
                          </Tooltip>
                        }
                      >
                        <label htmlFor="game-state-column-right-setting">
                          在右侧显示游戏状态
                        </label>
                      </OverlayTrigger>
                    }
                    checked={this.gameStateColumnRight}
                    onChange={() => {
                      this.gameStateColumnRight = !this.gameStateColumnRight;
                      this.changeUserSettings();
                    }}
                  />
                </Col>
              </Row>
              <Row className="justify-content-center mt-1 mb-1">
                <a
                  href="https://faq.swordsandravens.net"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  常见问题
                </a>
              </Row>
            </div>
          )}
      </>
    );
  }

  componentDidMount(): void {
    if (this.props.user) {
      this.mapScrollbar = this.props.user.settings.mapScrollbar;
      this.chatHouseNames = this.props.user.settings.chatHouseNames;
      this.gameStateColumnRight = this.props.user.settings.gameStateColumnRight;
    }
  }

  changeUserSettings(): void {
    if (this.props.user) {
      this.props.user.settings.mapScrollbar = this.mapScrollbar;
      this.props.user.settings.chatHouseNames = this.chatHouseNames;
      this.props.user.settings.gameStateColumnRight = this.gameStateColumnRight;
      this.props.user.syncSettings();
    }
  }
}
