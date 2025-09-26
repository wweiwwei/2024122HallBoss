import EventName from "../../../Config/EventName"
import FacilityManager, { FacilityAdornmentUnlockType } from "../../../DataManager/FacilityManager"
import ManorManager from "../../../DataManager/ManorManager"
import { Dispatcher } from "../../../Framework/Events/Dispatcher"
import RoadSearchTool from "../../../Utils/RoadSearchTool"
import BlockLayerControl from "./BlockLayerControl"
import DecorateMap from "./DecorateMap"
import FacilityBuildTempItem from "./FacilityBuildTempItem"
import FacilityDecoratePrefab from "./FacilityDecoratePrefab"
import FacilityMoveTempItem from "./FacilityMoveTempItem"

interface BaseZoomState {
    ctx: Decorate
    onTouchStart(event: cc.Event.EventTouch): void
    onTouchMove(event: cc.Event.EventTouch): void
    onTouchEnd(event: cc.Event.EventTouch): void
    update(dt: number): void
    endState(): void
}

/** 基本状态 */
class NormalState implements BaseZoomState {

    constructor(public ctx: Decorate) { }

    private chosenId: number = -1;
    private singleTouchStartPos: cc.Vec2 = null

    private switchToEdit = () => { this.ctx.switchState("edit", this.chosenId) }

    onTouchStart(event: cc.Event.EventTouch) {
        let touches = event.getTouches();
        if (touches.length == 1) {
            this.singleTouchStartPos = touches[0].getLocation()
            const pos = this.ctx.mapArea.node.convertToNodeSpaceAR(touches[0].getLocation());
            const blockPos = this.ctx.gamePosToBlockPos(pos)
            const id = this.ctx.findUidInBlockPos(blockPos);
            console.log("click", id)
            if (id > 0) {
                this.chosenId = id;
                // 长按建筑节点进入编辑模式
                // this.ctx.scheduleOnce(this.switchToEdit, 0.5);
            } else {
                this.chosenId = -1;
            }
        }
        this.ctx.baseTouchStart(event)
    }

    onTouchMove(event: cc.Event.EventTouch) {
        // 一旦开始移动取消进入编辑模式
        this.ctx.unschedule(this.switchToEdit)
        this.ctx.baseTochMove(event)
    }

    onTouchEnd(event: cc.Event.EventTouch) {
        // 直接离开屏幕也取消进入编辑模式
        this.ctx.unschedule(this.switchToEdit)
        this.ctx.baseTouchEnd(event)
        let touches = event.getTouches();
        if (this.chosenId > 0 && touches.length == 1) {
            const curPos: cc.Vec2 = touches[0].getLocation();
            if (curPos.sub(this.singleTouchStartPos).mag() < 65) {
                this.onClick(this.chosenId)
            }
        }
    }

    onClick(uniqueId: number) {
        // const data = ManorManager.s_instance.getBouquetByUniqueId(uniqueId)
        // WindowHelper.s_instance.openWnd("ManorBouquetDetailWindow", null, [data])
        this.ctx.FacilityDecorate.onFlowerClick(uniqueId)
    }

    endState() { }
    update(dt: number): void { }

}

/** 建造状态 */
class BuildState implements BaseZoomState {

    constructor(public ctx: Decorate, id: number) {
        if (this.ctx.showBlock) this.ctx.blockControl.showBlock(); // 开启网格
        this.id = id;
        const node = cc.instantiate(this.ctx.tempBuildPrefab)
        this.tempNode = node
        this.tempNode.parent = this.ctx.mapArea.node
        // const pos = this.searchBuildable(id, { x: -this.ctx.mainNode.x, y: -this.ctx.mainNode.y })
        // node.x = pos.x
        // node.y = pos.y
        // let picWidth = this.ctx.mainNode.getBoundingBox().width;
        // let toX = -pos.x
        // if (toX > 0 && toX - 0 > picWidth / 2 - this.ctx.maskNode.width / 2)
        //     toX = picWidth / 2 - this.ctx.maskNode.width / 2;
        // if (toX < 0 && this.ctx.mainNode.x - 0 < this.ctx.mainNode.width / 2 - picWidth / 2)
        //     toX = this.ctx.maskNode.width / 2 - picWidth / 2;
        // cc.tween(this.ctx.node).to(0.1, { x: toX }).start()
        this.tempNode.getComponent(FacilityBuildTempItem).initWithDecorate(id, this.ctx)
        if (this.ctx.showBlock) this.ctx.syncColor(this.tempNode.getPosition(), id)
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
        const point: cc.Vec2 = this.tempNode.convertToNodeSpaceAR(p.getLocation());
        // const rec = ManorManager.s_instance.getBuildingRect(this.id)
        // 选中了节点，可以拖拽
        this.isDrug = this.tempNode.getComponent(FacilityBuildTempItem).inBuildingRect(point)
        if (!this.isDrug) {
            this.ctx.baseTouchStart(event)
        }
    }

    onTouchMove(event: cc.Event.EventTouch): void {
        if (this.isDrug) {
            let delta = event.getDelta();
            const newPos = this.tempNode.position.add(delta)
            if (this.ctx.showBlock) this.ctx.syncColor(newPos, this.id)
            this.tempNode.setPosition(newPos);
            this.lastTouchPoint = event.getTouches()[0].getLocation()
            this.ctx.restrictPic();
        } else {
            this.ctx.baseTochMove(event)
        }
    }

    onTouchEnd(event: cc.Event.EventTouch): void {
        if (!this.isDrug) {
            this.ctx.baseTouchEnd(event)
        } else {
            this.tempNode.getComponent(FacilityBuildTempItem).syncPosDecorate()
        }
        this.lastTouchPoint = null
    }

    endState() {
        if (this.ctx.showBlock) this.ctx.blockControl.hideBlock();
    }

    update(dt: number): void {
        // 检查边缘移动
        // if (this.lastTouchPoint) {
        //     const { x, y } = this.ctx.mainNode.getPosition()
        //     if (Math.abs(this.lastTouchPoint.x) < 30) {
        //         this.ctx.mainNode.x += 10
        //     } else if (Math.abs(this.lastTouchPoint.x - cc.winSize.width) < 30) {
        //         this.ctx.mainNode.x -= 10
        //     }
        //     if (Math.abs(this.lastTouchPoint.y) < 30) {
        //         this.ctx.mainNode.y += 10
        //     } else if (Math.abs(this.lastTouchPoint.y - cc.winSize.height) < 30) {
        //         this.ctx.mainNode.y -= 10
        //     }
        //     this.ctx.restrictPic();
        //     this.tempNode.x += x - this.ctx.mainNode.x
        //     this.tempNode.y += y - this.ctx.mainNode.y
        // }
    }

}

/** 编辑状态 */
class EditState implements BaseZoomState {
    constructor(public ctx: Decorate, id: number) {
        if (this.ctx.showBlock) this.ctx.blockControl.showBlock();
        // 初始化一个节点
        this.chooseBuilding(id)
    }

    private tempNode: cc.Node = null
    private id: number = null
    private lastTouchPoint: cc.Vec2 = null

    private chooseBuilding(id: number) {
        if (this.tempNode) {
            this.tempNode.getComponent(FacilityMoveTempItem).beforeDestory()
            this.tempNode.destroy()
        }
        this.id = id;
        this.tempNode = cc.instantiate(this.ctx.tempMovePrefab)
        this.tempNode.parent = this.ctx.mapArea.node
        this.tempNode.getComponent(FacilityMoveTempItem).initWithDecorate(id, this.ctx, (comp) => {
            this.ctx.removeLand(id)
            comp.node.destroy()
            this.tempNode = null
            // this.ctx.blockControl.clearColor()
            this.ctx.blockControl.hideBlock()
        })
        if (this.ctx.showBlock) this.ctx.syncColor(this.tempNode.getPosition(), this.id)
    }

    onTouchStart(event: cc.Event.EventTouch): void {
        let touches = event.getTouches();
        if (touches.length == 1) {
            // 先看是否已有节点
            if (this.tempNode) {
                const p = event.getTouches()[0];
                const point = this.tempNode.convertToNodeSpaceAR(p.getLocation());
                // 选中已有节点
                if (this.tempNode.getComponent(FacilityMoveTempItem).inBuildingRect(point)) return;
            }
            // 否则看是否选中建筑
            const pos = this.ctx.mapArea.node.convertToNodeSpaceAR(touches[0].getLocation());
            const blockPos = this.ctx.gamePosToBlockPos(pos)
            const id = this.ctx.findUidInBlockPos(blockPos);
            if (id > 0) {
                // 选中建筑，初始化
                this.chooseBuilding(id)
            } else {
                // 没选中建筑，直接退出编辑模式
                this.ctx.switchState("base")
            }

        }
    }

    onTouchMove(event: cc.Event.EventTouch): void {
        let touches = event.getTouches();
        if (touches.length == 1) {
            let delta = event.getDelta();
            const newPos = this.tempNode.position.add(delta)
            if (this.ctx.showBlock) this.ctx.syncColor(newPos, this.id)
            this.tempNode.setPosition(newPos);
            const p = touches[0].getLocation()
            this.lastTouchPoint = p
        }
    }

    onTouchEnd(event: cc.Event.EventTouch): void {
        this.lastTouchPoint = null
        this.tempNode.getComponent(FacilityMoveTempItem).onConfirm()
    }

    endState() {
        if (this.tempNode) {
            this.tempNode.getComponent(FacilityMoveTempItem).beforeDestory()
            this.tempNode.destroy()
        }
        if (this.ctx.showBlock) this.ctx.blockControl.hideBlock();
    }

    update(dt: number): void {
        // 检查边缘移动
        // if (this.lastTouchPoint) {
        //     const { x, y } = this.ctx.mainNode.getPosition()
        //     if (Math.abs(this.lastTouchPoint.x) < 30) {
        //         this.ctx.mainNode.x += 10
        //     } else if (Math.abs(this.lastTouchPoint.x - cc.winSize.width) < 30) {
        //         this.ctx.mainNode.x -= 10
        //     }
        //     if (Math.abs(this.lastTouchPoint.y) < 30) {
        //         this.ctx.mainNode.y += 10
        //     } else if (Math.abs(this.lastTouchPoint.y - cc.winSize.height) < 30) {
        //         this.ctx.mainNode.y -= 10
        //     }
        //     this.ctx.restrictPic();
        //     this.tempNode.x += x - this.ctx.mainNode.x
        //     this.tempNode.y += y - this.ctx.mainNode.y
        // }
    }
}

/**
 * 当前场景只管理场景的缩放
 * 开发者:Dandlly
 */
const { ccclass, property } = cc._decorator;
/**暴露全局提示 */
// declare global {
//     /**http通信模块 */
//     const Decorate: Decorate;
// }
@ccclass
export default class Decorate extends cc.Component {
    @property(BlockLayerControl) blockControl: BlockLayerControl = null;
    @property(DecorateMap) mapArea: DecorateMap = null;
    @property(cc.Prefab) tempBuildPrefab: cc.Prefab = null;
    @property(cc.Prefab) tempMovePrefab: cc.Prefab = null;
    @property(FacilityDecoratePrefab) FacilityDecorate: FacilityDecoratePrefab = null;

    showBlock: boolean = true

    private startPos1: cc.Vec2 = null;
    private startPos2: cc.Vec2 = null;
    private pointsDis: number = null;
    private facilityid: number = -1;
    onLoad() {
        // window["Decorate"] = this;
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        var manager = cc.director.getCollisionManager();
        manager.enabledDebugDraw = true;
    }

    init(fid: number) {
        // 初始化
        this.facilityid = fid;
        this.mapArea.init(this.facilityid, this);
        this.blockControl.hideBlock()
        this.blockControl.init();
        // cc.game.on(cc.game.EVENT_HIDE, () => {
        //     GameDataManager.s_instance.saveToServerNoDelay();
        // })

        // cc.game.on(cc.game.EVENT_SHOW, () => {
        //     console.log("EVENT_SHOW");

        //     GameDataManager.s_instance.refreshTime();
        //     GameDataManager.s_instance.saveToServerNoDelay();
        // })
        // this.schedule(() => {
        //     GameDataManager.s_instance.saveToServerNoDelay();
        // }, GameDef.SystemInclude.SaveToServerTime);
    }

    // 当前的场景状态机
    private state: BaseZoomState = new NormalState(this);
    private stateIndex = "base"
    /** base基本状态，addPlant拖动幼苗，build建造模式，edit编辑模式 */
    switchState(index: "base" | "build" | "edit", id?: number) {
        if (this.stateIndex === index) return;
        this.stateIndex = index;
        this.state.endState();
        switch (index) {
            case "base": this.state = new NormalState(this); return;
            // case "addPlant": this.state = new AddPlantState(this); return;
            case "build": this.state = new BuildState(this, id); return;
            case "edit": this.state = new EditState(this, id); return;
        }
    }

    onTouchStart(event: cc.Event.EventTouch) {
        this.state.onTouchStart(event);
    }
    onTouchMove(event: cc.Event.EventTouch) {
        this.state.onTouchMove(event);
    }
    onTouchEnd(event: cc.Event.EventTouch) {
        this.state.onTouchEnd(event);
    }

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
    }

    baseTochMove(event: cc.Event.EventTouch) {
        let touches = event.getTouches();
        if (touches.length == 1) {
            // 一根手指是移动
            let delta = event.getDelta();
            // this.mainNode.setPosition(this.mainNode.position.add(delta));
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
                // this.mainNode.scale += 0.05;
            }
            else if (newPointsDis < this.pointsDis) {
                // 表明两根手指在往内划
                // if (this.mainNode.scale <= 1) {
                //     this.mainNode.scale = 1;
                //     return;
                // }

                this.pointsDis = newPointsDis;
                // this.mainNode.scale -= 0.05;
            }

            this.restrictPic();
        }
    }

    baseTouchEnd(event: cc.Event.EventTouch) {

    }

    restrictPic() {
        // 限制移动，放置出现黑边
        // let picWidth = this.mainNode.getBoundingBox().width;
        // let picHeight = this.mainNode.getBoundingBox().height;
        // if (this.mainNode.x > 0 && this.mainNode.x - 0 > picWidth / 2 - this.maskNode.width / 2)
        //     this.mainNode.x = picWidth / 2 - this.maskNode.width / 2;
        // if (this.mainNode.x < 0 && this.mainNode.x - 0 < this.maskNode.width / 2 - picWidth / 2)
        //     this.mainNode.x = this.maskNode.width / 2 - picWidth / 2;
        // if (this.mainNode.y > 0 && this.mainNode.y - 0 > picHeight / 2 - this.maskNode.height / 2)
        //     this.mainNode.y = picHeight / 2 - this.maskNode.height / 2;
        // if (this.mainNode.y < 0 && this.mainNode.y - 0 < this.maskNode.height / 2 - picHeight / 2)
        //     this.mainNode.y = this.maskNode.height / 2 - picHeight / 2;
    }

    protected update(dt: number): void {
        this.state.update(dt)
    }

    /**
     * 
     * @param leftBottomPos 
     * @returns [x,y] 左下角坐标转换成网格坐标，不一定是合法的网格
     */
    gamePosToBlockPos(leftBottomPos: cc.Vec2): [number, number] {
        return [Math.floor(leftBottomPos.x / 50 + 0.5), Math.floor(leftBottomPos.y / 50 + 0.5)]
    }
    centerToLeftBottomPos(centerPos: cc.Vec2, area: [number, number]): cc.Vec2 {
        return cc.v2(centerPos.x - area[0] * 50 * 0.5, centerPos.y - area[1] * 50 * 0.5)
    }
    blockPosToCenterPos(block: [number, number], area: [number, number]) {
        return cc.v2((block[0] + area[0] / 2) * 50, (block[1] + area[1] / 2) * 50)
    }
    removeLand(uid: number) {
        let succ = FacilityManager.s_instance.removeAdormentInFacility(this.facilityid, uid)
        if (succ) {
            this.mapArea.removeNode(uid)
            Dispatcher.dispatchEvent(EventName.refacilityAdorments)
        }
    }
    buildLand(uid: number, blockPos: [number, number], nd?: cc.Node) {
        let succ = FacilityManager.s_instance.addAdormentInFacility(this.facilityid, uid, [blockPos[0], blockPos[1]])
        if (succ) {
            this.mapArea.setNode(uid, blockPos, nd)
            Dispatcher.dispatchEvent(EventName.refacilityAdorments)
        }
    }
    changeLand(uid: number, blockPos: [number, number], nd: cc.Node) {
        let succ = FacilityManager.s_instance.changeAdormentInFacility(this.facilityid, uid, [blockPos[0], blockPos[1]])
        if (succ) {
            this.mapArea.changeNodePos(uid, blockPos, nd)
        }
    }
    /**块坐标查找装饰id */
    findUidInBlockPos(blockPos: [number, number]) {
        let uid = -1;
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        for (let e of Object.keys(ador.adornments)) {
            let _blockPos = ador.adornments[Number(e)]
            let data = ManorManager.s_instance.getBouquetByUniqueId(Number(e))
            const tbl = GTable.getManorMakeFormulaTblById(data.id)
            if (blockPos[0] >= _blockPos[0] && blockPos[1] >= _blockPos[1] && blockPos[0] < _blockPos[0] + tbl.area[0] && blockPos[1] < _blockPos[1] + tbl.area[1]) {
                uid = Number(e)
                break;
            }
        }
        return uid
    }
    checkBuildable(uid: number, blockPos: [number, number], area: [number, number]): 'ok' | 'outArea' | 'conflict' | 'placeTypeErr' | 'full' | 'locked' {
        let areaCode = this.checkInArea(blockPos, area)
        if (areaCode === -1) {
            return 'outArea'
        }
        if (this.checkIsLock(blockPos, area)) {
            return 'locked'
        }
        if (this.checkConflict(uid, blockPos, area)) {
            return 'conflict'
        }
        let countList = this.getFloorDecorateCount()
        if (areaCode === 2) {
            let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
            if (countList[areaCode].filter(id => id !== uid).length >= ador.getTopUnlockCount()) {
                return 'full'
            }
        } else if (areaCode === 1) {
            let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
            if (countList[areaCode].filter(id => id !== uid).length >= ador.getBottomUnlockCount()) {
                return 'full'
            }
        }
        // let placeTypes = this.checkPlaceType(uid, blockPos, area)
        // if (placeTypes.indexOf('bottom') === -1) {
        //     return 'placeTypeErr'
        // }
        return 'ok'
    }
    /**
     * 一层为 900*400格子 50px大小格子。但是这里并没有分层，所有中间有些是不能放置的，18*17，第9行实际不能放东西也不显示
     * @param blockPos 
     * @param area 
     */
    private checkInArea(blockPos: [number, number], area: [number, number]): -1 | 1 | 2 {
        if (this.checkInfloor(1, blockPos, area)) {
            console.log('装饰在第一层')
            return 1;
        }
        if (this.checkInfloor(2, blockPos, area)) {
            console.log('装饰在第二层')
            return 2;
        }
        return -1
    }
    /**
     * 
     * @param blockPos 
     * @param area 
     * @returns 是否放到了未解锁区域
     */
    private checkIsLock(blockPos: [number, number], area: [number, number]): boolean {
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)

        // if (!ador.isUnlock(FacilityAdornmentUnlockType.topLeft) && this.intersectCheck({ x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] },
        //     { x: 0, y: 9, width: 9, height: 8 })) {
        //     return true
        // }
        if (!ador.isUnlock(FacilityAdornmentUnlockType.topright) && this.intersectCheck({ x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] },
            { x: 9, y: 9, width: 9, height: 8 })) {
            return true
        }
        if (!ador.isUnlock(FacilityAdornmentUnlockType.bottomLeft) && this.intersectCheck({ x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] },
            { x: 0, y: 0, width: 6, height: 8 })) {
            return true
        }
        if (!ador.isUnlock(FacilityAdornmentUnlockType.bottomcenter) && this.intersectCheck({ x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] },
            { x: 6, y: 0, width: 6, height: 8 })) {
            return true
        }
        if (!ador.isUnlock(FacilityAdornmentUnlockType.bottomright) && this.intersectCheck({ x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] },
            { x: 12, y: 0, width: 6, height: 8 })) {
            return true
        }
        return false
    }

    private checkInfloor(floor: 1 | 2, blockPos: [number, number], area: [number, number]): boolean {
        if (floor === 1) {//console.log('装饰在第一层')
            return (blockPos[0] >= 0 && blockPos[1] >= 0 && blockPos[0] + area[0] <= 18 && blockPos[1] + area[1] <= 8)
        } else if (floor === 2) {//console.log('装饰在第二层')
            return (blockPos[0] >= 0 && blockPos[1] >= 9 && blockPos[0] + area[0] <= 18 && blockPos[1] + area[1] <= 17)
        } else {
            let exhaust: never = floor
        }
    }
    /**
     * 检查是否和其他建筑冲突,uid为-1避免id检查
     */
    checkConflict(uid: number, blockPos: [number, number], area: [number, number]): boolean {
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        let keys = Object.keys(ador.adornments)
        for (let e of keys) {
            let adormentUid = Number(e)
            if (adormentUid !== uid) {//移动的时候避免检查到自己
                let _blockPos = ador.adornments[adormentUid]
                let _data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
                let _tbl = GTable.getManorMakeFormulaTblById(_data.id)//该装饰占用格子数
                let rectA = { x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] }
                let rectB = { x: _blockPos[0], y: _blockPos[1], width: _tbl.area[0], height: _tbl.area[1] }
                let b = this.intersectCheck(rectA, rectB)
                if (b) {
                    return true
                }
            }
        }
        return false
    }

    /**
     * 获取各楼层当前装饰数
     */
    getFloorDecorateCount() {//
        let countList: { [id: number]: number[] } = {}
        countList[1] = [];
        countList[2] = [];
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        let keys = Object.keys(ador.adornments)
        for (let e of keys) {
            let adormentUid = Number(e)
            let _blockPos = ador.adornments[adormentUid]
            let _data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
            let _tbl = GTable.getManorMakeFormulaTblById(_data.id)//该装饰占用格子数
            if (this.checkInfloor(1, _blockPos, _tbl.area as [number, number])) {
                countList[1].push(adormentUid)
            } else if (this.checkInfloor(2, _blockPos, _tbl.area as [number, number])) {
                countList[2].push(adormentUid)
            }
        }
        return countList
    }

    /**
     * 检查是否和其他建筑冲突
     */
    private checkConflictEx(blockPos: [number, number], area: [number, number]): boolean {
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        let keys = Object.keys(ador.adornments)
        for (let e of keys) {
            let adormentUid = Number(e)
            let _blockPos = ador.adornments[adormentUid]
            let _data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
            let _tbl = GTable.getManorMakeFormulaTblById(_data.id)//该装饰占用格子数
            let rectA = { x: blockPos[0], y: blockPos[1], width: area[0], height: area[1] }
            let rectB = { x: _blockPos[0], y: _blockPos[1], width: _tbl.area[0], height: _tbl.area[1] }
            let b = this.intersectCheck(rectA, rectB)
            if (b) {
                return true
            }
        }
        return false
    }
    intersectCheck(rectA: { x: number, y: number, height: number, width: number }, rectB: { x: number, y: number, height: number, width: number }) {
        return !(rectB.y + rectB.height <= rectA.y || rectB.x >= rectA.x + rectA.width ||
            rectB.y >= rectA.y + rectA.height || rectB.x + rectB.width <= rectA.x)
    }
    //放置类型要正确，例如花束要贴地,需前面判断区域正确
    private checkPlaceType(uid: number, blockPos: [number, number], area: [number, number]) {
        type PlaceType = 'bottom' | 'ceiling' | 'leftwall' | 'rightwall'
        let PlaceType: PlaceType[] = []
        if (blockPos[1] === 0 || blockPos[1] === 9) {//贴地判断
            PlaceType.push('bottom')
        }
        if (blockPos[1] === 7 || blockPos[1] === 16) {
            PlaceType.push('ceiling')
        }
        if (blockPos[0] === 0) {
            PlaceType.push('leftwall')
        }
        if (blockPos[0] === 17) {
            PlaceType.push('rightwall')
        }
        return PlaceType
    }
    syncColor(tempNodePos: { x: number, y: number }, adormentUid: number) {
        if (this.showBlock) {
            let data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
            let tbl = GTable.getManorMakeFormulaTblById(data.id)//该装饰占用格子数

            const pos = cc.v2(tempNodePos.x, tempNodePos.y)
            let lbpos = this.centerToLeftBottomPos(pos, tbl.area as [number, number]);
            let blockpos = this.gamePosToBlockPos(lbpos);
            this.blockControl.syncColorEx(blockpos, tbl.area as [number, number], adormentUid, this.checkBlockConflict.bind(this))
        }
    }
    //这个点的区域是否和其他地方冲突
    private checkBlockConflict(adormentUid: number, blockpos: [number, number]): boolean {
        if (this.checkIsLock(blockpos, [1, 1])) {
            return true
        }
        if (this.checkConflict(adormentUid, blockpos, [1, 1])) {
            return true
        }
        return false
    }
}