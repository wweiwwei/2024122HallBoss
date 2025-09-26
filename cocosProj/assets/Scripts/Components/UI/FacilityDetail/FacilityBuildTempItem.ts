import ManorDecoration from "../../../Manor/ManorDecoration";
import PlantPrefab from "../../../Manor/PlantPrefab";
import ManorManager from "../../../DataManager/ManorManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import ToastHelper from "../../../Helper/ToastHelper";
import Loader from "../../../Utils/Loader";
import Decorate from "./Decorate";
import FacilityDecorationTemplate from "./FacilityDecorationTemplate";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FacilityBuildTempItem extends cc.Component {
    @property(cc.Node) edgeContainerNode: cc.Node = null
    @property(cc.Node) container: cc.Node = null
    @property(cc.Node) confirmNode: cc.Node = null
    @property(cc.Prefab) decorationTemplatePrefab: cc.Prefab = null

    private buildingNode: cc.Node = null
    private id: number

    // 建造建筑初始化，需要传入建筑id，会创建一个建筑节点
    init(id: number) {
        this.id = id
        const tbl = GTable.getPlantUnlockTblById(id)
        this.edgeContainerNode.scale = Math.max(tbl.area[0], tbl.area[1]) / 4
        this.confirmNode.y = -155 * Math.max(tbl.area[0], tbl.area[1]) / 4
        Loader.loadManorBuildingPrefab(tbl.prefab).then(prefab => {
            const node = cc.instantiate(prefab)
            this.buildingNode = node
            node.getComponent(PlantPrefab)?.init(id)
            node.getComponent(ManorDecoration)?.init(id)
            this.container.addChild(node)
            node.setPosition(cc.v2(0, 0))
        })
        this.node.zIndex = 5000
    }
    private myArea: [number, number] = null;
    private decorateCtx: Decorate = null;
    //装饰物的初始化
    initWithDecorate(adormentUid: number, ctx: Decorate) {
        this.id = adormentUid
        this.decorateCtx = ctx
        let data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
        let tbl = GTable.getManorMakeFormulaTblById(data.id)//该装饰占用格子数

        // const tbl = GTable.getPlantUnlockTblById(id)
        this.edgeContainerNode.scale = Math.max(tbl.area[0], tbl.area[1]) / 4
        this.confirmNode.y = -155 * Math.max(tbl.area[0], tbl.area[1]) / 4
        this.myArea = [tbl.area[0], tbl.area[1]]
        let nd = cc.instantiate(this.decorationTemplatePrefab)
        nd.getComponent(FacilityDecorationTemplate).init(this.id)
        nd.parent = this.container
        nd.setPosition(cc.v2(0, 0))
        this.buildingNode = nd
        this.node.zIndex = 5000
        this.node.setPosition(cc.v2(200, 700))
    }
    inBuildingRect(pos: cc.Vec2): boolean {//装饰锚点在正中心
        return Math.abs(pos.x) <= this.myArea[0] * 50 && Math.abs(pos.y) <= this.myArea[1] * 50
    }
    syncPosDecorate() {
        const pos = this.node.getPosition()
        let lbpos = this.decorateCtx.centerToLeftBottomPos(pos, this.myArea);
        let blockpos = this.decorateCtx.gamePosToBlockPos(lbpos);
        let centerPos = this.decorateCtx.blockPosToCenterPos(blockpos, this.myArea)
        this.node.setPosition(centerPos)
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

    @CLICKLOCK(0.5)
    onCancel() {
        this.decorateCtx.switchState("base")
        // WindowHelper.s_instance.openWnd("ManorBuildWindow")
        this.node.destroy()
    }

    @CLICKLOCK(0.5)
    onOk() {
        const pos = this.node.getPosition()
        let lbpos = this.decorateCtx.centerToLeftBottomPos(pos, this.myArea);
        let blockpos = this.decorateCtx.gamePosToBlockPos(lbpos);

        const state = this.decorateCtx.checkBuildable(this.id, blockpos, this.myArea)
        if (state === "ok") {
            this.decorateCtx.buildLand(this.id, blockpos, this.buildingNode)
            this.decorateCtx.switchState("base")
            // WindowHelper.s_instance.openWnd("ManorBuildWindow")
            this.node.destroy()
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
}
