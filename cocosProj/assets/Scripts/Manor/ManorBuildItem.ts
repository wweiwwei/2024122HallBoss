import ManorManager from "../../Scripts/DataManager/ManorManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { PlantUnlockTbl } from "../../Scripts/tblDataManager/PlantUnlockTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Loader from "../../Scripts/Utils/Loader";
import NodeHelper from "../../Scripts/Utils/NodeHelper";
import EventName from "../Config/EventName";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import WindowName from "../Window/WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorBuildItem extends cc.Component {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null

    @property(cc.Label)
    nameLabel: cc.Label = null

    @property(cc.Node)
    lockNode: cc.Node = null

    @property(cc.Node)
    buildBtn: cc.Node = null

    @property(cc.Node)
    hasBuildNode: cc.Node = null

    @property(cc.Label)
    countLabel: cc.Label = null

    private id: number

    init(id: number) {
        this.id = id
        const tbl = GTable.getPlantUnlockTblById(id)
        Loader.loadManorBuildingIcon(tbl.icon).then(img => {
            this.iconSp.spriteFrame = img
        })
        this.nameLabel.string = tbl.name
        const state = ManorManager.s_instance.getBuildingSatate(this.id)
        this.buildBtn.active = state !== "hasBuild"
        this.hasBuildNode.active = state === "hasBuild"
        this.lockNode.active = state === "notUnlock"
        if (state === "notUnlock") NodeHelper.setNodeGray(this.buildBtn)
        else NodeHelper.setNodeNormal(this.buildBtn)
        if (tbl.Type === 1 || tbl.Type === 2) {
            this.countLabel.node.active = true
            const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
            const typeTbls = tbls.filter(t => t.Type === tbl.Type)
            const map = ManorManager.s_instance.get("map")
            const hasBuild = Object.keys(map).map(k => Number(k))
            this.countLabel.string = `${typeTbls.filter(t => hasBuild.includes(t.id)).length}/${typeTbls.length}`
        } else if (tbl.Type === 4) {
            this.countLabel.node.active = true
            const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
            const typeTbls = tbls.filter(t => t.decorationCode === tbl.decorationCode)
            const map = ManorManager.s_instance.get("map")
            const hasBuild = Object.keys(map).map(k => Number(k))
            this.countLabel.string = `${typeTbls.filter(t => hasBuild.includes(t.id)).length}/${typeTbls.length}`
        } else {
            this.countLabel.node.active = false
        }
    }

    @CLICKLOCK(0.5)
    onBuildClick() {
        const state = ManorManager.s_instance.getBuildingSatate(this.id)
        if (state === "hasBuild") return // 不应该有这种情况
        if (state == "canBuild") {
            this.build()
        } else {
            // 该方法已封装了其他情况的提示
            ManorManager.s_instance.buyLand(this.id).then(res => {
                this.build()
            })
        }
    }

    build() {
        WindowHelper.s_instance.closeWnd(WindowName.ManorBuildWindow, () => {
            Zoom.switchState("build", this.id)
        })
    }

    onDetail() {
        WindowHelper.s_instance.openWnd("ManorBuildDetailWindow", null, [this.id])
    }

}
