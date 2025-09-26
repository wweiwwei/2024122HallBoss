import ManorManager from "../../../DataManager/ManorManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import Decorate from "./Decorate";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FacilityMoveTempItem extends BaseComp {

    @property(cc.Node)
    edgeContainerNode: cc.Node = null

    @property(cc.Node)
    container: cc.Node = null

    @property(cc.Node)
    removeBtn: cc.Node = null

    private buildingNode: cc.Node = null
    private id: number
    private removeFunc: (comp: FacilityMoveTempItem) => void

    // 移动建筑初始化，需要传入建筑id和需要被移动的建筑节点
    init(id: number, removeFunc: (comp: FacilityMoveTempItem) => void) {
        this.removeFunc = removeFunc
        this.id = id
        const node = Zoom.mapArea.getNode(id)
        this.node.setPosition(node.getPosition()) // 设置在原来建筑的位置
        const tbl = GTable.getPlantUnlockTblById(id)
        this.edgeContainerNode.scale = Math.max(tbl.area[0], tbl.area[1]) / 4
        this.removeBtn.y = 155 * Math.max(tbl.area[0], tbl.area[1]) / 4
        this.removeBtn.active = tbl.Type === 4 // 只有装饰物可回收
        this.buildingNode = node
        node.parent = this.container
        node.setPosition(cc.v2(0, 0))
        this.node.zIndex = 5000
    }
    private myArea: [number, number] = null;
    private decorateCtx: Decorate = null;
    initWithDecorate(id: number, ctx: Decorate, removeFunc: (comp: FacilityMoveTempItem) => void) {
        this.removeFunc = removeFunc
        this.id = id
        this.decorateCtx = ctx
        const node = this.decorateCtx.mapArea.getNode(id)
        this.node.setPosition(node.getPosition()) // 设置在原来建筑的位置
        let data = ManorManager.s_instance.getBouquetByUniqueId(this.id)
        const tbl = GTable.getManorMakeFormulaTblById(data.id)
        this.myArea = [tbl.area[0], tbl.area[1]]
        this.edgeContainerNode.scale = Math.max(tbl.area[0], tbl.area[1]) / 4
        this.removeBtn.y = 155 * Math.max(tbl.area[0], tbl.area[1]) / 4
        this.removeBtn.active = true
        this.buildingNode = node
        node.parent = this.container
        node.setPosition(cc.v2(0, 0))
        this.node.zIndex = 5000
    }

    @CLICKLOCK(0.5)
    onRemove() {
        this.removeFunc(this)
    }

    /** 归还节点 */
    beforeDestory() {
        if (this.buildingNode) {
            this.decorateCtx.mapArea.returnNode(this.id, this.buildingNode)
            this.buildingNode = null;
        }
    }

    /** 确认移动 */
    onConfirm() {
        const pos = this.node.getPosition()
        let lbpos = this.decorateCtx.centerToLeftBottomPos(pos, this.myArea);
        let blockpos = this.decorateCtx.gamePosToBlockPos(lbpos);
        const state = this.decorateCtx.checkBuildable(this.id, blockpos, this.myArea)
        if (state === "ok") {
            this.decorateCtx.changeLand(this.id, blockpos, this.buildingNode)
            //网格吸附一下
            let centerPos = this.decorateCtx.blockPosToCenterPos(blockpos, this.myArea)
            this.node.setPosition(centerPos)
        } else if (state === "outArea") {
            ToastHelper.showTip(MultilingualAllCode.Global.facilitidecoratetip.outArea)
        } else if (state === "conflict") {
            ToastHelper.showTip(MultilingualAllCode.Global.facilitidecoratetip.conflict)
        } else if (state === "placeTypeErr") {
            ToastHelper.showTip(MultilingualAllCode.Global.facilitidecoratetip.placeTypeErr)
        } else if (state === "locked") {
            ToastHelper.showTip(MultilingualAllCode.Global.facilitidecoratetip.locked)
        } else if (state === "full") {
            ToastHelper.showTip(MultilingualAllCode.Global.facilitidecoratetip.full)
        }
    }
    inBuildingRect(pos: cc.Vec2): boolean {//装饰锚点在正中心
        return Math.abs(pos.x) <= this.myArea[0] * 25 && Math.abs(pos.y) <= this.myArea[1] * 25
    }
}
