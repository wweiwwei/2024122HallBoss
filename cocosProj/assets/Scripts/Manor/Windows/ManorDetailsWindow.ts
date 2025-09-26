import { ManorWareHouseEnum } from "../../../Scripts/aaa/GEnum";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import numToString from "../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorDetailsWindow extends BaseWindow {
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Label) desLabel: cc.Label = null;
    @property(cc.Label) tipsLabel: cc.Label = null;
    @property(cc.Sprite) marginSp: cc.Sprite = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Node) enterBtn: cc.Node = null;
    @property(cc.Node) getNode: cc.Node = null;
    @property(cc.Node) sellNode: cc.Node = null;
    @property(cc.Sprite) sellPriceSp: cc.Sprite = null;
    @property(cc.Label) sellPriceLabel: cc.Label = null;

    @property(cc.Sprite) sellPriceSp2: cc.Sprite = null;
    @property(cc.Label) sellPriceLabel2: cc.Label = null;

    private id: number = 0;
    private typeEnum = null;
    private tbl = null;

    onShown(args?: any[]) {
        this.typeEnum = args[0];
        this.id = args[1];
        this.tbl = ManorManager.s_instance.getTblById(this.id);

        this.nameLabel.string = this.tbl.Name;
        this.desLabel.string = this.tbl.Description;

        if (this.tbl.AcquisitionPath) {
            this.tipsLabel.string = this.tbl.AcquisitionPath;
            this.enterBtn.active = false;
        }

        Loader.loadCommonById(this.id, res => this.iconSp.spriteFrame = res)
        this.marginSp.spriteFrame = GlobalResource.ItemFrameImgs[Item.getQuality(this.id)]
        if (this.typeEnum === ManorWareHouseEnum.FLOWERS) {
            this.getNode.active = false
            this.sellNode.active = true
            const priceData: number[] = this.tbl.SellingPrice
            Loader.loadCommonById(priceData[0], res => this.sellPriceSp.spriteFrame = res)
            this.sellPriceLabel.string = numToString.s_instance.getNumStringOn10000(priceData[1])

            if (priceData[2] != null) {
                Loader.loadCommonById(priceData[2], res => this.sellPriceSp2.spriteFrame = res)
                this.sellPriceLabel2.string = numToString.s_instance.getNumStringOn10000(priceData[3])
            }
            else {
                this.sellPriceSp2.node.active = false
                this.sellPriceLabel2.node.active = false
            }
        } else {
            this.getNode.active = true
            this.sellNode.active = false
        }
    }

    onHide() {

    }

    enterHandle() {
        // todo
        // ToastHelper.showTip("该功能尚未开发");
    }

    onSell() {
        WindowHelper.s_instance.openWnd("CommonSellWindow", null, [{
            title: "gkey_3586",
            item: { id: this.id, count: Item.getStorage(this.id) },
            price: { id: this.tbl.SellingPrice[0], count: this.tbl.SellingPrice[1] },
            price2: { id: this.tbl.SellingPrice[2], count: this.tbl.SellingPrice[3] }
        }])
    }

}
