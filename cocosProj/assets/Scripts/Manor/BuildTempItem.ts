import ManorManager from "../../Scripts/DataManager/ManorManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ManorDecoration from "./ManorDecoration";
import PlantPrefab from "./PlantPrefab";

const { ccclass, property } = cc._decorator;

@ccclass
export default class BuildTempItem extends cc.Component {

    @property(cc.Node)
    edgeContainerNode: cc.Node = null

    @property(cc.Node)
    container: cc.Node = null

    @property(cc.Node)
    confirmNode: cc.Node = null

    private buildingNode: cc.Node = null
    private id: number

    // 建造建筑初始化，需要传入建筑id，会创建一个建筑节点
    init(id: number) {
        this.id = id
        const tbl = GTable.getPlantUnlockTblById(id)
        this.edgeContainerNode.scale = Math.max(tbl.area[0], tbl.area[1]) / 4
        this.confirmNode.y = -155 * Math.max(tbl.area[0], tbl.area[1]) / 4
        GAssets.load(GameDef.ManorBuildingPrefabDir + tbl.prefab, cc.Prefab, (err, prefab) => {
            const node = cc.instantiate(prefab)
            this.buildingNode = node
            node.getComponent(PlantPrefab)?.init(id)
            node.getComponent(ManorDecoration)?.init(id)
            this.container.addChild(node)
            node.setPosition(cc.v2(0, 0))
        })
        this.node.zIndex = 5000
    }

    @CLICKLOCK(0.5)
    onCancel() {
        Zoom.switchState("base")
        WindowHelper.s_instance.openWnd("ManorBuildWindow")
        this.node.destroy()
    }

    @CLICKLOCK(0.5)
    onOk() {
        const pos = this.node.getPosition()
        const centerPos = ManorManager.s_instance.gamePosToBlockPos(pos)
        const leftBottomPos = ManorManager.s_instance.centerToLeftBottom(this.id, centerPos)
        const state = ManorManager.s_instance.checkBuildable(this.id, leftBottomPos.x, leftBottomPos.y)
        if (state === "ok") {
            ManorManager.s_instance.buildLand(this.id, leftBottomPos.x, leftBottomPos.y)
            Zoom.mapArea.setNode(this.id, this.buildingNode, true)
            Zoom.switchState("base")
            // WindowHelper.s_instance.openWnd("ManorBuildWindow")
            Dispatcher.dispatchEvent(EventName.manorBuildLand, [this.id])
            this.node.destroy()
        } else if (state === "hasOtherBuilding") {
            ToastHelper.showTip(MultilingualAllCode.Manor.hasOtherBuilding)
        } else if (state === "overEdge") {
            ToastHelper.showTip(MultilingualAllCode.Manor.overBuildableArea)
        }
    }

    // 网格吸附
    syncPos() {
        const pos = this.node.getPosition()
        const centerPos = ManorManager.s_instance.gamePosToBlockPos(pos)
        const leftBottomPos = ManorManager.s_instance.centerToLeftBottom(this.id, centerPos)
        const state = ManorManager.s_instance.checkBuildable(this.id, leftBottomPos.x, leftBottomPos.y)
        if (state === "ok") {
            const centerPos = ManorManager.s_instance.leftBottomToCenter(this.id, leftBottomPos)
            const pos = ManorManager.s_instance.blockPosToGamePos(centerPos)
            this.node.setPosition(pos.x, pos.y)
        }
    }

}
