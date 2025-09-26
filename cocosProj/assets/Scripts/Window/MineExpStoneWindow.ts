import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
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
@menu("Window/MineExpStoneWindow")
export default class MineExpStoneWindow extends BaseWindow {

    @property(cc.Label)
    countLabel: cc.Label = null;

    private count: number

    onShown(args?: any[]) {
        this.count = args[0];
        this.countLabel.string = numToString.s_instance.getNumString(this.count);
    }

    onHide() {

    }

    onVideoBtnClick() {
        SDKManager.s_instance.showRewardVedio(() => {
            WindowHelper.s_instance.closeWnd(WindowName.MineExpStone, () => {
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                    Dispatcher.dispatchEvent(EventName.MineCloseMineCoinCongradulationWindow);
                }, [{ reward: [{ id: GameDef.expStoneId, count: this.count * 2 }] }]);
            });
        }, null, "MineExpStone")
    }

    onNormalBtnClick() {
        MineManager.s_instance.addMiningReward(new RewardData(GameDef.expStoneId, this.count));
        ToastHelper.showGoodsReward(GameDef.expStoneId, this.count);
        Dispatcher.dispatchEvent(EventName.MineCloseMineCoinCongradulationWindow);
        WindowHelper.s_instance.closeWnd(WindowName.MineExpStone);
    }

}
