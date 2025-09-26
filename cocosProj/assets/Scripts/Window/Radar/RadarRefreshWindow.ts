import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import RadarManager, { RadarMission } from "../../../Scripts/DataManager/Radar/RadarManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarRefreshWindow extends BaseWindow {

    @property(cc.Label)
    priceLabel: cc.Label = null;

    private _data: RadarMission;

    onShown(args?: any[]) {
        this._data = args[0];
        this.priceLabel.string = GConfig.radar.missionRefreshDiamondRequire.toString();
    }

    onHide() {

    }

    @CLICKLOCK(0.5, false)
    handleConfirm() {
        if (PlayerManager.s_instance.subDiamond(GConfig.radar.missionRefreshDiamondRequire)) {
            RadarManager.s_instance.refreshMission(this._data.uid);
            WindowHelper.s_instance.closeWnd(WindowName.RadarRefresh);
        }
    }



}
