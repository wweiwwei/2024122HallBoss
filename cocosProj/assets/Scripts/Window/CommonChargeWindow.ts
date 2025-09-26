import EventName from "../../Scripts/Config/EventName";
import BanquetManager from "../../Scripts/DataManager/BanquetManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../Helper/WindowHelper";
import BanquetItem from "./Charge/BanquetItem";


const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonChargeWindow extends BaseWindow {
    @property(cc.Node) bgContainer: cc.Node = null;
    @property(cc.Node) itemContainer: cc.Node = null;
    @property(cc.Prefab) BanquetItem: cc.Prefab = null;
    @property(cc.Label) count: cc.Label = null;
    onShown(args: [options: {}]) {
        this.refItems()
    }
    onHide() {
    }
    refItems() {
        const ChargeTbls = BanquetManager.s_instance.banquetShopTbls.filter(tbl => tbl.ShopType === 3)
        const row = Math.ceil(ChargeTbls.length / 3);
        this.bgContainer.children.forEach((node, index) => node.active = index < row);
        this.itemContainer.removeAllChildren();
        ChargeTbls.forEach(tbl => {
            const item = cc.instantiate(this.BanquetItem);
            item.getComponent(BanquetItem).init(tbl.id);
            this.itemContainer.addChild(item);
        })
        this.refPinkDiamondCount()
    }
    @message([EventName.refBanquetShop])
    refPinkDiamondCount() {
        let diamondCount = KnapsackManager.s_instance.getGoodsById(30079)
        this.count.string = `${diamondCount}`
    }

    @CLICKLOCK(5)
    onAddClick() {
        if (!HandsomeMiniGameSDK.isShowPay) return;
        // this.isFisrtOpen = false;
        WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
            { shopType: "normal", defaultPage: 2 },
        ]);
    }
}