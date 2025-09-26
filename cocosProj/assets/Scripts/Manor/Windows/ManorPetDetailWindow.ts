import { ManorStateEnum } from "../../../Scripts/aaa/GEnum";
import ManorManager, { PetsData } from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import WindowName from "../../Window/WindowName";
import ManorSkillItem from "../ManorSkillItem";
import Plante_Spine from "../Plante_Spine";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorBuildWindow extends BaseWindow {

    @property(cc.Label) titleLabel: cc.Label = null
    @property(cc.Label) nameLabel: cc.Label = null
    @property(cc.Label) descLabel: cc.Label = null
    @property(cc.RichText) buffLabel: cc.RichText = null
    @property(cc.Node) spineContainer: cc.Node = null
    @property(cc.Prefab) spinePrefab: cc.Prefab = null
    @property(cc.Label) hpLabel: cc.Label = null
    @property(cc.Label) atkLabel: cc.Label = null
    @property(cc.Node) skillContainer: cc.Node = null
    @property(cc.Prefab) skillPrefab: cc.Prefab = null
    @property(cc.Sprite) sellPriceSp: cc.Sprite = null;
    @property(cc.Label) sellPriceLabel: cc.Label = null;
    @property(cc.Node) sellNode: cc.Node = null;
    @property(cc.ProgressBar) qualificationPB: cc.ProgressBar = null;
    @property(cc.Label) qualificationLabel: cc.Label = null;

    private data: PetsData;
    private isHideSell: boolean;
    onShown(args?: [PetsData, boolean]) {
        const data = args[0]
        this.qualificationPB.progress = data.qualification / data.maxQualification()
        this.qualificationLabel.string = data.qualification.toString()
        this.data = data
        const tbl = GTable.getPetTblById(data.id)
        this.nameLabel.string = tbl.Name + (data.star === 0 ? "" : `+${data.star}`)
        this.nameLabel.node.color = Item.getQualityColor(data.id)
        // this.titleLabel.string = tbl.Name + (data.star === 0 ? "" : data.star.toString())
        // this.titleLabel.node.color = Item.getQualityColor(data.id)
        this.descLabel.string = tbl.Description
        const spine = cc.instantiate(this.spinePrefab)
        this.spineContainer.addChild(spine)
        this.hpLabel.string = data.getHp().toString()
        this.atkLabel.string = data.getAtk().toString()
        spine.getComponent(Plante_Spine).setSpine(data.id, ManorStateEnum.GROWN)
        this.buffLabel.string = ManorManager.getManorSkillDetailText("pet", data.getSkills()[0])
        const node = cc.instantiate(this.skillPrefab)
        this.skillContainer.addChild(node)
        node.getComponent(ManorSkillItem).init("pet", data.getSkills()[0])
        const priceData: number[] = tbl.SellingPrice
        Loader.loadCommonById(priceData[0], res => this.sellPriceSp.spriteFrame = res)
        this.sellPriceLabel.string = priceData[1].toString()
        this.isHideSell = args[1]
        if (this.isHideSell) {
            this.sellNode.active = false
        }
    }

    onSell() {
        let tip = MultilingualAllCode.Manor.sellConfirm
        let pet = ManorManager.s_instance.getPetByUniqueId(this.data.uniqueId)
        if (!pet.isFree()) {
            tip = MultilingualAllCode.Manor.sellConfirmEx2
        }
        WindowHelper.s_instance.openWnd("CommonConfirm", null, [
            MultilingualAllCode.Manor.sellConfirm, () => {
                WindowHelper.s_instance.closeWnd(WindowName.ManorPetDetailWindow)
                ManorManager.s_instance.sellPet(this.data.uniqueId)
            }
        ])
    }

    onHide() {

    }

}
