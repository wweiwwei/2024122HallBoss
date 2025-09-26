import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import ManorWareHouse from "./ManorWareHouse";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ManorBlockControl from "./ManorBlockControl";
import ManorMap from "./ManorMap";
import PlantPrefab from "./PlantPrefab";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import RoadSearchTool from "../../Scripts/Utils/RoadSearchTool";
import MoveTempItem from "./MoveTempItem";
import BuildTempItem from "./BuildTempItem";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import GameDef from "../../Scripts/Config/GameDef";


interface BaseZoomState {
    ctx: Zoom
    onTouchStart(event: cc.Event.EventTouch): void
    onTouchMove(event: cc.Event.EventTouch): void
    onTouchEnd(event: cc.Event.EventTouch): void
    update(dt: number): void
    endState(): void
}

/** 基本状态 */
class NormalState implements BaseZoomState {

    constructor(public ctx: Zoom) { }

    private chosenId: number = -1;
    private singleTouchStartPos: cc.Vec2 = null

    private switchToEdit = () => { this.ctx.switchState("edit", this.chosenId) }

    onTouchStart(event: cc.Event.EventTouch) {
        let touches = event.getTouches();
        if (touches.length == 1) {
            this.singleTouchStartPos = touches[0].getLocation()
            const pos = this.ctx.mapArea.node.convertToNodeSpaceAR(touches[0].getLocation());
            const blockPos = ManorManager.s_instance.gamePosToBlockPos(pos)
            const id = ManorManager.s_instance.getPosId(blockPos);
            console.log("click", id)
            if (id > 0) {
                this.chosenId = id;
            } else {
                this.chosenId = -1;
            }
        }
        this.ctx.baseTouchStart(event)
    }

    onTouchMove(event: cc.Event.EventTouch) {
        this.ctx.baseTochMove(event)
    }

    onTouchEnd(event: cc.Event.EventTouch) {
        this.ctx.baseTouchEnd(event)
        let touches = event.getTouches();
        if (this.chosenId > 0 && touches.length == 1) {
            // const curPos: cc.Vec2 = touches[0].getLocation();
            if (this.ctx.accMoveDistance < 65) {
                this.onClick(this.chosenId)
            }
        }
    }

    onClick(id: number) {
        const tbl = GTable.getPlantUnlockTblById(id)
        if (!tbl) return
        if (tbl.Type === 1 || tbl.Type === 2) {
            const comp = this.ctx.mapArea.buildingMap.get(id).getComponent(PlantPrefab)
            comp.onClick()
        } else if (tbl.Type === 3) {
            // 建筑
            switch (id) {
                case 7000036: WindowHelper.s_instance.openWnd("WorkbenchDialog", null, [0]); return;
                case 7000037: WindowHelper.s_instance.openWnd("GreenHouseDialog", null, [0]); return;
                case 7000038: ToastHelper.showTip("gkey_5188"); return;
            }
        } else if (tbl.Type === 4) {
            WindowHelper.s_instance.openWnd("ManorBuildDetailWindow", null, [id])
        }
    }

    endState() { }
    update(dt: number): void { }

}

/** 种田状态 */
class AddPlantState implements BaseZoomState {
    constructor(public ctx: Zoom) { }
    onTouchStart(event: cc.Event.EventTouch): void { }
    onTouchMove(event: cc.Event.EventTouch): void { }
    onTouchEnd(event: cc.Event.EventTouch): void { }
    endState() { }
    update(dt: number): void { }
}

/** 建造状态 */
class BuildState implements BaseZoomState {

    constructor(public ctx: Zoom, id: number) {
        if (this.ctx.showBlock) this.ctx.blockControl.showBlock(); // 开启网格
        this.id = id;
        const node = cc.instantiate(this.ctx.tempBuildPrefab)
        this.tempNode = node
        this.tempNode.parent = this.ctx.mapArea.node
        const pos = this.searchBuildable(id, { x: -this.ctx.mainNode.x, y: -this.ctx.mainNode.y })
        node.x = pos.x
        node.y = pos.y
        let picWidth = this.ctx.mainNode.getBoundingBox().width;
        let toX = -pos.x
        if (toX > 0 && toX - 0 > picWidth / 2 - this.ctx.maskNode.width / 2)
            toX = picWidth / 2 - this.ctx.maskNode.width / 2;
        if (toX < 0 && this.ctx.mainNode.x - 0 < this.ctx.mainNode.width / 2 - picWidth / 2)
            toX = this.ctx.maskNode.width / 2 - picWidth / 2;
        cc.tween(this.ctx.node).to(0.1, { x: toX }).start()
        this.tempNode.getComponent(BuildTempItem).init(id)
        if (this.ctx.showBlock) this.ctx.blockControl.syncColor(this.tempNode.getPosition(), id)
    }

    private tempNode: cc.Node = null
    private id: number = null
    private isDrug: boolean = false
    private lastTouchPoint: cc.Vec2 = null

    private searchBuildable(id: number, initPos: { x: number, y: number }) {
        const screenCenterBlock = ManorManager.s_instance.gamePosToBlockPos(initPos)
        const x = Math.round(screenCenterBlock.x)
        const y = Math.round(screenCenterBlock.y)
        const tbl = GTable.getPlantUnlockTblById(id)
        const map = ManorManager.s_instance.mapMatrix
        const pos = RoadSearchTool.findEmptyPlace(map, tbl.area[0], tbl.area[1], { x: x - 3, y: y - 3, width: 6, height: 6 })
            || RoadSearchTool.findEmptyPlace(map, tbl.area[0], tbl.area[1], { x: x - 5, y: y - 5, width: 10, height: 10 })
            || RoadSearchTool.findEmptyPlace(map, tbl.area[0], tbl.area[1], { x: x - 8, y: y - 8, width: 16, height: 16 })
            || RoadSearchTool.findEmptyPlace(map, tbl.area[0], tbl.area[1], { x: x - 12, y: y - 12, width: 24, height: 24 })
            || RoadSearchTool.findEmptyPlace(map, tbl.area[0], tbl.area[1])
        if (pos) {
            const center = ManorManager.s_instance.leftBottomToCenter(id, pos)
            return ManorManager.s_instance.blockPosToGamePos(center)
        } else {
            return initPos
        }
    }

    onTouchStart(event: cc.Event.EventTouch): void {
        const p = event.getTouches()[0];
        const point = this.tempNode.convertToNodeSpaceAR(p.getLocation());
        const rec = ManorManager.s_instance.getBuildingRect(this.id)
        // 选中了节点，可以拖拽
        this.isDrug = rec.contains(point)
        if (!this.isDrug) {
            this.ctx.baseTouchStart(event)
        }
    }

    onTouchMove(event: cc.Event.EventTouch): void {
        if (this.isDrug) {
            let delta = event.getDelta();
            const newPos = this.tempNode.position.add(delta)
            if (this.ctx.showBlock) this.ctx.blockControl.syncColor(newPos, this.id)
            this.tempNode.setPosition(newPos);
            this.lastTouchPoint = event.getTouches()[0].getLocation()
            this.ctx.restrictPic();
        } else {
            this.ctx.baseTochMove(event)
        }
    }

    onTouchEnd(event: cc.Event.EventTouch): void {
        if (this.isDrug) {
            // 网格吸附
            this.tempNode.getComponent(BuildTempItem).syncPos()
        } else {
            this.ctx.baseTouchEnd(event)
        }
        this.lastTouchPoint = null
    }

    endState() {
        if (this.ctx.showBlock) this.ctx.blockControl.hideBlock();
    }

    update(dt: number): void {
        // 检查边缘移动
        if (this.lastTouchPoint) {
            const { x, y } = this.ctx.mainNode.getPosition()
            if (Math.abs(this.lastTouchPoint.x) < 30) {
                this.ctx.mainNode.x += 10
            } else if (Math.abs(this.lastTouchPoint.x - cc.winSize.width) < 30) {
                this.ctx.mainNode.x -= 10
            }
            if (Math.abs(this.lastTouchPoint.y) < 30) {
                this.ctx.mainNode.y += 10
            } else if (Math.abs(this.lastTouchPoint.y - cc.winSize.height) < 30) {
                this.ctx.mainNode.y -= 10
            }
            this.ctx.restrictPic();
            this.tempNode.x += x - this.ctx.mainNode.x
            this.tempNode.y += y - this.ctx.mainNode.y
        }
    }

}

/** 编辑状态 */
class EditState implements BaseZoomState {
    constructor(public ctx: Zoom, id: number) {
        if (this.ctx.showBlock) this.ctx.blockControl.showBlock();
        // 初始化一个节点
        if (id) {
            this.chooseBuilding(id)
        } else {
            this.ctx.blockControl.clearColor()
        }
    }

    private tempNode: cc.Node = null
    private id: number = null
    private lastTouchPoint: cc.Vec2 = null

    private chooseBuilding(id: number) {
        if (this.id === id) return
        if (this.tempNode) {
            this.tempNode.getComponent(MoveTempItem).beforeDestory()
            this.tempNode.destroy()
        }
        this.id = id;
        this.tempNode = cc.instantiate(this.ctx.tempMovePrefab)
        this.tempNode.parent = this.ctx.mapArea.node
        this.tempNode.getComponent(MoveTempItem).init(id, (comp) => {
            const tbl = GTable.getPlantUnlockTblById(id)
            if (tbl.Type !== 4) return // 不应该有这个按钮
            ManorManager.s_instance.removeLand(id)
            this.ctx.mapArea.removeNode(id)
            comp.node.destroy()
            this.id = -1
            this.tempNode = null
            this.ctx.blockControl.clearColor()
        })
        if (this.ctx.showBlock) this.ctx.blockControl.syncColor(this.tempNode.getPosition(), this.id)
    }

    private isDrug = false

    onTouchStart(event: cc.Event.EventTouch): void {
        let touches = event.getTouches();
        if (touches.length == 1) {
            // 否则看是否选中建筑
            const pos = this.ctx.mapArea.node.convertToNodeSpaceAR(touches[0].getLocation());
            const blockPos = ManorManager.s_instance.gamePosToBlockPos(pos)
            const id = ManorManager.s_instance.getPosId(blockPos);
            console.log(id)
            if (id > 0) {
                // 选中建筑，初始化
                this.chooseBuilding(id)
                this.isDrug = true
            } else {
                this.isDrug = false
                this.ctx.baseTouchStart(event)
            }
        }
    }

    onTouchMove(event: cc.Event.EventTouch): void {
        if (this.isDrug) {
            let touches = event.getTouches();
            if (touches.length == 1) {
                let delta = event.getDelta();
                const newPos = this.tempNode.position.add(delta)
                if (this.ctx.showBlock) this.ctx.blockControl.syncColor(newPos, this.id)
                this.tempNode.setPosition(newPos);
                const p = touches[0].getLocation()
                this.lastTouchPoint = p
            }
        } else {
            this.ctx.baseTochMove(event)
        }
    }

    onTouchEnd(event: cc.Event.EventTouch): void {
        if (this.isDrug) {
            this.lastTouchPoint = null
            const hasMove = this.tempNode.getComponent(MoveTempItem).onConfirm()
            if (!hasMove) {
                this.tempNode.getComponent(MoveTempItem).beforeDestory()
                this.tempNode.destroy()
                this.tempNode = null
                this.id = -1
                this.ctx.blockControl.clearColor()
            }
        } else {
            this.ctx.baseTouchEnd(event)
        }
    }

    endState() {
        if (this.tempNode) {
            this.tempNode.getComponent(MoveTempItem).beforeDestory()
            this.tempNode.destroy()
            this.tempNode = null
            this.id = -1
        }
        if (this.ctx.showBlock) this.ctx.blockControl.hideBlock();
    }

    update(dt: number): void {
        // 检查边缘移动
        if (this.isDrug && this.lastTouchPoint) {
            const { x, y } = this.ctx.mainNode.getPosition()
            if (Math.abs(this.lastTouchPoint.x) < 30) {
                this.ctx.mainNode.x += 10
            } else if (Math.abs(this.lastTouchPoint.x - cc.winSize.width) < 30) {
                this.ctx.mainNode.x -= 10
            }
            if (Math.abs(this.lastTouchPoint.y) < 30) {
                this.ctx.mainNode.y += 10
            } else if (Math.abs(this.lastTouchPoint.y - cc.winSize.height) < 30) {
                this.ctx.mainNode.y -= 10
            }
            this.ctx.restrictPic();
            this.tempNode.x += x - this.ctx.mainNode.x
            this.tempNode.y += y - this.ctx.mainNode.y
        }
    }
}

/**
 * 当前场景只管理场景的缩放
 * 开发者:Dandlly
 */
const { ccclass, property } = cc._decorator;
/**暴露全局提示 */
declare global {
    /**http通信模块 */
    const Zoom: Zoom;
}
@ccclass
export default class Zoom extends cc.Component {
    @property(cc.Node) maskNode: cc.Node = null;
    @property(cc.Node) mainNode: cc.Node = null;

    @property(cc.Node) WareHouseItemContent: cc.Node = null;
    @property(ManorWareHouse) WareHouseNode: ManorWareHouse = null;

    /** 建造网格 */
    @property(ManorBlockControl) blockControl: ManorBlockControl = null;
    @property(ManorMap) mapArea: ManorMap = null;
    @property(cc.Prefab) tempBuildPrefab: cc.Prefab = null;
    @property(cc.Prefab) tempMovePrefab: cc.Prefab = null;

    showBlock: boolean = true

    private startPos1: cc.Vec2 = null;
    private startPos2: cc.Vec2 = null;
    private pointsDis: number = null;

    onLoad() {
        this.node.scale = cc.winSize.height / 1920
        window["Zoom"] = this;
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        var manager = cc.director.getCollisionManager();
        manager.enabledDebugDraw = true;
    }

    start() {
        // 初始化
        this.mapArea.init();
        this.blockControl.hideBlock()
        this.blockControl.init();
        cc.game.on(cc.game.EVENT_HIDE, () => {
            GameDataManager.s_instance.saveToServerNoDelay();
        })

        cc.game.on(cc.game.EVENT_SHOW, () => {
            console.log("EVENT_SHOW");

            GameDataManager.s_instance.refreshTime();
            GameDataManager.s_instance.saveToServerNoDelay();
        })
        this.schedule(() => {
            GameDataManager.s_instance.saveToServerNoDelay();
        }, GameDef.SystemInclude.SaveToServerTime);
    }

    // 当前的场景状态机
    private state: BaseZoomState = new NormalState(this);
    private stateIndex: "base" | "addPlant" | "build" | "edit" = "base"

    get currentState() { return this.stateIndex }
    accMoveDistance = 0
    /** base基本状态，addPlant拖动幼苗，build建造模式，edit编辑模式 */
    switchState(index: "base" | "addPlant" | "build" | "edit", id?: number) {
        if (this.stateIndex === index) return;
        this.stateIndex = index;
        this.state.endState();
        console.log("test- index =", index)
        switch (index) {
            case "base": this.state = new NormalState(this); return;
            case "addPlant": this.state = new AddPlantState(this); return;
            case "build": this.state = new BuildState(this, id); return;
            case "edit": this.state = new EditState(this, id); return;
        }
    }

    onTouchStart(event: cc.Event.EventTouch) { this.state.onTouchStart(event); }
    onTouchMove(event: cc.Event.EventTouch) { this.state.onTouchMove(event); }
    onTouchEnd(event: cc.Event.EventTouch) { this.state.onTouchEnd(event); }

    baseTouchStart(event: cc.Event.EventTouch) {
        this.startPos1 = null;
        this.startPos2 = null;
        this.pointsDis = null;
        let touches = event.getTouches();
        if (touches.length == 1) {

        } else if (touches.length == 2) {
            // 双指
            this.startPos1 = this.node.convertToNodeSpaceAR(touches[0].getLocation());
            this.startPos2 = this.node.convertToNodeSpaceAR(touches[1].getLocation());
            this.pointsDis = this.startPos1.sub(this.startPos2).mag();
        }

        console.log("touches:", touches);
        console.log("getID:", event.getID());
        this.accMoveDistance = 0
    }

    baseTochMove(event: cc.Event.EventTouch) {
        let touches = event.getTouches();
        if (touches.length == 1) {
            // 一根手指是移动
            let delta = event.getDelta();
            this.accMoveDistance += delta.mag()
            this.mainNode.setPosition(this.mainNode.position.add(delta));
            this.restrictPic();
        }
        else if (touches.length == 2) {
            // 两根手指是缩放
            let touchPoint1 = this.node.convertToNodeSpaceAR(touches[0].getLocation());
            let touchPoint2 = this.node.convertToNodeSpaceAR(touches[1].getLocation());
            let newPointsDis = touchPoint1.sub(touchPoint2).mag();

            if (!this.pointsDis)        // 该行代码针对安卓手机
                this.pointsDis = 0;

            if (newPointsDis > this.pointsDis) {
                // 表明两根手指在往外划
                this.pointsDis = newPointsDis;
                this.mainNode.scale += 0.05;
            }
            else if (newPointsDis < this.pointsDis) {
                // 表明两根手指在往内划
                if (this.mainNode.scale <= 1) {
                    this.mainNode.scale = 1;
                    return;
                }

                this.pointsDis = newPointsDis;
                this.mainNode.scale -= 0.05;
            }

            this.restrictPic();
        }
    }

    baseTouchEnd(event: cc.Event.EventTouch) {

    }

    restrictPic() {
        // 限制移动，放置出现黑边
        let picWidth = this.mainNode.getBoundingBox().width;
        let picHeight = this.mainNode.getBoundingBox().height;
        if (this.mainNode.x > 0 && this.mainNode.x - 0 > picWidth / 2 - this.maskNode.width / 2)
            this.mainNode.x = picWidth / 2 - this.maskNode.width / 2;
        if (this.mainNode.x < 0 && this.mainNode.x - 0 < this.maskNode.width / 2 - picWidth / 2)
            this.mainNode.x = this.maskNode.width / 2 - picWidth / 2;
        if (this.mainNode.y > 0 && this.mainNode.y - 0 > picHeight / 2 - this.maskNode.height / 2)
            this.mainNode.y = picHeight / 2 - this.maskNode.height / 2;
        if (this.mainNode.y < 0 && this.mainNode.y - 0 < this.maskNode.height / 2 - picHeight / 2)
            this.mainNode.y = this.maskNode.height / 2 - picHeight / 2;
    }

    protected update(dt: number): void {
        this.state.update(dt)
    }
}
