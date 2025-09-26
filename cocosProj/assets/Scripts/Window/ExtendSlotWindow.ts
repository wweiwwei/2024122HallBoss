import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import RequireLabelHelper from "../../Scripts/Utils/RequireLabelHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ExtendSlotWindow")
export default class ExtendSlotWindow extends BaseWindow {
    @property(cc.Label)
    coinLbl: cc.Label = null;

    @property(cc.Label)
    diamondLbl: cc.Label = null;

    private coin: number = 0;
    private diamond: number = 0;

    onShown(args?: any[]) {
        let lv = PlayerManager.s_instance.getSlotLevel();
        this.coin = GConfig.formula.slotExtendCoin[lv];
        this.diamond = GConfig.formula.slotExtendDiamond[lv];
        this.coinLbl.string = numToString.s_instance.getNumString(this.coin);
        RequireLabelHelper.checkMoneyEnough(this.coinLbl, this.coin);
        this.diamondLbl.string = numToString.s_instance.getNumString(this.diamond);
        RequireLabelHelper.checkDiamondEnough(this.diamondLbl, this.diamond);
    }
    onHide() {
    }

    onDiamondBtnClicked() {
        if (PlayerManager.s_instance.subDiamond(this.diamond, true, "ExtendSlot")) {
            PlayerManager.s_instance.upgradeSlotLevel();
            WindowHelper.s_instance.closeWnd(WindowName.ExtendSlot);
        }
    }

    onCoinsBtnClicked() {
        if (PlayerManager.s_instance.subMoney(this.coin)) {
            PlayerManager.s_instance.upgradeSlotLevel();
            WindowHelper.s_instance.closeWnd(WindowName.ExtendSlot);
        }
    }
}