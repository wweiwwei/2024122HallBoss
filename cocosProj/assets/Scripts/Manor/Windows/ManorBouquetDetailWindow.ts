import ManorManager, { BouquetData } from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../../Scripts/Utils/Loader";
import WindowHelper from "../../Helper/WindowHelper";
import numToString from "../../Utils/numToString";
import WindowName from "../../Window/WindowName";
import ManorSkillItem from "../ManorSkillItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorBouquetDetailWindow extends BaseWindow {

    @property(cc.Label)
    titleLabel: cc.Label = null

    @property(cc.Sprite)
    iconSp: cc.Sprite = null

    @property(cc.Label)
    nameLabel: cc.Label = null

    @property(cc.Label)
    descLabel: cc.Label = null

    @property(cc.RichText)
    buffLabel: cc.RichText = null

    @property(cc.Node)
    skillContainer: cc.Node = null

    @property(cc.Prefab)
    skillPrefab: cc.Prefab = null

    @property(cc.Node)
    noSkillNode: cc.Node = null

    @property([cc.Sprite]) sellPriceSp: cc.Sprite[] = [];
    @property([cc.Label]) sellPriceLabel: cc.Label[] = [];

    @property(cc.Node) sellBtn: cc.Node = null
    @property(cc.Node) closeBtn: cc.Node = null

    private data: BouquetData

    onShown(args?: [BouquetData, boolean?]) {
        const [data, hideSellBtn] = args
        this.closeBtn.active = hideSellBtn === true
        this.sellBtn.active = hideSellBtn !== true
        this.data = data
        const tbl = GTable.getManorMakeFormulaTblById(data.id)
        Loader.loadRes("Manor/Textures/Icon/bouquet/" + tbl.Img, cc.SpriteFrame, (res) => {
            this.iconSp.spriteFrame = res;
        })
        this.nameLabel.string = tbl.Name
        this.nameLabel.node.color = Item.getQualityColor(data.id)
        // this.titleLabel.string = tbl.Name
        // this.titleLabel.node.color = Item.getQualityColor(data.id)
        this.descLabel.string = tbl.Description
        if (data.getSkills().length > 0) {
            const node = cc.instantiate(this.skillPrefab)
            this.skillContainer.addChild(node)
            node.getComponent(ManorSkillItem).init("bouquet", data.getSkills()[0])
            this.buffLabel.string = ManorManager.getManorSkillDetailText("bouquet", data.getSkills()[0])
        } else {
            this.buffLabel.string = ""
        }
        this.noSkillNode.active = data.getSkills().length === 0
        const priceData: number[] = tbl.SellingPrice
        const priceItem = Item.fromItemArray(priceData)
        this.sellPriceSp.forEach((sp, i) => {
            if (priceItem[i]) {
                sp.node.parent.active = true
                Loader.loadCommonById(priceItem[i].id, res => sp.spriteFrame = res)
                this.sellPriceLabel[i].string = numToString.s_instance.getNumString(priceItem[i].count)
            } else {
                sp.node.parent.active = false
            }
        })

    }

    onSell() {
        let tip = MultilingualAllCode.Manor.sellConfirm
        let bou = ManorManager.s_instance.getBouquetByUniqueId(this.data.uniqueId)
        if (!bou.isFree()) {
            tip = MultilingualAllCode.Manor.sellConfirmEx
        }
        WindowHelper.s_instance.openWnd("CommonConfirm", null, [
            tip, () => {
                WindowHelper.s_instance.closeWnd(WindowName.ManorBouquetDetailWindow)
                ManorManager.s_instance.sellBouquet(this.data.uniqueId)
            }
        ])
    }

    onHide() {

    }

}
