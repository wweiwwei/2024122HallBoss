import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../DataManager/GameSimpleDataCacheManager";
import PlayerManager from "../../DataManager/PlayerManager";
import PropertyManager from "../../DataManager/PropertyManager";
import SDKManager from "../../DataManager/SDKManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { MiniGameAwardTbl } from "../../tblDataManager/MiniGameAwardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import { Model } from "../Model/Model";
import { PipeStutsConst, PipeLineConst, PipeTypeConst } from "../View/pipeConst";


const { ccclass, property } = cc._decorator;
declare global {
    const GameCtr: GameCtr
}


@ccclass
export default class GameCtr extends cc.Component {

    @property(cc.Node)
    MainNode: cc.Node = null;
    @property(cc.Prefab)
    pipePre: cc.Prefab = null;
    @property(cc.Node)
    TouchNode: cc.Node = null;
    @property(cc.Label)
    itemNum: cc.Label = null;
    @property(cc.Node)
    itemNode: cc.Node = null;
    @property(cc.Label)
    levelLabel: cc.Label = null;

    @property(cc.Label)
    giftCount: cc.Label = null;

    @property(cc.Label)
    powerCount: cc.Label = null;

    @property(cc.ProgressBar)
    powerProgress: cc.ProgressBar = null;
    @property(cc.Node)
    giftTips: cc.Node = null;

    @property(cc.Node)
    giftAmin: cc.Node = null;

    @property(cc.Node) resetNode: cc.Node = null;

    itemList = [];
    pipeLineNum = -1;
    pipeNum = -1;
    colorList = ["#FFEB6B", "#E3E942", "#A2F33D", "#6ABBFF", "#F5B474", "#FF826C", "#F6F6F6", "#C8CACE", "#FFB761", "#FC7CBD", "#D279F6", "#2ADB9A", "#51D1F6", "#AE95FE"];
    levelConf = null;
    NowLevelConf = { "levelNum": 1, "chipList": [{ "point": [[3, 5], [5, 5], [5, 4]], "color": "1" }, { "point": [[5, 3], [5, 0], [0, 0], [0, 1]], "color": "2" }, { "point": [[3, 3], [3, 1], [1, 1], [1, 2], [0, 2], [0, 5], [2, 5]], "color": "3" }, { "point": [[4, 1], [4, 4], [2, 4]], "color": "4" }, { "point": [[1, 4], [1, 3], [2, 3], [2, 2]], "color": "5" }] }
    giftList = [];
    GoldList = [];
    curColotList = [];
    guideStep = [];
    onLoad() {
        window["GameCtr"] = this;
        Model.initNodePool();//放到main
        for (let i = 0; i < 50; i++) {
            Model.allNodePool.ItemPool.put(cc.instantiate(this.pipePre));
        }
        this.initMainNode();
        this.reFreshItem();
        this.MainNode.on(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this)
        this.MainNode.on(cc.Node.EventType.TOUCH_END, this.touchEnd, this)
        this.MainNode.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEnd, this)
        this.schedule(() => {
            this.setPiceBar()
        }, 0.1)
    }
    initShow() {
        let data = PropertyManager.s_instance.get("miniGameUser_info");
        this.levelLabel.string = `${data.nowLevel}`;
        let _power = data.power > 0 ? data.power : 0;
        this.powerCount.string = `${_power}/${GameDef.miniGameConfig.PowerInit}`
        let _giftCount = data.giftCount > 0 ? data.giftCount : 0;
        this.giftCount.string = `${_giftCount}/${GameDef.miniGameConfig.GiftProgress}`
        this.powerProgress.progress = _giftCount / GameDef.miniGameConfig.GiftProgress;
        if (_giftCount >= GameDef.miniGameConfig.GiftProgress) {
            this.giftAmin.getComponent(cc.Animation).play();
        }
    }

    reSetGame() {
        this.reSetItemList();
        Model.reSetStepList();
    }

    // 游戏进入主入口
    reStartGame(isRadomColor = false) {
        Model.NowColor = -1;
        Model.StartPoint = [-1, -1];
        this.initShow();

        this.reSetGame();
        this.initMainNode(isRadomColor);
    }

    reFreash() {
        this.node.stopAllActions();
        this.reStartGame(true);
    }

    NextLevel() {
        let data = PropertyManager.s_instance.get("miniGameUser_info");
        data.nowLevel++;
        data.giftCount += 1;
        data.power -= 1;
        PropertyManager.s_instance.set("miniGameUser_info", data);
        this.resetNode.active = PropertyManager.s_instance.get("miniGameUser_info").nowLevel >= GameDef.miniGameConfig.resetLevel
        Dispatcher.dispatchEvent("SpringFestivalWindowInit");
        if (data.power <= 0) {
            MainCtr.showTips.active = true;
            MainCtr.mGameCtr.node.active = false;
            this.initShow();
            return;
        }
        this.reStartGame();
        if (GameSimpleDataCacheManager.s_instance.getLoginCacheValue('FirstGameMiniGameShow') && data.nowLevel > 5) {
            Dispatcher.dispatchEvent(EventName.closeMiniGame)
        }
    }

    touchMove(event?, touch?) {
        let touchStep
        let stepList
        if (event) {
            if (Model.StartPoint[0] == -1) return true;
            this.TouchNode.color = new cc.Color().fromHEX(this.colorList[Model.NowColor - 1]);
            this.TouchNode.active = true;
            this.TouchNode.position = this.node.convertToNodeSpaceAR(event.getLocation());
            console.log(Model.TouchStepList[Model.NowColor].length);
            console.log(Model.TouchStepList);

            let LastStep = Model.TouchStepList[Model.NowColor][Model.TouchStepList[Model.NowColor].length - 1];
            touchStep = this.isTouchNode(event.getLocation());
            if (!touchStep) return;
            if (LastStep && LastStep.x == touchStep.x && LastStep.y == touchStep.y) return true;
        } else {
            touchStep = touch;
        }
        if (touch || this.checkAdjion(touchStep)) {//检查是否相邻的格子
            stepList = Model.TouchStepList[Model.NowColor]
            if (touchStep.color != -1 && touchStep.color == Model.NowColor) {//碰到相同颜色的格子
                if (!(stepList[0].x == touchStep.x && stepList[0].y == touchStep.y)
                    && this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).circular.active == true) {
                    this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setColor(Model.NowColor);
                    if (stepList[stepList.length - 1].y < touchStep.y) {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.buttom)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight)
                    } else if (stepList[stepList.length - 1].y > touchStep.y) {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.top)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft)
                    } else if (stepList[stepList.length - 1].x < touchStep.x) {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.left)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft)
                    } else {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.right)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight)
                    }
                    this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.end);
                    this.itemList[stepList[stepList.length - 1].x][stepList[stepList.length - 1].y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.pipe);
                    let step1 = stepList[stepList.length - 1];
                    let step2 = stepList[stepList.length - 2];
                    if (step1.y == step2.y) {
                        if (step1.x > step2.x) {
                            if (step1.y > touchStep.y) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft);
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            } else if (step1.y < touchStep.y) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft);
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            }
                        } else if (step1.x < step2.x) {
                            if (step1.y > touchStep.y) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight);
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            } else if (step1.y < touchStep.y) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight);
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            }
                        }
                    } else if (step1.x == step2.x) {
                        if (step1.y > step2.y) {
                            if (step1.x > touchStep.x) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight)
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            } else if (step1.x < touchStep.x) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft)
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            }
                        } else if (step1.y < step2.y) {
                            if (step1.x > touchStep.x) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight)
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            } else if (step1.x < touchStep.x) {
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft)
                                this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                            }
                        }
                    }
                    Model.setStep(touchStep.color, touchStep.x, touchStep.y)
                    let beforColor = this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).opacityBg.color;

                    if (this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).color == this.giftList[0].color && this.giftList[0].get) {
                        this.giftList[0].get = false;
                    } else if (this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).color == this.giftList[1].color && this.giftList[1].get) {
                        this.giftList[1].get = false;
                    }
                    // 震动
                    stepList.forEach((step, i) => {
                        this.itemList[step.x][step.y].getComponent(`pipeItem`).arrow.stopAllActions();
                        this.itemList[step.x][step.y].getComponent(`pipeItem`).arrow.opacity = 0;
                        cc.tween(this.itemList[step.x][step.y].getComponent(`pipeItem`).opacityBg)
                            .delay(i * 0.05)
                            .to(0.1, { color: cc.Color.WHITE, opacity: 100 })
                            .to(0.1, { color: beforColor, opacity: 50 })
                            .start()

                    });
                    this.touchEnd(event);
                    this.node.stopAllActions();
                    return;
                }
                this.setStepInMid(stepList, touchStep);
            } else {
                if (touchStep.color != -1) {
                    if (this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).circular.active == false) {
                        this.setStepInMid(Model.TouchStepList[touchStep.color], touchStep, touchStep.color);
                    } else {
                        this.touchEnd(event);
                        return;
                    }
                }
                this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setColor(Model.NowColor);
                if (stepList[stepList.length - 1].x == touchStep.x) {//判断横竖
                    Model.MoveType = 1;
                    if (stepList[stepList.length - 1].y > touchStep.y) {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.top)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.vertTop)
                    } else {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.buttom)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.vert)
                    }
                } else if (stepList[stepList.length - 1].y == touchStep.y) {
                    Model.MoveType = 2;
                    if (stepList[stepList.length - 1].x > touchStep.x) {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.right)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.tranRight)
                    } else {
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.left)
                        this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.tran)
                    }
                }
                this.itemList[stepList[stepList.length - 1].x][stepList[stepList.length - 1].y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.pipe);
                Model.setStep(Model.NowColor, touchStep.x, touchStep.y)
                this.itemList[touchStep.x][touchStep.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.end);
                if (stepList.length >= 3) {//转角处理
                    let step1 = stepList[stepList.length - 2];
                    let step2 = stepList[stepList.length - 3];
                    if (Model.MoveType == 1) {
                        if (step1.y == step2.y) {
                            if (step1.x > step2.x) {
                                if (step1.y > touchStep.y) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft);
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                } else if (step1.y < touchStep.y) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft);
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                }
                            } else if (step1.x < step2.x) {
                                if (step1.y > touchStep.y) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight);
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                } else if (step1.y < touchStep.y) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight);
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                }
                            }
                        }
                    } else if (Model.MoveType == 2) {
                        if (step1.x == step2.x) {
                            if (step1.y > step2.y) {
                                if (step1.x > touchStep.x) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight)
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                } else if (step1.x < touchStep.x) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft)
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                }
                            } else if (step1.y < step2.y) {
                                if (step1.x > touchStep.x) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight)
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                } else if (step1.x < touchStep.x) {
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft)
                                    this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                }
                            }
                        }
                    }
                } else if (stepList.length == 2) {
                    if (stepList[stepList.length - 2].y > touchStep.y) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight)
                    } else if (stepList[stepList.length - 2].y < touchStep.y) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft)
                    } else if (stepList[stepList.length - 2].x > touchStep.x) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft)
                    } else if (stepList[stepList.length - 2].x < touchStep.x) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight)
                    }
                    this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.end);
                }
            }
        }
    }

    setStepInMid(stepList, touchStep, color = Model.NowColor) {
        if (Model.StartPoint[0] == -1) return;
        if (!touchStep) return;
        if (!stepList) return;
        stepList.forEach((step, i) => {
            if (this.itemList[step.x][step.y].getComponent(`pipeItem`).circular.active == false) {
                this.itemList[step.x][step.y].getComponent(`pipeItem`).reSetPipe();
            } else {
                this.itemList[step.x][step.y].getComponent(`pipeItem`).reSetMid();
            }
        });
        Model.removeStep(touchStep.color, touchStep.x, touchStep.y);
        if (stepList.length < 1) {
            this.TouchNode.active = false;
            return;
        }
        stepList.forEach((step, i) => {
            if (i >= 0) {
                if (i == 0 && stepList[1]) {//开头处理
                    if (stepList[1].y < step.y) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight)
                    } else if (stepList[1].y < step.y) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft)
                    } else if (stepList[1].x < step.x) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft)
                    } else if (stepList[1].x > step.x) {
                        this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight)
                    }
                    this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setColor(color);
                    this.itemList[stepList[0].x][stepList[0].y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.end);
                } else {
                    if (!stepList[i - 1]) return;
                    this.itemList[step.x][step.y].getComponent(`pipeItem`).setColor(color);
                    if (stepList[i - 1].x == step.x) {
                        Model.LastMoveType = 1;
                        if (stepList[i - 1].y > step.y) {
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.top)
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.vertTop)
                        } else {
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.buttom)
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.vert)
                        }
                    } else if (stepList[i - 1].y == step.y) {
                        Model.LastMoveType = 2;
                        if (stepList[i - 1].x > step.x) {
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.right)
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.tranRight)
                        } else {
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setStuts(PipeStutsConst.left)
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.tran)
                        }
                    }
                    this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.pipe);
                    if (i == stepList.length - 1) this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.end);
                    if (i >= 2) {//转角处理
                        let step1 = stepList[i - 1];
                        let step2 = stepList[i - 2];
                        if (Model.LastMoveType == 1) {
                            if (step1.y == step2.y) {
                                if (step1.x > step2.x) {
                                    if (step1.y > step.y) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft);
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    } else if (step1.y < step.y) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft);
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    }
                                } else if (step1.x < step2.x) {
                                    if (step1.y > step.y) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight);
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    } else if (step1.y < step.y) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight);
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    }
                                }
                            }
                        } else if (Model.LastMoveType == 2) {
                            if (step1.x == step2.x) {
                                if (step1.y > step2.y) {
                                    if (step1.x > step.x) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight)
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    } else if (step1.x < step.x) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft)
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    }
                                } else if (step1.y < step2.y) {
                                    if (step1.x > step.x) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight)
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    } else if (step1.x < step.x) {
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft)
                                        this.itemList[step1.x][step1.y].getComponent(`pipeItem`).setMidSprite(PipeTypeConst.curve);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    cleanList(color) {
        let stepList = Model.TouchStepList[color];
        if (stepList) stepList.forEach((step, i) => {
            if (this.itemList[step.x][step.y].getComponent(`pipeItem`).circular.active == false) {
                this.itemList[step.x][step.y].getComponent(`pipeItem`).reSetPipe();
            } else {
                this.itemList[step.x][step.y].getComponent(`pipeItem`).reSetMid();
            }
        });
        Model.TouchStepList[color] = [];
    }

    touchEnd(event?) {
        this.TouchNode.active = false;
        if (Model.StartPoint[0] == -1) return;
        if (event) {
            this.checkTunnel();
        }
        if (!this.guide) Model.NowColor = -1;
        Model.StartPoint = [-1, -1]
    }

    checkTunnel() {
        for (let index = 0; index < this.NowLevelConf.chipList.length; index++) {
            const chip = this.NowLevelConf.chipList[index];
            Model.TunelNum[chip.color] = false;
            if (this.itemList[chip.point[0][0]][chip.point[0][1]].getComponent(`pipeItem`).mid.node.active &&
                this.itemList[chip.point[chip.point.length - 1][0]][chip.point[chip.point.length - 1][1]].getComponent(`pipeItem`).mid.node.active
            ) {
                Model.TunelNum[chip.color] = true;
            }
        }
        //连好的水管的数量
        let tunelNum = 0;
        Model.TunelNum.forEach((tunel) => {
            if (tunel) tunelNum++;
        })
        if (tunelNum == this.pipeNum) {
            this.scheduleOnce(async () => {
                Model.starNum = 3
                this.NextLevel();
            }, 1)
        }
    }

    guide() {
        this.tips(null, true);
    }

    useItem() {
        let data = PropertyManager.s_instance.get("miniGameUser_info");

        // if (data.ItemNum > 0) {
        //     this.guide();
        //     data.ItemNum--;
        //     PropertyManager.s_instance.set("miniGameUser_info", data);
        //     this.reFreshItem();
        // } else {
        //     SDKManager.s_instance.showRewardVedio(() => {
        //         data.ItemNum += GameDef.miniGameConfig.TipsVideoAddCount;
        //     }, null, "miniGameUser_info")
        // }

        ToastHelper.showTip("gkey_6444")
        if (PlayerManager.s_instance.isClearAd()) {
            PropertyManager.s_instance.set("miniGameUser_info", data);
        }
        else {
            ToastHelper.showTip("gkey_6444")
        }
    }

    reFreshItem() {
        this.itemNode.active = false;
        this.itemNum.string = "gkey_3822"
        return
        let data = PropertyManager.s_instance.get("miniGameUser_info");
        if (data.ItemNum > 0) {
            this.itemNum.node.active = true;
            this.itemNode.active = true;
            this.itemNum.string = `X${data.ItemNum}`;
        } else {
            this.itemNum.node.active = true;
            this.itemNum.string = `提示`;
            this.itemNode.active = true;
        }
    }

    @CLICKLOCK(1)
    tips(event, guide = false) {
        this.node.stopAllActions();
        for (let index = 0; index < this.NowLevelConf.chipList.length; index++) {
            const chip = this.NowLevelConf.chipList[index];
            if (!Model.TunelNum[chip.color]) {
                let list = this.getFullStep(chip.point)
                this.guideStep = list;
                let time = 500 / list.length;
                list.forEach((step, i) => {
                    if (guide) {
                        Model.NowColor = parseInt(chip.color);
                        this.itemList[step.x][step.y].set
                        if (i >= 0 && i < list.length - 1) {
                            if (!list[i + 1]) return;
                            if (list[i + 1].x == step.x) {
                                Model.LastMoveType = 1;
                                if (list[i + 1].y > step.y) {
                                    this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomLeft, true)
                                } else if (list[i + 1].y < step.y) {
                                    this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topRight, true)
                                }
                            } else if (list[i + 1].y == step.y) {
                                Model.LastMoveType = 2;
                                if (list[i + 1].x > step.x) {
                                    this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.topLeft, true)
                                } else if (list[i + 1].x < step.x) {
                                    this.itemList[step.x][step.y].getComponent(`pipeItem`).setMidAngle(PipeLineConst.buttomRight, true)
                                }
                            }
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).arrow.active = true;
                            this.itemList[step.x][step.y].getComponent(`pipeItem`).arrow.opacity = 0
                            cc.tween(this.node)
                                .repeatForever(cc.tween()
                                    .call(() => {
                                        cc.tween(this.itemList[step.x][step.y].getComponent(`pipeItem`).arrow)
                                            .delay(i * 0.05)
                                            .to(0.2, { opacity: 255 })
                                            .delay(0.2)
                                            .to(0.2, { opacity: 0 })
                                            .start()
                                    })

                                    .delay(2)
                                )
                                .start()
                        }
                    } else {
                        setTimeout(() => {
                            if (i == 0) {
                                this.cleanList(parseInt(chip.color));
                                if (Model.TouchColor != parseInt(chip.color)) {
                                    Model.TouchColor = parseInt(chip.color);
                                    Model.TouchColorNum++
                                }
                                Model.StartPoint = [step.x, step.y];
                                Model.LastMoveType = 0;
                                Model.setStep(parseInt(chip.color), step.x, step.y);
                            } else {
                                Model.NowColor = parseInt(chip.color);
                                let pipeItem = this.itemList[step.x][step.y].getComponent(`pipeItem`)
                                this.touchMove(null, { x: pipeItem.x, y: pipeItem.y, color: pipeItem.color });
                            }
                        }, time * i);
                    }
                });
                setTimeout(() => {
                    this.checkTunnel();
                }, 600);
                break;
            }
        }
    }

    getFullStep(list) {
        let stepList = []
        list.forEach((step, i) => {
            if (i >= 1) {
                let lastStep = list[i - 1];
                if (step[0] == lastStep[0]) {
                    if (step[1] > lastStep[1]) {
                        let y = lastStep[1]
                        stepList.push({ x: lastStep[0], y: lastStep[1] })
                        for (let i = 1; i < step[1] - lastStep[1]; i++) {
                            y++;
                            stepList.push({ x: step[0], y: y })
                        }
                    } else if (step[1] < lastStep[1]) {
                        let y = lastStep[1]
                        stepList.push({ x: lastStep[0], y: lastStep[1] })
                        for (let i = 1; i < lastStep[1] - step[1]; i++) {
                            y--;
                            stepList.push({ x: step[0], y: y })
                        }
                    }
                } else if (step[1] == lastStep[1]) {
                    if (step[0] > lastStep[0]) {
                        let x = lastStep[0]
                        stepList.push({ x: lastStep[0], y: lastStep[1] })
                        for (let i = 1; i < step[0] - lastStep[0]; i++) {
                            x++;
                            stepList.push({ x: x, y: step[1] })
                        }
                    } else if (step[0] < lastStep[0]) {
                        let x = lastStep[0]
                        stepList.push({ x: lastStep[0], y: lastStep[1] })
                        for (let i = 1; i < lastStep[0] - step[0]; i++) {
                            x--;
                            stepList.push({ x: x, y: step[1] })
                        }
                    }

                }
            }
        });
        if (list[list.length - 1]) stepList.push({ x: list[list.length - 1][0], y: list[list.length - 1][1] })
        return stepList;
    }

    isTouchNode(touchPos) {
        for (let i = 0; i < this.MainNode.children.length; i++) {
            const node = this.MainNode.children[i];
            if (node.getBoundingBoxToWorld().contains(touchPos)) {
                let pipeItem = node.getComponent(`pipeItem`)
                return { x: pipeItem.x, y: pipeItem.y, color: pipeItem.color }
            }
        }
    }

    checkAdjion(touchStep) {
        let LastStep = Model.TouchStepList[Model.NowColor][Model.TouchStepList[Model.NowColor].length - 1];
        if (!LastStep) return false;
        if (LastStep.x == touchStep.x && (LastStep.y == touchStep.y - 1 || LastStep.y == touchStep.y + 1)) {
            return true;
        }
        if (LastStep.y == touchStep.y && (LastStep.x == touchStep.x - 1 || LastStep.x == touchStep.x + 1)) {
            return true;
        }
        return false;
    }

    setCircular() {
        this.curColotList = []
        this.NowLevelConf.chipList.forEach((chip) => {
            let point1 = chip.point[0], point2 = chip.point[chip.point.length - 1];
            let node1 = this.itemList[point1[0]][point1[1]], node2 = this.itemList[point2[0]][point2[1]];
            node1.getComponent(`pipeItem`).setColor(chip.color);
            node1.getComponent(`pipeItem`).showCircular();
            node2.getComponent(`pipeItem`).setColor(chip.color);
            node2.getComponent(`pipeItem`).showCircular();
            Model.TunelNum[chip.color] = false;
            this.curColotList.push(chip.color);
        })
        this.GoldList = []
        this.colorList.forEach((color, index) => {
            this.GoldList[index] = true;
        })
        if (this.pipeNum > 5) {
            this.giftList = [{ color: Model.randomPop(this.curColotList), get: true }, { color: Model.randomPop(this.curColotList), get: true }]
        } else {
            this.giftList = [{ color: Model.randomPop(this.curColotList), get: true }, { color: Model.randomPop(this.curColotList), get: false }]
        }
    }

    initMainNode(isRadomColor = false) {
        if (PropertyManager.s_instance.get("miniGameUser_info").nowLevel > this.levelConf.length) {
            this.NowLevelConf = this.levelConf[Model.getQuRandomInt(0, this.levelConf.length - 1)];
        } else {
            this.NowLevelConf = this.levelConf[PropertyManager.s_instance.get("miniGameUser_info").nowLevel - 1];
        }
        if (isRadomColor) {
            let list = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
            this.NowLevelConf.chipList.forEach((chip) => {
                chip.color = Model.randomPop(list);
            })
        }
        this.pipeNum = this.NowLevelConf.chipList.length;
        this.pipeLineNum = Model.getLineNum(this.NowLevelConf.chipList);
        let pipeNum = this.pipeLineNum * this.pipeLineNum;
        let speaceWidth = (this.pipeLineNum - 1) * 2.01;
        let pipeWidth = (this.MainNode.width - speaceWidth - 6) / this.pipeLineNum;
        this.TouchNode.width = pipeWidth;
        this.TouchNode.height = pipeWidth;
        for (let i = 0; i < pipeNum; i++) {
            let x = Math.floor(i % this.pipeLineNum);
            let y = this.pipeLineNum - Math.floor(i / this.pipeLineNum) - 1;
            let node = Model.get(`ItemPool`);
            node.getComponent(`pipeItem`).reSetPipe();
            node.getComponent(`pipeItem`).hideCircular();
            let scale = pipeWidth / node.width;
            node.scale = scale;
            this.MainNode.addChild(node)
            this.addItemToList(x, y, node)
        }

        this.setCircular();
    }

    addItemToList(x, y, node) {
        if (!this.itemList[x]) this.itemList[x] = []
        if (!this.itemList[x][y]) this.itemList[x][y] = []
        this.itemList[x][y] = node;
        node.getComponent(`pipeItem`).setData(x, y)
    }

    reSetItemList() {
        this.itemList.forEach(list => {
            list.forEach(item => {
                item.getComponent(`pipeItem`).reSetPipe();
                Model.allNodePool.ItemPool.put(item);
            });
        });
        this.itemList = [];
        Model.TouchColor = -1;
        Model.TouchColorNum = 0;
        Model.TunelNum = [];
    }

    setPiceBar() {
        Model.starNum = 1;
    }
    @CLICKLOCK(0.5, true)
    clickGift() {
        let minidata = PropertyManager.s_instance.get("miniGameUser_info");
        let _data = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMiniGameAwardTbl()) as MiniGameAwardTbl[];
        if (minidata.getAward >= _data.length) {
            ToastHelper.showToast("今日领取次数已满");
            return;
        }
        let _firstData = _data[minidata.getAward];
        let awardArr = [];
        // // 增加金币
        // if (_firstData.Coin && _firstData.Coin > 0) awardArr.push({ id: 0, count: _firstData.Coin });
        // // 增加钻石
        // if (_firstData.Coin && _firstData.Diamond > 0) awardArr.push({ id: 1, count: _firstData.Diamond });
        // 增加材料
        let lv = PlayerManager.s_instance.getLevel()

        for (let i = 0; i < _firstData.Material.length; i += 2) {
            let _materisl_id = _firstData.Material[i];
            let _materisl_num = _firstData.Material[i + 1];
            awardArr.push({ id: _materisl_id, count: Math.floor(_materisl_num * (1 + 0.5 * lv)) });
        }

        if (minidata.giftCount >= GameDef.miniGameConfig.GiftProgress) {
            // 领取奖励
            minidata.giftCount -= GameDef.miniGameConfig.GiftProgress;
            this.initShow();

            minidata.getAward += 1;
            PropertyManager.s_instance.set("miniGameUser_info", minidata);

            // 打开奖励弹窗
            WindowHelper.s_instance.openWnd("Congratulation", () => {

            }, [{ reward: awardArr }]);
            if (minidata.giftCount >= GameDef.miniGameConfig.GiftProgress) {
                this.giftAmin.getComponent(cc.Animation).play();
            } else {
                this.giftAmin.getComponent(cc.Animation).stop();
            }
        } else {
            this.giftTips.active = true;
            let tex: cc.Label = this.giftTips.getChildByName("New Layout").getChildByName("name").getComponent(cc.Label);

            awardArr.forEach(m => {
                const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(m.id);
                tex.string = `X${m.count} ${tbl.Name}`;
            })

            cc.tween(this.giftTips)
                .then(cc.fadeIn(.2))
                .delay(2)
                .then(cc.fadeOut(.3))
                .call(() => {
                    this.giftTips.opacity = 0;
                    this.giftTips.active = false;
                })
                .start()
        }
    }

}
