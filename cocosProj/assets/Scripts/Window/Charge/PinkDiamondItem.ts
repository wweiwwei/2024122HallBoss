import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import Loader from "../../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PinkDiamondItem extends BaseComp {

    @property(cc.Label) priceLabel: cc.Label = null;
    @property(cc.Label) countLabel: cc.Label = null;
    @property(cc.Sprite) mainSp: cc.Sprite = null;

    private id: number;

    init(chargeId: number) {
        this.id = chargeId;
        const tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(chargeId);
        this.priceLabel.string = tbl.PriceLabel
        const items = ItemDataHelper.formatItemsFromList(tbl.Material);
        this.countLabel.string = "x" + items[0].count;
        Loader.loadTopupImg(tbl.PngName, (res: cc.SpriteFrame) => {
            this.mainSp.spriteFrame = res;
        }, () => { });
    }

    @CLICKLOCK(1)
    handleBuy() {
        PlayerManager.s_instance.chargeDiamond(this.id);
    }



}
