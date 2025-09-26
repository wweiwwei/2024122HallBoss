import WindowName from "../Window/WindowName";
import Cave from "../Components/Games/Cave";
import CaveSkin from "../Components/Games/CaveSkin";
import OpenCaveAnim from "../Components/Games/OpenCaveAnim";
import RecruitBtn from "../Components/Games/RecruitBtn";
import SelectBox from "../Components/Games/SelectBox";
import Bubble from "../Components/UI/Bubble";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import AncientTreeManager from "../DataManager/AncientTree/AncientTreeManager";
import BattleManager, { BattleMapConfigHelper } from "../DataManager/BattleManager";
import EmployeeManager from "../DataManager/EmployeeManager";
import ExploreManager from "../DataManager/ExploreManager";
import FacilityManager from "../DataManager/FacilityManager";
import ForceGuideManager from "../DataManager/ForceGuideManager";
import GameDataManager from "../DataManager/GameDataManager";
import { LvMissionDataHelper } from "../DataManager/MissionManager";
import OrderManager from "../DataManager/OrderManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import RadarManager from "../DataManager/Radar/RadarManager";
import SkinManager from "../DataManager/SkinManager";
import SoundTool from "../DataTool/SoundTool";
import { message } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BaseComp from "../Framework/UI/BaseComp";
import WindowHelper from "../Helper/WindowHelper";
import Global from "../Utils/Global";
import Loader from "../Utils/Loader";
import NodeHelper from "../Utils/NodeHelper";
import UIHelper from "../Utils/UIHelper";
import WeatherGlobalSkin from "./GameScene/WeatherGlobalSkin";
import ForceGuideManorManager from "../DataManager/ForceGuideManorManager";
import GameSimpleDataCacheManager from "../DataManager/GameSimpleDataCacheManager";
import FacilityDetailWindow from "../Window/FacilityDetailWindow";
import PlatformConfig from "../Config/PlatformConfig";
import SDKManager from "../DataManager/SDKManager";

const { ccclass, property, menu } = cc._decorator;

enum BuildMode {
    NONE = 0,
    SELECT = 1,
    BUILD = 2,
    THIEF = 3
}

@ccclass
@menu("Scene/GameScene")
export default class GameScene extends BaseComp {
    @property(cc.Prefab)
    cavePrefab: cc.Prefab = null;

    @property(cc.Node)
    caveContainer: cc.Node = null;

    @property(cc.Node)
    frontCaveNode: cc.Node = null;

    @property(SelectBox)
    selectBox: SelectBox = null;

    @property(cc.Prefab)
    openFloorPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    openDoubleFloorPrefab: cc.Prefab = null;

    @property([cc.Prefab])
    buildingAnimPrefab: cc.Prefab[] = [];

    @property(cc.Node)
    FacilityBubbleArea: cc.Node = null;

    @property(cc.Node)
    stairHoleArea: cc.Node = null;

    @property(cc.Node)
    buildingAnimArea: cc.Node = null;

    @property(cc.Node)
    FacilityAddEmployeeBubbleArea: cc.Node = null;

    @property(cc.Node)
    thiefEffectNode: cc.Node = null;

    @property(cc.Integer)
    margin: number = 100;

    @property(cc.Prefab)
    caveSkinPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    miniGame: cc.Prefab = null;

    @property(cc.Prefab)
    GuidePrefab: cc.Prefab = null;

    @property(cc.Node) BackgroundNode: cc.Node = null; // 背景節點

    private touchStartPos: cc.Vec2;
    private originPos: cc.Vec2;
    private mode: BuildMode = BuildMode.NONE;
    private selectArea: number;
    private CaveNodes: Array<Array<cc.Node>>;
    private originDist: number = -1;
    private originScale: number = -1;
    private originCenter: cc.Vec2 = null;
    private minScale: number = 1;
    private maxScale: number = 2.5;
    private exploreNoteRrefreshTimer: number = 0;
    private touchIds: Array<{ id: number, location: cc.Vec2 }> = [];
    private doubleClick: boolean = false;
    private thiefNode: cc.Node = null;

    private posBefore: cc.Vec2 = cc.v2(0, 960);
    private scaleBefore: number = 1;

    private Debug_TouchTime = 0;
    private Debug_MoveCount = 0;

    private totalFrame = 0;
    private skinNodesArr: cc.Node[] = [];
    initOnLoad() {
        SDKManager.s_instance.chargeConfirm(false, false);
        if (Global.s_instance.serverData.newUser) {
            SDKManager.s_instance.onEvent("Register", {
                Register_Count: 1,
            });
        }
        SDKManager.s_instance.onEvent("enterMainScene", {});
        const highFrameRate = Global.s_instance.getSetting().highFrameRate;
        if (highFrameRate) {
            cc.game.setFrameRate(60);
        } else {
            cc.game.setFrameRate(30);
        }
        // if (GameDef.SystemInclude.serverSettlement) {
        //     this.initEvent();
        //     this.initMap();
        // } else {
        if (ForceGuideManager.s_instance.isNeedAjustView()) {
            this.node.x -= 0;
        }
        ForceGuideManager.s_instance.checkShowGuide('0', '0', true);
        this.initEvent();
        this.initMap();
        this.initSchedule();
        this.checkAddEmployeeBubbleShow();
        var GameScene = this;
        //@ts-ignore
        cc.Button.prototype._onTouchBegan = function (event: cc.Event) {
            if (!this.interactable || !this.enabledInHierarchy) return;
            if (ForceGuideManager.s_instance.isForceWait() && event.target != cc.find("Canvas/DialogWindow")) return;
            if (!PropertyManager.s_instance.get("isOpenNewMiniGame") && PlayerManager.s_instance.getMiniGameCfg() === 0 && ForceGuideManager.s_instance.needBlock() && ForceGuideManager.s_instance.isGuideCanComplete()) {
                if ((event.target === ForceGuideManager.s_instance.getFocusNode() && cc.find("Canvas/ForceGuideWindow"))) {

                } else if (event.target === cc.find("Canvas/DialogWindow")) {

                } else {
                    return;
                }
            }
            if (WindowHelper.s_instance.isNowScene('Manor') && ForceGuideManorManager.s_instance.needBlock() && !ForceGuideManorManager.s_instance.isGuideCanComplete()) {
                if ((event.target === ForceGuideManorManager.s_instance.getFocusNode() && cc.find("Canvas/ForceGuideWindow"))) {

                } else if (event.target === cc.find("Canvas/DialogWindow")) {

                } else {
                    return;
                }
            }
            if (GameScene.mode !== BuildMode.NONE) {
                if (GameScene.mode == BuildMode.THIEF) {
                    if (event.target.name != "touchField"
                        && event.target.name != "closeBtn"
                        && event.target.name != "videoBtn"
                        && event.target.name != "NormalBtn"
                        && event.target.name != "ConfirmBtn") {
                        return;
                    }
                } else if (event.target.name != "ConfirmBtn"
                    && event.target.name != "CancelBtn"
                    && event.target.name != "closeBtn"
                    && event.target.name != "videoBtn"
                    && event.target.name != "NormalBtn") {
                    return;
                }
            }
            this._pressed = true;
            this._updateState();
            event.stopPropagation();
            SoundTool.playEffect(GameDef.SoundClick);
        }
        // }
    }

    start() {
        this.limitNodePosition();
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            if (PlayerManager.s_instance.isFirstGame) {
                if (PlayerManager.s_instance.getMiniGameCfg() !== 0) {
                    GameSimpleDataCacheManager.s_instance.setLoginCacheValue('FirstGameMiniGameShow', true)
                    let mini = cc.instantiate(this.miniGame);
                    cc.find("Canvas").addChild(mini);
                } else {
                    Dispatcher.dispatchEvent(EventName.firstGame);
                    OrderManager.s_instance.AchievementSpecialEventHamsterOrder();
                }
            }
        }
    }

    initSchedule() {
        this.schedule(() => {
            EmployeeManager.s_instance.updateEmployeePower();
            RadarManager.s_instance.refreshPower();
            AncientTreeManager.s_instance.refreshRewardStock();
        }, 5)
        const allCompleteCallBack = () => {
            if (OrderManager.s_instance.isAllOrderComplete()) {
                Dispatcher.dispatchEvent(EventName.AllMakeComplete);
            }
            // 新手流程监听的事件，在新手阶段结束时去掉
            if (PlayerManager.s_instance.getLevel() >= 1) {
                this.unschedule(allCompleteCallBack);
            }
        }
        this.schedule(allCompleteCallBack, 1);
    }

    initEvent() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.MOUSE_WHEEL, this.onMouseWheel, this);

        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            cc.game.on(cc.game.EVENT_HIDE, () => {
                GameDataManager.s_instance.saveToServerNoDelay();
            })

            cc.game.on(cc.game.EVENT_SHOW, () => {
                console.log("EVENT_SHOW");

                GameDataManager.s_instance.refreshTime();
                GameDataManager.s_instance.saveToServerNoDelay();

                // if (cc.find("Canvas").getChildByName("MainUI") && cc.find("Canvas").getChildByName("MainUI").active) {
                //     cc.find("Canvas").getChildByName("MainUI").getComponent(AutoMake).autoAddMake();
                // }
                Dispatcher.dispatchEvent(EventName.refAutoMake);
            })

            this.schedule(() => {
                GameDataManager.s_instance.saveToServerNoDelay();
            }, GameDef.SystemInclude.SaveToServerTime);
        }
    }


    update(dt) {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            this.totalFrame += 1;
            this.exploreNoteRrefreshTimer -= dt;
            this.Debug_TouchTime += dt;
            if (this.exploreNoteRrefreshTimer < 0) {
                ExploreManager.s_instance.randomNoteInMinute();
                this.exploreNoteRrefreshTimer = 60;
            }

            if (this.thiefNode) {
                let worldPos = this.thiefNode.convertToWorldSpaceAR(cc.Vec2.ZERO);
                let local = this.node.convertToNodeSpaceAR(worldPos);
                local.y = cc.winSize.height / 2 + (-local.y * this.node.scale - cc.winSize.height / 2);
                local.x = -local.x * this.node.scale;
                this.node.setPosition(local);
            }
        }
    }

    @message(EventName.thiefStart)
    focusThief(node: cc.Node) {
        let worldPos = node.convertToWorldSpaceAR(cc.Vec2.ZERO);
        let local = this.node.convertToNodeSpaceAR(worldPos);
        let y = cc.winSize.height / 2 + (-local.y * 3 - cc.winSize.height / 2);
        let x = -local.x * 3;
        cc.tween(this.node)
            .to(0.25, { scale: 3, x, y }, { easing: 'sineInOut' })
            .call(() => {
                this.thiefNode = node;
                this.thiefEffectNode.active = true;
            })
            .start();

        this.mode = BuildMode.THIEF;
    }

    @message(EventName.thiefEnd)
    thiefLeave() {
        let worldPos = this.thiefNode.convertToWorldSpaceAR(cc.Vec2.ZERO);
        let local = this.node.convertToNodeSpaceAR(worldPos);
        let y = cc.winSize.height / 2 + (-local.y - cc.winSize.height / 2);
        let x = -local.x;
        this.thiefEffectNode.active = false;
        cc.tween(this.node)
            .to(0.25, { scale: 1, x, y }, { easing: 'sineInOut' })
            .call(() => {
                this.limitNodePosition();
            })
            .start();
        this.thiefNode = null;
        this.mode = BuildMode.NONE;
    }

    @message([EventName.unlockEmployeeInFacility, EventName.showAddEmployeeBubble])
    checkAddEmployeeBubbleShow() {
        const unlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.employeeInFacility);
        this.FacilityAddEmployeeBubbleArea.active = unlock;
    }

    @message(EventName.hideAddEmployeeBubble)
    hideAddEmployeeBubble() {
        this.FacilityAddEmployeeBubbleArea.active = false;
    }

    onTouchStart(event: cc.Event.EventTouch) {
        if (this.mode == BuildMode.BUILD || this.mode == BuildMode.THIEF) return;
        this.Debug_MoveCount = 0;
        this.Debug_TouchTime = 0;
        this.updateTouchIds(event.getID(), event.getLocation());

        if (this.touchIds.length > 1) {
            let point0: cc.Vec2 = this.touchIds[0].location;
            let point1: cc.Vec2 = this.touchIds[1].location;
            this.originDist = cc.Vec2.distance(point0, point1);
            this.originScale = this.node.scale;
            this.originCenter = this.node.convertToNodeSpaceAR(point0.add(point1).mul(0.5));
        } else {
            this.originDist = -1;
            this.originScale = -1;
            this.touchStartPos = event.getLocation();
            this.originPos = this.node.getPosition();
        }
        SoundTool.playEffect(GameDef.SoundClick);
    }

    onTouchMove(event: cc.Event.EventTouch) {
        if (this.mode == BuildMode.BUILD || this.mode == BuildMode.THIEF) return;
        this.Debug_MoveCount++;

        this.updateTouchIds(event.getID(), event.getLocation());

        if (this.touchIds.length == 1) {
            let pos = this.touchIds[0].location;
            if (this.originPos != null && this.touchStartPos != null) {
                let dist = pos.sub(this.touchStartPos)
                pos = this.originPos.add(dist);
                this.node.setPosition(pos);
                if (GameDef.Debug.touch) {
                    console.log(`移动${this.Debug_MoveCount}次 时间${this.Debug_TouchTime} x:${dist.x} y:${dist.y}`);
                }
            }
        } else {
            let point0: cc.Vec2 = this.touchIds[0].location;
            let point1: cc.Vec2 = this.touchIds[1].location;
            let dist = cc.Vec2.distance(point0, point1);
            if (this.originDist == -1) {
                this.originDist = dist;
                this.originScale = this.node.scale;
                this.originCenter = this.node.convertToNodeSpaceAR(point0.add(point1).mul(0.5));
            } else {
                this.node.scale = this.originScale * dist / this.originDist;
                if (this.node.scale < this.minScale) {
                    this.node.scale = this.minScale;
                }

                if (this.node.scale > this.maxScale) {
                    this.node.scale = this.maxScale;
                }

                this.node.x = -this.originCenter.x * this.node.scale;
                this.node.y = -this.originCenter.y * this.node.scale;
            }

        }
        Dispatcher.dispatchEvent(EventName.CheckOpacity);
        this.limitNodePosition();
    }

    onTouchEnd(event: cc.Event.EventTouch) {
        if (this.mode == BuildMode.BUILD || this.mode == BuildMode.THIEF) return;
        if (GameDef.Debug.touch) {
            console.log(`拖动结束 移动${this.Debug_MoveCount}次 时间${this.Debug_TouchTime}`);
        }
        this.removeTouchIds(event.getID());
        if (this.touchIds.length == 0) {
            let pos = event.getLocation();
            if (this.touchStartPos == null) return;
            let dVec = pos.sub(this.touchStartPos);
            if (this.doubleClick) {
                this.doubleClick = false;
                return;
            }
            if (this.mode == BuildMode.SELECT) {
                if (cc.Vec2.squaredDistance(pos, this.touchStartPos) < 4) {
                    this.setSelectBox(pos);
                }
            } else if (dVec.mag() < 100) {
                let { x, y } = this.getXY(pos);
                if (y > -1) {
                    let id = GameDef.SystemInclude.serverSettlement ? GModel.facility.getFacilityByPos(x, y) : FacilityManager.s_instance.getFacilityByPos(x, y);

                    const isBattle = GameDef.SystemInclude.serverSettlement ? GModel.facility.isFloorBattle(y, x) : BattleManager.s_instance.isFloorBattle(y, x);
                    if (isBattle) {
                        GameDef.SystemInclude.serverSettlement ? GModel.facility.openFloorBattle(y, x) : BattleManager.s_instance.openFloorBattle(y, x);
                        return;
                    }
                    if (id > 1000) {
                        let node = this.CaveNodes[y][x];
                        if (node) {
                            // 地下建筑解锁判定
                            if (id === GameDef.FacilityId.Cave) {
                                const isExploreUnlock = GameDef.SystemInclude.serverSettlement ? GModel.mission.checkSystemOpen(GameDef.SystemUnlockId.explore) : GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.explore);
                                if (isExploreUnlock) {
                                    this.posBefore = this.node.getPosition();
                                    this.scaleBefore = this.node.scale;
                                    this.openFacilityDetail(node, id);
                                } else {
                                    const sysTbl = GTable.getSystemUnlockTblById(GameDef.SystemUnlockId.explore);
                                    LvMissionDataHelper.showUnlockTip(sysTbl.MissionId[0]);
                                }
                            } else if (id === GameDef.FacilityId.Well) {
                                const isMineUnlock = GameDef.SystemInclude.serverSettlement ? GModel.mission.checkSystemOpen(GameDef.SystemUnlockId.mine) : GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.mine);
                                if (isMineUnlock) {
                                    this.posBefore = this.node.getPosition();
                                    this.scaleBefore = this.node.scale;
                                    this.openFacilityDetail(node, id);
                                } else {
                                    const sysTbl = GTable.getSystemUnlockTblById(GameDef.SystemUnlockId.mine);
                                    LvMissionDataHelper.showUnlockTip(sysTbl.MissionId[0]);
                                }
                            } else if (id === GameDef.FacilityId.Chest) {
                                const isChestUnlock = GameDef.SystemInclude.serverSettlement ? GModel.mission.checkSystemOpen(GameDef.SystemUnlockId.chestEntrance) : GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.chestEntrance);
                                if (isChestUnlock) {
                                    this.posBefore = this.node.getPosition();
                                    this.scaleBefore = this.node.scale;
                                    this.openFacilityDetail(node, id);
                                } else {
                                    const sysTbl = GTable.getSystemUnlockTblById(GameDef.SystemUnlockId.chestEntrance);
                                    LvMissionDataHelper.showUnlockTip(sysTbl.MissionId[0]);
                                }
                            } else if (id === GameDef.FacilityId.WishTree) {
                                const isWishTreeUnlock = GameDef.SystemInclude.serverSettlement ? GModel.mission.checkSystemOpen(GameDef.SystemUnlockId.wishTree) : GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.wishTree);
                                if (isWishTreeUnlock) {
                                    this.posBefore = this.node.getPosition();
                                    this.scaleBefore = this.node.scale;
                                    this.openFacilityDetail(node, id);
                                } else {
                                    const sysTbl = GTable.getSystemUnlockTblById(GameDef.SystemUnlockId.wishTree);
                                    LvMissionDataHelper.showUnlockTip(sysTbl.MissionId[0]);
                                }
                            } else {
                                this.posBefore = this.node.getPosition();
                                this.scaleBefore = this.node.scale;
                                this.openFacilityDetail(node, id);
                            }
                        }
                    }
                }
            } else {
                pos = this.originPos.add(dVec);
                let minX = -(this.node.width * this.node.scale - cc.winSize.width) / 2 + this.node.scale * this.margin;
                let maxX = (this.node.width * this.node.scale - cc.winSize.width) / 2 - this.node.scale * this.margin;
                if (pos.x < minX) {
                    cc.tween(this.node)
                        .to(0.2, { x: minX })
                        .start();
                }

                if (pos.x > maxX) {
                    cc.tween(this.node)
                        .to(0.2, { x: maxX })
                        .start();
                }
            }
        } else {
            this.touchStartPos = this.touchIds[0].location;
            this.originPos = this.node.getPosition();
        }
    }

    private updateTouchIds(id: number, location: cc.Vec2) {
        let idx = this.touchIds.findIndex(touch => touch.id == id);
        if (idx == -1) {
            this.touchIds.push({ id, location });
        } else {
            this.touchIds[idx].location = location;
        }

        if (this.touchIds.length > 1) {
            this.doubleClick = true;
        }
    }

    private removeTouchIds(id: number) {
        let idx = this.touchIds.findIndex(touch => touch.id == id);
        if (idx > -1) {
            return this.touchIds.splice(idx, 1);
        }
    }

    onMouseWheel(event: cc.Event.EventMouse) {
        if (GameDef.SystemInclude.serverSettlement ? GModel.guide.needBlock() : ForceGuideManager.s_instance.needBlock()) return;
        if (this.mode == BuildMode.BUILD || this.mode == BuildMode.THIEF) return;
        let scale = 1 + event.getScrollY() / 1200;
        this.node.scale *= scale;

        if (this.node.scale > this.maxScale) this.node.scale = this.maxScale;
        if (this.node.scale < this.minScale) this.node.scale = this.minScale;
        this.limitNodePosition();
    }

    private limitNodePosition() {
        let minX = -(this.node.width * this.node.scale - cc.winSize.width) / 2;
        let maxX = (this.node.width * this.node.scale - cc.winSize.width) / 2;
        let minY = cc.winSize.height / 2;
        let maxY = (this.node.height + 250) * this.node.scale - cc.winSize.height / 2;

        if (this.node.y < minY) this.node.y = minY;
        if (this.node.y > maxY) this.node.y = maxY;
        if (this.node.x < minX) this.node.x = minX;
        if (this.node.x > maxX) this.node.x = maxX;
    }

    private initCount: number = 0;
    private finishCount: number = 0;

    private initMap() {
        if (GameDef.SystemInclude.serverSettlement) {
            const map = GModel.facility.map
            this.CaveNodes = [];
            // this.initCount = [...new Set(map.reduce((a, b) => a.concat(b), []))].filter(id => id > 1000).length;

            const mapArr: number[] = []
            new Set(map.reduce((a, b) => a.concat(b), [])).forEach(v => { mapArr.push(v) })
            this.initCount = mapArr.filter(id => id > 1000).length;

            for (let y = 0; y < map.length; ++y) {
                let floor = map[y];
                if (this.CaveNodes[y] == null) this.CaveNodes[y] = [];
                for (let x = 0; x < floor.length; ++x) {
                    if (floor[x] < 1000) {
                        this.buildCave(floor[x], x, y);
                    } else {
                        let tbl = GTable.getFacilityTblById(floor[x]);
                        this.initFacility(floor[x], x, y, tbl.Area);
                        if (floor[x + 1] == floor[x]) x += 1;
                    }
                }
            }
            // todo 初始化皮肤
        } else {
            let map = FacilityManager.s_instance.getMap();
            this.CaveNodes = [];
            // this.initCount = [...new Set(map.reduce((a, b) => a.concat(b), []))].filter(id => id > 1000).length;

            const mapArr: number[] = []
            new Set(map.reduce((a, b) => a.concat(b), [])).forEach(v => { mapArr.push(v) })
            this.initCount = mapArr.filter(id => id > 1000).length;

            for (let y = 0; y < map.length; ++y) {
                let floor = map[y];
                if (this.CaveNodes[y] == null) this.CaveNodes[y] = [];
                for (let x = 0; x < floor.length; ++x) {
                    if (floor[x] < 1000) {
                        this.buildCave(floor[x], x, y);
                    } else {
                        let tbl = GTable.getFacilityTblById(floor[x]);
                        this.initFacility(floor[x], x, y, tbl.Area);
                        if (floor[x + 1] == floor[x]) x += 1;
                    }
                }
            }
            this.initGlobalSkin();
        }
    }

    /** 初始化全局皮肤 */
    initGlobalSkin() {
        // 當前全局皮膚
        let globalSkinUse = SkinManager.s_instance.getGlobalSkin();
        let globalSkinData = GTable.getMaterialTblById(globalSkinUse.id);
        Loader.loadRes(`resources/Prefabs/SceneSkin/${globalSkinData.Image}`, cc.Prefab, (res: cc.Prefab) => {
            if (!this.BackgroundNode) return
            let node = cc.instantiate(res);
            this.BackgroundNode.addChild(node);
            node.position = cc.v2();
            node.name = globalSkinData.Name;
            if (globalSkinUse.id != 30076) {
                node.getComponent(WeatherGlobalSkin).init();
            }
        });
    }

    /** 切换全局皮肤 */
    @message(EventName.switchGlobalSkin)
    switchGlobalSkin(id: number = null) {
        let globalSkinUse = SkinManager.s_instance.getGlobalSkin();
        if (typeof id == "number") globalSkinUse.id = id;
        let globalSkinData = GTable.getMaterialTblById(globalSkinUse.id);
        let currentGlobalSkin = this.BackgroundNode.children[0]; // 获取到当前皮肤节点
        if (globalSkinData.Name == currentGlobalSkin.name) return;
        Loader.loadRes(`resources/Prefabs/SceneSkin/${globalSkinData.Image}`, cc.Prefab, (res: cc.Prefab) => {
            if (!this.BackgroundNode) return
            currentGlobalSkin.destroy();
            let node = cc.instantiate(res);
            this.BackgroundNode.addChild(node);
            node.position = cc.v2();
            node.name = globalSkinData.Name;
            if (globalSkinUse.id != 30076) {
                node.getComponent(WeatherGlobalSkin).init();
            }
        });
        // 切换建筑
        // UIHelper.updateGlobalSkin();
        this.skinNodesArr.forEach(m => {
            UIHelper.updateChildren(m);
        })
    }

    @message(EventName.ShowCaveOccupiedAnim)
    showCaveOccupiedAnim(x: number, y: number) {
        let node: cc.Node;
        const tbl = BattleMapConfigHelper.s_instance.getFloorMapTbl(y, x);
        if (tbl.Facility > 0 && GTable.getFacilityTblById(tbl.Facility).Area === 2) {
            node = cc.instantiate(this.openDoubleFloorPrefab);
            this.node.addChild(node);
            node.setPosition(this.node.convertToNodeSpaceAR(this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x + 0.5, y, 1))));
            node.getComponent(OpenCaveAnim).setFacilityId(tbl.Facility);
        } else {
            node = cc.instantiate(this.openFloorPrefab);
            this.node.addChild(node);
            node.setPosition(this.node.convertToNodeSpaceAR(this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x, y, 1))));
        }
        let scale = this.node.scale;
        let pos = this.node.position;
        this.selectBox.node.active = false;
        this.focusFacility(node);
        this.mode = BuildMode.BUILD;
        // SoundTool.pauseMusic();
        // SoundTool.playEffect(GameDef.SoundBuild);
        this.hideUI();
        Dispatcher.dispatchEvent(EventName.hideMainUI);
        node.children[0].getComponent(cc.Animation).on(cc.Animation.EventType.FINISHED, () => {
            node.destroy();
            cc.tween(this.node)
                .to(0.15, { scale, x: pos.x, y: pos.y }, { easing: 'sineInOut' })
                .call(() => {
                    this.limitNodePosition();
                    this.showUI();
                    Dispatcher.dispatchEvent(EventName.showMainUI);
                    this.mode = BuildMode.NONE;
                })
                .start();
        });
    }

    @message(EventName.buildCave)
    buildCave(type: number, x: number, y: number) {
        if (this.CaveNodes[y][x] != null) {
            this.CaveNodes[y][x].destroy();
            if (this.CaveNodes[y][x + 1] == this.CaveNodes[y][x]) {
                this.CaveNodes[y][x + 1] = this.CaveNodes[y][x] = null;
            } else if (this.CaveNodes[y][x - 1] == this.CaveNodes[y][x]) {
                this.CaveNodes[y][x - 1] = this.CaveNodes[y][x] = null;
            } else {
                this.CaveNodes[y][x] = null;
            }
        }
        let url = "Prefabs/Games/Cave";
        if (PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME) {
            url = "resources/GloadPrefabs/Games/Cave";
        }
        GAssets.load(url, cc.Prefab, (err, res) => {
            if (err) return console.log(err);
            let node = cc.instantiate(res);
            node.position = this.getPositionByXY(x, y, 1);
            // node.setPosition(this.getPositionByXY(x, y, 1));
            node.getComponent(Cave).init(x, y);
            this.frontCaveNode.addChild(node);
            if (type === 3) {
                const stairHoleNode = node.getChildByName("stair");
                if (stairHoleNode) {
                    this.scheduleOnce(() => {
                        UIHelper.updateChildren(stairHoleNode);
                    }, x * 0.1)

                    this.skinNodesArr.push(stairHoleNode);
                    NodeHelper.changeParent(stairHoleNode, this.stairHoleArea);
                }
            }
            this.CaveNodes[y][x] = node;
            const xAvailable = y < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(y) : BattleManager.s_instance.getUnlockCave(y));
            if (xAvailable.indexOf(x) > -1) {
                this.updateSkin(node, y, 1);
            }
            this.scheduleOnce(() => {
                UIHelper.updateChildren(node);
            }, x * 0.1)
            this.skinNodesArr.push(node);
        })

    }

    @message(EventName.moveFacility)
    initFacility(id: number, x: number, y: number, area: number, hide?: boolean) {
        if (this.CaveNodes[y][x] != null) {
            this.CaveNodes[y][x].destroy();
            this.CaveNodes[y][x] = null;
        }

        if (area == 2 && this.CaveNodes[y][x + 1] != null) {
            this.CaveNodes[y][x + 1].destroy();
            this.CaveNodes[y][x + 1] = null;
        }

        Loader.loadFacilityPrefab(id, (prefab: cc.Prefab) => {
            if (!cc.isValid(this.frontCaveNode, true)) return;
            let node = cc.instantiate(prefab);
            node.name = id.toString();
            node.zIndex = y;
            let tbl = GTable.getFacilityTblById(id);
            if (tbl.Type == 4) node.zIndex += 1;
            node.setPosition(this.getPositionByXY(x, y, area))
            if (area == 1) {
                this.CaveNodes[y][x] = node;
                this.updateSkin(node, y, area)
            } else {
                this.CaveNodes[y][x + 1] = this.CaveNodes[y][x] = node;
                this.CaveNodes[y][x] = node;
                this.updateSkin(node, y, area)
            }
            this.caveContainer.addChild(node);
            // const maxfloor = BattleManager.s_instance.getMaxFloor();
            // if(y>=maxfloor){
            //     node.active = false;
            // }
            if (tbl.Type === 0 || tbl.Type === 2) {
                GAssets.load(WindowName.FacilityBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const BubbleNode = cc.instantiate(prefab);
                        BubbleNode.getComponent(Bubble).init(id, node, !hide);
                        BubbleNode.name = id.toString();
                        this.FacilityBubbleArea.addChild(BubbleNode);
                        NodeHelper.setPosInNodeSpace(BubbleNode, cc.v2(0, 100), node);
                    } else {
                        console.log(err);
                    }
                });
            }
            if (tbl.Type === 0 || tbl.Type === 1 || tbl.Type === 2) {
                GAssets.load(WindowName.FacilityAddEmployeeBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const AddEmployeeBubbleNode = cc.instantiate(prefab);
                        AddEmployeeBubbleNode.getComponent(RecruitBtn).init(id, node);
                        AddEmployeeBubbleNode.name = id.toString();
                        this.FacilityAddEmployeeBubbleArea.addChild(AddEmployeeBubbleNode);
                        if (tbl.Area === 1) {
                            NodeHelper.setPosInNodeSpace(AddEmployeeBubbleNode, cc.v2(85, 85), node);
                        } else if (tbl.Area === 2) {
                            NodeHelper.setPosInNodeSpace(AddEmployeeBubbleNode, cc.v2(145, 85), node);
                        }
                    } else {
                        console.log(err);
                    }
                });
            }
            const BubbleNode = node.getChildByName("Bubble");
            if (BubbleNode) {
                BubbleNode.name = id.toString();
                NodeHelper.changeParent(BubbleNode, this.FacilityBubbleArea);
            }

            this.scheduleOnce(() => {
                UIHelper.updateChildren(node);
            }, x * 0.1)
            this.skinNodesArr.push(node);

            this.finishCount++;
            if (this.finishCount == this.initCount) {
                this.scheduleOnce(() => {
                    Dispatcher.dispatchEvent(EventName.initEmployeeOnScene, [this.CaveNodes]);
                    Dispatcher.dispatchEvent(EventName.initThief, [this.CaveNodes]);
                    Dispatcher.dispatchEvent(EventName.initMapBlock, [this.CaveNodes]);
                    Dispatcher.dispatchEvent(EventName.initWeakGuide, [this.CaveNodes]);
                    Dispatcher.dispatchEvent(EventName.initRubbish, [this.CaveNodes]);
                    console.log("初始化完成");
                }, 1)
            }
            if (hide) Dispatcher.dispatchEvent(EventName.hideCreatorBubble);
        });
    }

    @message(EventName.buildFacility)
    buildFacility(id: number, x: number, y: number, area: number) {
        let node = cc.instantiate(this.buildingAnimPrefab[area > 1 ? 1 : 0])
        node.setPosition(this.node.convertToNodeSpaceAR(this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x, y, area))));
        this.buildingAnimArea.addChild(node);

        this.scheduleOnce(() => {
            if (id < 1000) {
                this.buildCave(id, x, y);
            } else {
                this.initFacility(id, x, y, area, true);
            }
        }, 2);

        let scale = this.node.scale;
        let pos = this.node.position;
        this.selectBox.node.active = false;
        this.focusFacility(node);
        this.mode = BuildMode.BUILD;
        SoundTool.pauseMusic();
        SoundTool.playEffect(GameDef.SoundBuild);
        this.hideUI();
        node.children[0].getComponent(cc.Animation).on(cc.Animation.EventType.FINISHED, function () {
            node.destroy();
            Dispatcher.dispatchEvent(EventName.buildFacilityFinish);
            cc.tween(this.node)
                .to(0.15, { scale, x: pos.x, y: pos.y }, { easing: 'sineInOut' })
                .call(() => {
                    this.limitNodePosition();
                    this.showUI();
                })
                .start();
        }, this);
    }

    updateSkin(node: cc.Node, floor, area) {
        return//去除加速皮肤
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            let skinType = SkinManager.s_instance.querySkinInfoByFloor(floor);
            let index = 0//单双
            if (area == 2) {//area占用格子
                index = Math.random() > 0.5 ? 0 : 1;
            } else {
                index = Math.random() > 0.5 ? 2 : 3;
            }

            node.removeChild(node.getChildByName("skinNode"));
            let type = SkinManager.s_instance.getSkinType();
            if (skinType > 0 && skinType != type.classic) {
                if (!cc.isValid(node, true)) return;
                let skinNode = cc.instantiate(this.caveSkinPrefab);
                skinNode.getComponent(CaveSkin).init(skinType, index);
                node.addChild(skinNode);
                skinNode.name = "skinNode";
            }
        }
    }

    @message([EventName.SkinUseSuccess])
    SkinUseSuccess() {
        let map = FacilityManager.s_instance.getMap();
        for (let y = 0; y < map.length; ++y) {
            let node
            let floor = map[y];
            for (let x = 0; x < floor.length; ++x) {
                node = this.CaveNodes[y][x]
                if (floor[x] < 1000) {
                    const xAvailable = y < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(y) : BattleManager.s_instance.getUnlockCave(y));
                    if (xAvailable.indexOf(x) > -1) {
                        this.updateSkin(node, y, 1);
                    }
                } else {
                    let tbl = GTable.getFacilityTblById(floor[x]);
                    let area = tbl.Area;
                    this.updateSkin(node, y, area)
                }
            }
        }
    }

    hideUI() {
        Dispatcher.dispatchEvent(EventName.hideMapBlock);
        Dispatcher.dispatchEvent(EventName.hideCreatorBubble);
        Dispatcher.dispatchEvent(EventName.hideEmployeeOnScene);
        Dispatcher.dispatchEvent(EventName.hideRubbish);
        Dispatcher.dispatchEvent(EventName.hideThief);
        Dispatcher.dispatchEvent(EventName.hideHamster);
        Dispatcher.dispatchEvent(EventName.hideAddEmployeeBubble);
    }

    showUI() {
        Dispatcher.dispatchEvent(EventName.showMapBlock);
        Dispatcher.dispatchEvent(EventName.showCreatorBubble);
        Dispatcher.dispatchEvent(EventName.showEmployeeOnScene);
        Dispatcher.dispatchEvent(EventName.showRubbish);
        Dispatcher.dispatchEvent(EventName.showThief);
        Dispatcher.dispatchEvent(EventName.showHamster);
        Dispatcher.dispatchEvent(EventName.showAddEmployeeBubble);
    }

    @message(EventName.updateFacilitySucc)
    updateFacility(id: number) {
        let tbl = GTable.getFacilityTblById(id);
        let area = tbl.Area;
        let { x, y } = FacilityManager.s_instance.getFacilityPosById(id);

        Loader.loadFacilityPrefab(id, (prefab: cc.Prefab) => {
            let node = cc.instantiate(prefab);
            node.name = id.toString();
            node.zIndex = y;

            if (tbl.Type == 4) node.zIndex += 1;
            node.setPosition(this.getPositionByXY(x, y, area))

            this.updateSkin(node, y, area)
            if (this.CaveNodes[y][x] != null) {
                this.CaveNodes[y][x].destroy();
                this.CaveNodes[y][x] = node;
            }

            if (area == 2 && this.CaveNodes[y][x + 1] != null) {
                this.CaveNodes[y][x + 1].destroy();
                this.CaveNodes[y][x + 1] = this.CaveNodes[y][x] = node;
            }

            this.caveContainer.addChild(node);
            let anim = node.getComponent(cc.Animation);
            let clip = anim.getClips();
            anim.on('finished', () => {
                if (clip.length > 1) {
                    anim.play();
                }
            }, this)
            if (anim) {
                if (clip.length > 1) {
                    anim.play(clip[clip.length - 1].name, 0);
                } else {
                    anim.play(clip[0].name, 0);
                }
            }

            if (tbl.Type === 0 || tbl.Type === 2) {
                GAssets.load(WindowName.FacilityBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const BubbleNode = cc.instantiate(prefab);
                        BubbleNode.getComponent(Bubble).init(id, node, false);
                        this.FacilityBubbleArea.addChild(BubbleNode);
                        NodeHelper.setPosInNodeSpace(BubbleNode, cc.v2(0, 100), node);
                    } else {
                        console.log(err);
                    }
                });
            }
            if (tbl.Type === 0 || tbl.Type === 1 || tbl.Type === 2) {
                GAssets.load(WindowName.FacilityAddEmployeeBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const AddEmployeeBubbleNode = cc.instantiate(prefab);
                        AddEmployeeBubbleNode.getComponent(RecruitBtn).init(id, node);
                        this.FacilityAddEmployeeBubbleArea.addChild(AddEmployeeBubbleNode);
                        if (tbl.Area === 1) {
                            NodeHelper.setPosInNodeSpace(AddEmployeeBubbleNode, cc.v2(85, 85), node);
                        } else if (tbl.Area === 2) {
                            NodeHelper.setPosInNodeSpace(AddEmployeeBubbleNode, cc.v2(145, 85), node);
                        }
                    } else {
                        console.log(err);
                    }
                });
            }

            const BubbleNode = node.getChildByName("Bubble");
            if (BubbleNode) {
                NodeHelper.changeParent(BubbleNode, this.FacilityBubbleArea);
            }
            // this.initMap()
        })

    }

    @message(EventName.showSelectBox)
    showSelectBox(num: number) {
        if (GameDef.SystemInclude.serverSettlement) {
            this.mode = BuildMode.SELECT;
            this.selectBox.setCount(num);
            this.selectArea = num;
            let pos = GModel.facility.buildFacilityInfo.buildPos;
            this.setSelectBox(this.CaveNodes[pos.x][pos.y].convertToWorldSpaceAR(cc.Vec2.ZERO));
            let localPos = this.node.parent.convertToNodeSpaceAR(this.selectBox.node.convertToWorldSpaceAR(cc.Vec2.ZERO));
            this.node.x -= localPos.x;
            this.node.y -= localPos.y;
            this.limitNodePosition();
            this.selectBox.node.active = true;
        } else {
            this.mode = BuildMode.SELECT;
            this.selectBox.setCount(num);
            this.selectArea = num;
            let pos = FacilityManager.s_instance.getEmptyCave(num);
            if (pos != null && this.CaveNodes[pos.x][pos.y] != null) {
                this.setSelectBox(this.CaveNodes[pos.x][pos.y].convertToWorldSpaceAR(cc.Vec2.ZERO));
            } else {
                let floor = BattleManager.s_instance.getMaxFloor();
                let node = this.CaveNodes[floor - 1].find(item => item != null);
                this.setSelectBox(node.convertToWorldSpaceAR(cc.Vec2.ZERO));
            }
            let localPos = this.node.parent.convertToNodeSpaceAR(this.selectBox.node.convertToWorldSpaceAR(cc.Vec2.ZERO));
            this.node.x -= localPos.x;
            this.node.y -= localPos.y;
            this.limitNodePosition();
            this.selectBox.node.active = true;
        }
    }

    @message(EventName.hideSelectBox)
    hideSelectBox() {
        this.selectBox.node.active = false;
        this.selectArea = 0;
        this.mode = BuildMode.NONE;
    }

    private setSelectBox(worldPos: cc.Vec2) {
        let { x, y } = this.getXY(worldPos);
        if (GameDef.SystemInclude.serverSettlement) {
            if (GModel.facility.buildFacilityInfo.setBuildPos(x, y)) {
                this.selectBox.showNormal();
            } else {
                this.selectBox.showErr();
            }

            let pos = this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x, y, this.selectArea))
            this.selectBox.node.setPosition(this.selectBox.node.parent.convertToNodeSpaceAR(pos));
        } else {
            if (FacilityManager.s_instance.setBuildEnable(x, y, this.selectArea)) {
                this.selectBox.showNormal();
            } else {
                this.selectBox.showErr();
            }

            let pos = this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x, y, this.selectArea))
            this.selectBox.node.setPosition(this.selectBox.node.parent.convertToNodeSpaceAR(pos));
        }
    }

    @message(EventName.focusFacilityDetail)
    focusFacilityDetail(FacilityId: number) {
        if (FacilityId === GameDef.FacilityId.Well) {
            let caveNode = this.CaveNodes[2][9];
            this.focusFacility(caveNode, 1);

            let GuidePrefab = cc.instantiate(this.GuidePrefab);
            GuidePrefab.setPosition(cc.v2(-60, 0));
            caveNode.addChild(GuidePrefab);
            GuidePrefab.name = "caveNode"

            const cb = () => {
                if (caveNode.getChildByName("caveNode")) {
                    this.unschedule(cb);
                    caveNode.removeChild(caveNode.getChildByName("caveNode"));
                }
            }
            this.schedule(cb, 3);
        }
    }

    @message(EventName.openFacilityDetail)
    openFacilityDetailById(FacilityId: number) {
        const exist = this.CaveNodes.some(caveNodeArr => {
            return caveNodeArr.some(caveNode => {
                if (caveNode.name == FacilityId.toString()) {
                    this._openFacilityDetail(caveNode, FacilityId);
                    return true;
                } else {
                    return false;
                }
            })
        })
        if (!exist) {
            WindowHelper.s_instance.openWnd("Facility");
        }
    }

    private _openFacilityDetail(node: cc.Node, id: number) {
        if (GameDef.Debug.drawcall) {
            node.active = !node.active;
            cc.find("Canvas/GameScene/PasserWalkArea").active = false;
            cc.find("Canvas/GameScene/ThiefArea").active = false;
            cc.find("Canvas/GameScene/HamsterArea").active = false;
            cc.find("Canvas/GameScene/EmployeeWalkArea").active = false;
            return;
        }

        if (ForceGuideManager.s_instance.getData().curGuideId == 1033 && id == 120001) {//处理新手强指引导致问题
            return
        }
        this.focusFacility(node);
        Dispatcher.dispatchEvent(EventName.hideMainUI);
        Dispatcher.dispatchEvent(EventName.hideCreatorBubble);
        Dispatcher.dispatchEvent(EventName.hideAddEmployeeBubble);

        if (id === GameDef.FacilityId.Well) {
            WindowHelper.s_instance.openWnd("MineFacilityDetail");
        } else if (id === GameDef.FacilityId.WishTree) {
            WindowHelper.s_instance.openWnd("FacilityWishDetail");
        } else if (id === GameDef.FacilityId.Chest) {
            WindowHelper.s_instance.openWnd("FacilityChestDetail");
        } else if (id === GameDef.FacilityId.Radar) {
            WindowHelper.s_instance.openWnd("RadarEntrance");
        } else if (id === GameDef.FacilityId.AncientTree) {
            WindowHelper.s_instance.openWnd("AncientTreeEntrance");
        } else {
            let tbl = GTable.getFacilityTblById(id);
            if (id === GameDef.FacilityId.MaterialConvert) {
                WindowHelper.s_instance.openWnd("FacilityDetail", null, [id]);
            } else if (tbl.Type >= 3) {
                WindowHelper.s_instance.openWnd("FacilitySmallDetail", null, [id]);
            } else {
                // if (ForceGuideManager.s_instance.getData().curGuideId == 1033 && id == 120001) {//处理新手强指引导致问题
                // }
                // else {
                WindowHelper.s_instance.openWnd("FacilityDetail", null, [id]);
                // }
            }
        }
    }

    private openFacilityDetail(node: cc.Node, id: number) {
        if (GameDef.SystemInclude.serverSettlement ? GModel.guide.needBlock() : ForceGuideManager.s_instance.needBlock()) return;
        this._openFacilityDetail(node, id);
    }

    @message(EventName.closeFacilityDetail)
    closeFacilityDetail(param?: { disableRecover: boolean }) {
        if (param && param.disableRecover) {
            return;
        }
        Dispatcher.dispatchEvent(EventName.showMainUI);
        cc.tween(this.node)
            .to(0.15, { scale: this.scaleBefore, x: this.posBefore.x, y: this.posBefore.y }, { easing: 'sineInOut' })
            .call(() => {
                this.limitNodePosition();
                Dispatcher.dispatchEvent(EventName.showCreatorBubble);
                Dispatcher.dispatchEvent(EventName.showAddEmployeeBubble);
            })
            .start();
    }

    @message(EventName.switchFacilityDetail)
    switchFacility(FacilityId: number, isNext: Boolean) {
        if (isNext) {
            this.openFacilityDetailById(FacilityManager.s_instance.getNextFacility(FacilityId));
        } else {
            this.openFacilityDetailById(FacilityManager.s_instance.getPrevFacility(FacilityId));
        }
    }

    private focusFacility(node: cc.Node, scaleVal: number = 2.5) {
        let worldPos = node.convertToWorldSpaceAR(cc.Vec2.ZERO);
        let scale = scaleVal / this.node.scale;
        let x = (this.node.x + (cc.winSize.width / 2 - worldPos.x)) * scale;
        let y = (this.node.y + (cc.winSize.height / 2 - worldPos.y)) * scale + 250;
        if (scaleVal == 1) {
            x = this.node.x;
            y = this.node.y + 250;
        }
        cc.tween(this.node)
            .to(0.15, { x, y, scale: scaleVal }, { easing: 'sineInOut' })
            .start();

    }

    private getXY(worldPos: cc.Vec2): cc.Vec2 {
        let localPos = this.caveContainer.convertToNodeSpaceAR(worldPos);
        if (localPos.y > 0) return cc.v2(-1, -1);
        let y = Math.abs(Math.floor(localPos.y / GameDef.CaveHeight)) - 1;
        let x = Math.floor(localPos.x / GameDef.CaveWidth + 0.5) + Math.floor(GameDef.CaveColumn / 2);
        return cc.v2(x, y);
    }

    private getPositionByXY(x: number, y: number, area: number): cc.Vec2 {
        let pos = cc.v2();
        if (area == 1) {
            pos.x = (x - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
        } else if (area == 2) {
            pos.x = (x - (GameDef.CaveColumn - 2) / 2) * GameDef.CaveWidth;
        }
        pos.y = (-0.5 - y) * GameDef.CaveHeight;
        return pos;
    }

    @message(EventName.leaveRaceScene)
    Visiable() {
        this.node.opacity = 255;
    }

    @message(EventName.enterRaceScene)
    Invisible() {
        this.node.opacity = 0;
    }
}
