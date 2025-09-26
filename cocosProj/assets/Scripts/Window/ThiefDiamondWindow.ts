import EventName from "../../Scripts/Config/EventName";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ThiefDiamondWindow")
export default class ThiefDiamondWindow extends BaseWindow {

    @property(cc.Label)
    diamondLabel: cc.Label = null;

    private diamond: number

    onShown(args?: any[]) {
        this.diamond = args[0];
        this.diamondLabel.string = numToString.s_instance.getNumString(this.diamond);
    }

    onHide() {

    }

    onVideoBtnClick() {
        SDKManager.s_instance.showRewardVedio(() => {
            PlayerManager.s_instance.addDiamond(this.diamond * 2);
            ToastHelper.showGoodsReward(1, this.diamond * 2);
            Dispatcher.dispatchEvent(EventName.ThiefDiamondWindowClose, [this.diamond * 2]);
            WindowHelper.s_instance.closeWnd(WindowName.ThiefDiamond, () => {
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: 1, count: this.diamond * 2 }] }]);
                // PlayerManager.s_instance.addThiefDiamond(this.diamond*2);
                PropertyManager.s_instance.change("thiefDiamond", this.diamond * 2);
            });
        }, null, "ThiefDiamond")

    }

    onNormalBtnClick() {
        PlayerManager.s_instance.addDiamond(this.diamond);
        // PlayerManager.s_instance.addThiefDiamond(this.diamond);
        PropertyManager.s_instance.change("thiefDiamond", this.diamond);
        ToastHelper.showGoodsReward(1, this.diamond);
        Dispatcher.dispatchEvent(EventName.ThiefDiamondWindowClose, [this.diamond]);
        WindowHelper.s_instance.closeWnd(WindowName.ThiefDiamond);
    }

}
