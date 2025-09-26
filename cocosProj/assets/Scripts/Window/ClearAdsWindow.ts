import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ClearAdsWindow")
export default class ClearAdsWindow extends BaseWindow {
    @property(cc.Node) timeBtn: cc.Node = null;
    @property(cc.Node) weekBtn: cc.Node = null;

    @property([cc.Label]) lbs: cc.Label[] = [];

    onShown(args?: any[]) {
        // this.timeBtn.active = !PropertyManager.s_instance.get("isClearOneTime") && (PropertyManager.s_instance.get("clearTimeCount") == 0);
        this.timeBtn.active = false;
        this.weekBtn.active = false;
        this.lbs[0].string = GTable.getChargeTblById(2087).PriceLabel
        this.lbs[1].string = GTable.getChargeTblById(2010).PriceLabel
        this.lbs[2].string = GTable.getChargeTblById(2088).PriceLabel
    }

    onHide() {

    }
    onOneTimeClicked() {
        PlayerManager.s_instance.chargeDiamond(2087);
    }
    onChargeBtnClicked() {
        PlayerManager.s_instance.chargeDiamond(2010);
    }
    onWeekClicked() {
        PlayerManager.s_instance.chargeDiamond(2088);
    }

}