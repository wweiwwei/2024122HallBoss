import { ManorStateEnum } from "../../../Scripts/aaa/GEnum";
import ManorManager, { PetsData } from "../../../Scripts/DataManager/ManorManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import ManorSkillItem from "../ManorSkillItem";
import Plante_Spine from "../Plante_Spine";


const { ccclass, property } = cc._decorator;

@ccclass
export default class PetCongratsWindow extends BaseWindow {

    @property(cc.Node) spineContainer: cc.Node = null
    @property(cc.Prefab) spinePrefab: cc.Prefab = null
    @property(cc.Node) skillContainer: cc.Node = null
    @property(cc.Prefab) skillPrefab: cc.Prefab = null
    @property(cc.Label) hpLabel: cc.Label = null
    @property(cc.Label) atkLabel: cc.Label = null
    @property(cc.RichText) buffLabel: cc.RichText = null

    onShown(args?: [PetsData]) {
        const [data] = args
        const sNode = cc.instantiate(this.skillPrefab)
        sNode.getComponent(ManorSkillItem).init("pet", data.getSkills()[0])
        this.skillContainer.addChild(sNode)
        const spineNode = cc.instantiate(this.spinePrefab)
        this.spineContainer.addChild(spineNode)
        spineNode.getComponent(Plante_Spine).setSpineEx(data.id, ManorStateEnum.GROWN)
        this.hpLabel.string = data.getHp().toString()
        this.atkLabel.string = data.getAtk().toString()
        this.buffLabel.string = ManorManager.getManorSkillDetailText("pet", data.getSkills()[0])
    }

    onHide() {
        WindowHelper.s_instance.openWnd("PetUpgradeWindow")
    }

}
