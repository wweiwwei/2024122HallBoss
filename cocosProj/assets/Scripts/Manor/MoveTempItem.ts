import ManorManager from "../../Scripts/DataManager/ManorManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import ToastHelper from "../../Scripts/Helper/ToastHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MoveTempItem extends BaseComp {

    @property(cc.Node)
    edgeContainerNode: cc.Node = null

    @property(cc.Node)
    container: cc.Node = null

    @property(cc.Node)
    removeBtn: cc.Node = null

    private buildingNode: cc.Node = null
    private id: number
    private removeFunc: (comp: MoveTempItem) => void

    // 移动建筑初始化，需要传入建筑id和需要被移动的建筑节点
    init(id: number, removeFunc: (comp: MoveTempItem) => void) {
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

    @CLICKLOCK(0.5)
    onRemove() {
        this.removeFunc(this)
    }

    /** 归还节点 */
    beforeDestory() {
        if (this.buildingNode) Zoom.mapArea.setNode(this.id, this.buildingNode)
    }

    /** 确认移动 */
    onConfirm(): boolean {
        const pos = this.node.getPosition()
        const centerPos = ManorManager.s_instance.gamePosToBlockPos(pos)
        const leftBottomPos = ManorManager.s_instance.centerToLeftBottom(this.id, centerPos)
        const state = ManorManager.s_instance.checkBuildable(this.id, leftBottomPos.x, leftBottomPos.y)
        if (state === "ok") {
            ManorManager.s_instance.buildLand(this.id, leftBottomPos.x, leftBottomPos.y)
            // 矫正位置
            const map = ManorManager.s_instance.get("map")
            const centerPos = ManorManager.s_instance.leftBottomToCenter(this.id, map[this.id])
            const pos = ManorManager.s_instance.blockPosToGamePos(centerPos)
            this.node.setPosition(pos.x, pos.y)
            return true
        } else if (state === "hasOtherBuilding") {
            ToastHelper.showTip(MultilingualAllCode.Manor.hasOtherBuilding)
        } else if (state === "overEdge") {
            ToastHelper.showTip(MultilingualAllCode.Manor.overBuildableArea)
        }
        return false
    }
}
