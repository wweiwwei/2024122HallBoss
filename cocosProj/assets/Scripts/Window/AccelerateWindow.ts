import OrderManager from "../../Scripts/DataManager/OrderManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/AccelerateWindow")
export default class AccelerateWindow extends BaseWindow {
    @property(cc.Label)
    costLbl: cc.Label = null;

    private cost: number = 0;
    private id: number = 0;

    onShown(args?: any[]) {
        this.id = args[0];
        this.cost = GConfig.formula.accelerateCookDiamond;
        this.costLbl.string = numToString.s_instance.getNumString(this.cost);
    }

    onHide() {

    }

    onVedioBtnClicked() {
        SDKManager.s_instance.showRewardVedio(() => {
            OrderManager.s_instance.finishOrder(this.id);
            WindowHelper.s_instance.closeWnd(WindowName.Accelerate);
        }, null, "MakeAccelerate");
    }

    onDiamondBtnClicked() {
        if (PlayerManager.s_instance.subDiamond(this.cost, true, "Accelerate")) {
            OrderManager.s_instance.finishOrder(this.id);
            WindowHelper.s_instance.closeWnd(WindowName.Accelerate);
        }
    }
}