import EventName from "../../Scripts/Config/EventName";
import MineManager from "../../Scripts/DataManager/MineManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import { RewardData } from "./CongratulationWindow";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MineCoinWindow")
export default class MineCoinWindow extends BaseWindow {

    @property(cc.Label)
    coinLabel: cc.Label = null;

    private money: number

    onShown(args?: any[]) {
        this.money = args[0];
        this.coinLabel.string = numToString.s_instance.getNumString(this.money);
    }

    onHide() {

    }

    onVideoBtnClick() {
        SDKManager.s_instance.showRewardVedio(() => {
            // MineManager.s_instance.addMiningReward(new RewardData(0,this.money*10));
            // ToastHelper.showGoodsReward(0,this.money*10);
            WindowHelper.s_instance.closeWnd(WindowName.MineCoin, () => {
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                    Dispatcher.dispatchEvent(EventName.MineCloseMineCoinCongradulationWindow);
                }, [{ reward: [{ id: 0, count: this.money * 10 }] }]);
            });
        }, null, "MineCoin")
    }

    onNormalBtnClick() {
        MineManager.s_instance.addMiningReward(new RewardData(0, this.money));
        ToastHelper.showGoodsReward(0, this.money);
        Dispatcher.dispatchEvent(EventName.MineCloseMineCoinCongradulationWindow);
        WindowHelper.s_instance.closeWnd(WindowName.MineCoin);
    }

}
