import GameDef from "../../Scripts/Config/GameDef";
import MineManager from "../../Scripts/DataManager/MineManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import PlayerManager from "../DataManager/PlayerManager";
import ToastHelper from "../Helper/ToastHelper";
import WindowName from "./WindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MinePowerRecoverWindow")
export default class MinePowerRecoverWindow extends BaseWindow {

    @property(cc.Label)
    remain: cc.Label = null;

    @property(cc.Button)
    videoBtn: cc.Button = null;

    @property(cc.Label)
    recoverPowerLabel: cc.Label = null;

    onShown() {
        const remain = MineManager.s_instance.getPowerVideoRemain()
        this.remain.string = remain.toString();
        this.videoBtn.interactable = remain > 0;
        this.recoverPowerLabel.string = LanguageTool.paramAppend("gkey_6470", [GameDef.MineVideoPowerRecover.toString()]);
    }

    onHide() {

    }


    @CLICKLOCK(2)
    onVideoBtnClick() {
        this.remain.string = MineManager.s_instance.getPowerVideoRemain().toString();
        // SDKManager.s_instance.showRewardVedio(() => {
        if (PlayerManager.s_instance.isClearAd()) {
            MineManager.s_instance.subPowerVideoRemain();
            MineManager.s_instance.addPower(GameDef.MineVideoPowerRecover);
            WindowHelper.s_instance.closeWnd(WindowName.MinePowerRecover);
        }
        else {
            WindowHelper.s_instance.openWnd("ClearAdsOriWindow")
        }
        // }, null, "MinePowerRecover")
    }

}
