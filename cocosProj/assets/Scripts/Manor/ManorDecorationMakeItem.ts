import EventName from "../../Scripts/Config/EventName";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { PlantUnlockTbl } from "../../Scripts/tblDataManager/PlantUnlockTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Loader from "../../Scripts/Utils/Loader";
import NodeHelper from "../../Scripts/Utils/NodeHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorDecorationMakeItem extends cc.Component {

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
        this.buildBtn.active = state === "canBuy"
        this.hasBuildNode.active = state === "canBuild" || state === "hasBuild"
        this.lockNode.active = state === "notUnlock"
        if (state === "notUnlock") NodeHelper.setNodeGray(this.buildBtn)
        else NodeHelper.setNodeNormal(this.buildBtn)
        const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
        const typeTbls = tbls.filter(t => t.decorationCode === tbl.decorationCode)
        const storage = ManorManager.s_instance.get("buildingStorage")
        this.countLabel.string = `${typeTbls.filter(t => storage.includes(t.id)).length}/${typeTbls.length}`
    }

    @CLICKLOCK(0.5)
    onMakeClick() {
        const state = ManorManager.s_instance.getBuildingSatate(this.id)
        if (state === "canBuy") {
            ManorManager.s_instance.buyLand(this.id).then(res => {
                Dispatcher.dispatchEvent(EventName.refManorMake)
            })
        }
    }

    onDetail() {
        WindowHelper.s_instance.openWnd("ManorBuildDetailWindow", null, [this.id])
    }

}
