import GameDef from "../../Scripts/Config/GameDef";
import MaterialShopManager from "../../Scripts/DataManager/MaterialShopManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MaterialShopRefreshConfirmWindow")
export default class MaterialShopRefreshConfirmWindow extends BaseWindow {

    @property(cc.Label)
    diamondCountLbl: cc.Label = null;

    onShown() {
        this.diamondCountLbl.string = GameDef.MaterialShopConst.refreshDiamondRequire.toString();
    }

    onHide() {

    }

    onConfirmBtnClick() {
        const diamond = PlayerManager.s_instance.getDiamond();
        if (diamond >= GameDef.MaterialShopConst.refreshDiamondRequire) {
            PlayerManager.s_instance.subDiamond(GameDef.MaterialShopConst.refreshDiamondRequire);
            MaterialShopManager.s_instance.RefreshItems();
            WindowHelper.s_instance.closeWnd(WindowName.MaterialShopRefreshConfirm);
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
        }
    }

}
