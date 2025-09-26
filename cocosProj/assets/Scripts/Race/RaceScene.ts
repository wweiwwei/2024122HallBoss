import SelectBox from "../Components/Games/SelectBox";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import SoundTool from "../DataTool/SoundTool";
import { message } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BaseComp from "../Framework/UI/BaseComp";
import Loader from "../Utils/Loader";
import NodeHelper from "../Utils/NodeHelper";
import RaceBubble from "./Components/RaceBubble";
import RaceCave from "./Components/RaceCave";
import RaceRecruitBtn from "./Components/RaceRecruitBtn";
import RaceData from "./Data/RaceData";
import RaceEventName from "./Event/RaceEventName";
import RaceWindowHelper from "./Window/RaceWindowHelper";
import RaceWindowName from "./Window/RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

enum BuildMode {
    NONE = 0,
    SELECT = 1,
    BUILD = 2,
    THIEF = 3
}

@ccclass
@menu("Scene/RaceScene")
export default class RaceScene extends BaseComp {
    @property(cc.Prefab)
    cavePrefab: cc.Prefab = null;

    @property(cc.Node)
    caveContainer: cc.Node = null;

    @property(cc.Node)
    frontCaveNode: cc.Node = null;

    @property(SelectBox)
    selectBox: SelectBox = null;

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

    @property(cc.Integer)
    margin: number = 100;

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
    private touchIds: Array<{ id: number, location: cc.Vec2 }> = [];
    private doubleClick: boolean = false;
    private posBefore: cc.Vec2 = cc.v2(0, 960);
    private scaleBefore: number = 1;

    initOnLoad() {
        this.initEvent();
        this.initMap();
        this.initSchedule();
        this.checkAddEmployeeBubbleShow();
    }

    start() {
        this.limitNodePosition();
    }

    initSchedule() {
        RaceData.s_instance.getManager("Employee").updateEmployeePower();
        this.schedule(() => {
            RaceData.s_instance.getManager("Employee").updateEmployeePower();
        }, 5)
    }

    initEvent() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.MOUSE_WHEEL, this.onMouseWheel, this);
    }


    @message([RaceEventName.showAddEmployeeBubble])
    checkAddEmployeeBubbleShow() {
        this.FacilityAddEmployeeBubbleArea.active = true;
    }

    @message(RaceEventName.hideAddEmployeeBubble)
    hideAddEmployeeBubble() {
        this.FacilityAddEmployeeBubbleArea.active = false;
    }

    onTouchStart(event: cc.Event.EventTouch) {
        if (this.mode == BuildMode.BUILD || this.mode == BuildMode.THIEF) return;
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

        this.updateTouchIds(event.getID(), event.getLocation());

        if (this.touchIds.length == 1) {
            let pos = this.touchIds[0].location;
            if (this.originPos != null && this.touchStartPos != null) {
                let dist = pos.sub(this.touchStartPos)
                pos = this.originPos.add(dist);
                this.node.setPosition(pos);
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
        this.limitNodePosition();

    }

    onTouchEnd(event: cc.Event.EventTouch) {
        if (this.mode == BuildMode.BUILD || this.mode == BuildMode.THIEF) return;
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
                    let id = RaceData.s_instance.getManager("Facility").getFacilityByPos(x, y);
                    if (id > 1000) {
                        let node = this.CaveNodes[y][x];
                        if (node) {
                            this.posBefore = this.node.getPosition();
                            this.scaleBefore = this.node.scale;
                            this.openFacilityDetail(node, id);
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
        let map = RaceData.s_instance.getManager("Facility").getMap();
        this.CaveNodes = [];
        for (let y = 0; y < map.length; ++y) {
            let floor = map[y];
            if (this.CaveNodes[y] == null) this.CaveNodes[y] = [];
            for (let x = 0; x < floor.length; ++x) {
                if (floor[x] < 1000) {
                    this.buildCave(floor[x], x, y);
                } else {
                    let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(floor[x]);
                    this.initCount++;
                    this.initFacility(floor[x], x, y, tbl.Area);
                    if (floor[x + 1] == floor[x]) x += 1;
                }
            }
        }
    }

    @message(RaceEventName.buildCave)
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
        let node = cc.instantiate(this.cavePrefab);
        node.setPosition(this.getPositionByXY(x, y, 1));
        node.getComponent(RaceCave).init(x, y);
        this.frontCaveNode.addChild(node);
        if (type === 3) {
            const stairHoleNode = node.getChildByName("stair");
            if (stairHoleNode) {
                NodeHelper.changeParent(stairHoleNode, this.stairHoleArea);
            }
        }
        this.CaveNodes[y][x] = node;
    }

    @message(RaceEventName.moveFacility)
    initFacility(id: number, x: number, y: number, area: number, hide?: boolean) {
        if (this.CaveNodes[y][x] != null) {
            this.CaveNodes[y][x].destroy();
            this.CaveNodes[y][x] = null;
        }

        if (area == 2 && this.CaveNodes[y][x + 1] != null) {
            this.CaveNodes[y][x + 1].destroy();
            this.CaveNodes[y][x + 1] = null;
        }

        Loader.loadRaceFacilityPrefab(id, (prefab: cc.Prefab) => {
            let node = cc.instantiate(prefab);
            node.name = id.toString();
            node.zIndex = y;
            let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            if (tbl.Type == 4) node.zIndex += 1;
            node.setPosition(this.getPositionByXY(x, y, area))
            if (area == 1) {
                this.CaveNodes[y][x] = node;
            } else {
                this.CaveNodes[y][x + 1] = this.CaveNodes[y][x] = node;
            }
            this.caveContainer.addChild(node);
            // const maxfloor = BattleManager.s_instance.getMaxFloor();
            // if(y>=maxfloor){
            //     node.active = false;
            // }
            if (tbl.Type === 0 || tbl.Type === 2) {
                GAssets.load(RaceWindowName.RaceFacilityBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const BubbleNode = cc.instantiate(prefab);
                        BubbleNode.getComponent(RaceBubble).init(id, node, !hide);
                        BubbleNode.name = id.toString();
                        this.FacilityBubbleArea.addChild(BubbleNode);
                        NodeHelper.setPosInNodeSpace(BubbleNode, cc.v2(0, 100), node);
                    } else {
                        console.log(err);
                    }
                });
            }
            if (tbl.Type === 0 || tbl.Type === 1 || tbl.Type === 2) {
                GAssets.load(RaceWindowName.RaceFacilityAddEmployeeBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const AddEmployeeBubbleNode = cc.instantiate(prefab);
                        AddEmployeeBubbleNode.getComponent(RaceRecruitBtn).init(id, node);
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

            this.finishCount++;
            if (this.finishCount == this.initCount) {
                // 初始化
            }
            if (hide) Dispatcher.dispatchEvent(RaceEventName.hideCreatorBubble);
        });
    }

    @message(RaceEventName.buildFacility)
    buildFacility(id: number, x: number, y: number, area: number) {
        let node = cc.instantiate(this.buildingAnimPrefab[area > 1 ? 1 : 0])
        node.setPosition(this.node.convertToNodeSpaceAR(this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x, y, area))));
        this.buildingAnimArea.addChild(node);

        this.scheduleOnce(() => {
            this.initFacility(id, x, y, area, true);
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
            Dispatcher.dispatchEvent(RaceEventName.buildFacilityFinish);
            cc.tween(this.node)
                .to(0.15, { scale, x: pos.x, y: pos.y }, { easing: 'sineInOut' })
                .call(() => {
                    this.limitNodePosition();
                    this.showUI();
                })
                .start();
        }, this);
    }

    hideUI() {
        Dispatcher.dispatchEvent(RaceEventName.hideCreatorBubble);
        Dispatcher.dispatchEvent(RaceEventName.hideEmployeeOnScene);
        Dispatcher.dispatchEvent(RaceEventName.hideAddEmployeeBubble);
        Dispatcher.dispatchEvent(RaceEventName.hideHamster);
    }

    showUI() {
        Dispatcher.dispatchEvent(RaceEventName.showCreatorBubble);
        Dispatcher.dispatchEvent(RaceEventName.showEmployeeOnScene);
        Dispatcher.dispatchEvent(RaceEventName.showAddEmployeeBubble);
        Dispatcher.dispatchEvent(RaceEventName.showHamster);
    }

    @message(RaceEventName.updateFacilitySucc)
    updateFacility(id: number) {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        let area = tbl.Area;
        let { x, y } = RaceData.s_instance.getManager("Facility").getFacilityPosById(id);


        Loader.loadRaceFacilityPrefab(id, (prefab: cc.Prefab) => {
            let node = cc.instantiate(prefab);
            node.name = id.toString();
            node.zIndex = y;

            if (tbl.Type == 4) node.zIndex += 1;
            node.setPosition(this.getPositionByXY(x, y, area))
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
                GAssets.load(RaceWindowName.RaceFacilityBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const BubbleNode = cc.instantiate(prefab);
                        BubbleNode.getComponent(RaceBubble).init(id, node, false);
                        this.FacilityBubbleArea.addChild(BubbleNode);
                        NodeHelper.setPosInNodeSpace(BubbleNode, cc.v2(0, 100), node);
                    } else {
                        console.log(err);
                    }
                });
            }
            if (tbl.Type === 0 || tbl.Type === 1 || tbl.Type === 2) {
                GAssets.load(RaceWindowName.RaceFacilityAddEmployeeBubble, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        const AddEmployeeBubbleNode = cc.instantiate(prefab);
                        AddEmployeeBubbleNode.getComponent(RaceRecruitBtn).init(id, node);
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
        })

    }

    @message(RaceEventName.showSelectBox)
    showSelectBox(num: number) {
        this.mode = BuildMode.SELECT;
        this.selectBox.setCount(num);
        this.selectArea = num;
        let pos = RaceData.s_instance.getManager("Facility").getEmptyCave(num);
        if (pos != null && this.CaveNodes[pos.x][pos.y] != null) {
            this.setSelectBox(this.CaveNodes[pos.x][pos.y].convertToWorldSpaceAR(cc.Vec2.ZERO));
        } else {
            let floor = RaceData.s_instance.getConfig().getMaxFloor();
            let node = this.CaveNodes[floor - 1].find(item => item != null);
            this.setSelectBox(node.convertToWorldSpaceAR(cc.Vec2.ZERO));
        }
        let localPos = this.node.parent.convertToNodeSpaceAR(this.selectBox.node.convertToWorldSpaceAR(cc.Vec2.ZERO));
        this.node.x -= localPos.x;
        this.node.y -= localPos.y;
        this.limitNodePosition();
        this.selectBox.node.active = true;
    }

    @message(RaceEventName.hideSelectBox)
    hideSelectBox() {
        this.selectBox.node.active = false;
        this.selectArea = 0;
        this.mode = BuildMode.NONE;
    }

    private setSelectBox(worldPos: cc.Vec2) {
        let { x, y } = this.getXY(worldPos);

        if (RaceData.s_instance.getManager("Facility").setBuildEnable(x, y, this.selectArea)) {
            this.selectBox.showNormal();
        } else {
            this.selectBox.showErr();
        }

        let pos = this.caveContainer.convertToWorldSpaceAR(this.getPositionByXY(x, y, this.selectArea))
        this.selectBox.node.setPosition(this.selectBox.node.parent.convertToNodeSpaceAR(pos));
    }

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
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceFacility);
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
        this.focusFacility(node);
        Dispatcher.dispatchEvent(RaceEventName.hideMainUI);
        Dispatcher.dispatchEvent(RaceEventName.hideCreatorBubble);
        Dispatcher.dispatchEvent(RaceEventName.hideAddEmployeeBubble);
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        if (tbl.Type >= 3) {
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceFacilitySmallDetail, null, [id]);
        } else {
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceFacilityDetail, null, [id]);
        }

    }

    private openFacilityDetail(node: cc.Node, id: number) {
        this._openFacilityDetail(node, id);
    }

    @message(RaceEventName.closeFacilityDetail)
    closeFacilityDetail() {
        Dispatcher.dispatchEvent(RaceEventName.showMainUI);
        cc.tween(this.node)
            .to(0.15, { scale: this.scaleBefore, x: this.posBefore.x, y: this.posBefore.y }, { easing: 'sineInOut' })
            .call(() => {
                this.limitNodePosition();
                Dispatcher.dispatchEvent(RaceEventName.showCreatorBubble);
                Dispatcher.dispatchEvent(RaceEventName.showAddEmployeeBubble);
            })
            .start();
    }

    @message(RaceEventName.switchFacilityDetail)
    switchFacility(FacilityId: number, isNext: Boolean) {
        if (isNext) {
            this.openFacilityDetailById(RaceData.s_instance.getManager("Facility").getNextFacility(FacilityId));
        } else {
            this.openFacilityDetailById(RaceData.s_instance.getManager("Facility").getPrevFacility(FacilityId));
        }
    }

    private focusFacility(node: cc.Node) {
        let worldPos = node.convertToWorldSpaceAR(cc.Vec2.ZERO);
        let scale = 2.5 / this.node.scale;
        let x = (this.node.x + (cc.winSize.width / 2 - worldPos.x)) * scale;
        let y = (this.node.y + (cc.winSize.height / 2 - worldPos.y)) * scale + 250;
        cc.tween(this.node)
            .to(0.15, { x, y, scale: 2.5 }, { easing: 'sineInOut' })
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
}