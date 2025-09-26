import EventName from "../../../Config/EventName";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class DiamondItem extends BaseComp {
    private _index: number = 0;

    init(index: number) {
        this._index = index;
        this.refCharge();
    }

    @message(EventName.refcharge)
    refCharge() {
        const diamondChargeTbls = PlayerManager.s_instance.getDiamondChargeTbl().filter(tbl => tbl.Type === 2);
        let index = this._index;
        const tbl = diamondChargeTbls[index];
        this.node.getChildByName("Label").getChildByName("diamondGet").getComponent(cc.Label).string = "x" + tbl.Diamond.toString();
        const isFirstCharge = PlayerManager.s_instance.isFirstChargeDouble(tbl.id);
        // node.getChildByName("FirstTimedouble").active = isFirstCharge;
        const extraLabel = this.node.getChildByName("Label").getChildByName("New Node").getChildByName("extraDiamond").getComponent(cc.Label);
        extraLabel.string = isFirstCharge ? tbl.Diamond.toString() : tbl.extraDiamond.toString();
        const priceLabel = this.node.getChildByName("Label").getChildByName("priceLabel").getComponent(cc.Label);
        priceLabel.string = tbl.PriceLabel;

        if (tbl.PngName) {
            Loader.loadTopupImg(tbl.PngName, (res: cc.SpriteFrame) => {
                this.node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = res;
            }, () => { })
        }

    }

    onDiamondChargeClicked() {
        let index = this._index;
        const DiamondTbls = PlayerManager.s_instance.getDiamondChargeTbl().filter(tbl => tbl.Type === 2);
        const tbl = DiamondTbls[index];
        PlayerManager.s_instance.chargeDiamond(tbl.id);
    }

    onPriceBtnClick() {
        this.onDiamondChargeClicked();
    }
}

