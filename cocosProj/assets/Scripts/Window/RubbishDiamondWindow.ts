import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RubbishDiamondWindow")
export default class RubbishDiamondWindow extends BaseWindow {

    @property(cc.Label) diamondLabel: cc.Label = null;
    @property(cc.Label) tipLabel: cc.Label = null;
    private diamond: number

    onShown(args?: any[]) {
        this.diamond = args[0];
        this.diamondLabel.string = numToString.s_instance.getNumString(this.diamond);
        PropertyManager.s_instance.change("rubbishDimaond", this.diamond);
        this.tipLabel.node.active = this.isFirstSkip()
    }

    onHide() {

    }

    onVideoBtnClick() {
        if (this.isFirstSkip()) {
            this.getReward()
            GameSimpleDataCacheManager.s_instance.setStorageValue('firstAdRubbishDiamondSkip', true)
        } else {
            SDKManager.s_instance.showRewardVedio(() => {
                this.getReward()
            }, null, "RubbishDiamond")
        }

    }
    getReward() {
        WindowHelper.s_instance.closeWnd(WindowName.RubbishDiamond, () => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: 1, count: this.diamond * 10 }] }]);
            PropertyManager.s_instance.change("rubbishDimaond", this.diamond * 10)
            // PlayerManager.s_instance.addRubbishDiamond(this.diamond * 10);
        });
    }
    onNormalBtnClick() {
        PlayerManager.s_instance.addDiamond(this.diamond);
        ToastHelper.showGoodsReward(1, this.diamond);
        WindowHelper.s_instance.closeWnd(WindowName.RubbishDiamond);
    }
    isFirstSkip() {//首次领取跳过广告
        let skiped: boolean = GameSimpleDataCacheManager.s_instance.getStorageValue('firstAdRubbishDiamondSkip')
        return !skiped
    }
}
