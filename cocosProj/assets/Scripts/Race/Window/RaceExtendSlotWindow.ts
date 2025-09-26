import GameDef from "../../Config/GameDef";
import { CLICKLOCK } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import numToString from "../../Utils/numToString";
import RaceRequireLabelHelper from "../../Utils/RaceRequireLabelHelper";
import RaceData from "../Data/RaceData";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ExtendSlotWindow")
export default class ExtendSlotWindow extends BaseWindow {
    @property(cc.Label)
    coinLbl: cc.Label = null;

    private coin: number = 0;

    onShown(args?: any[]) {
        let lv = RaceData.s_instance.getManager("Player").get("slot");
        // this.coin = GameDataManager.s_instance.getConfigPool().getConfigTblById(ConfigId.UpgradeSlotCoinId).Cfg[lv];
        this.coin = GameDef.RaceConfig.slotUpgradeCost[lv];
        this.coinLbl.string = numToString.s_instance.getNumString(this.coin);
        RaceRequireLabelHelper.checkMoneyEnough(this.coinLbl, this.coin);
    }

    onHide() {
    }

    @CLICKLOCK(0.5)
    onCoinsBtnClicked() {
        if (RaceData.s_instance.getManager("Player").sub("money", this.coin)) {
            RaceData.s_instance.getManager("Player").add("slot", 1);
            RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceExtendSlot);
        }
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceExtendSlot);
    }
}