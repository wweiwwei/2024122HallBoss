import RadarManager, { RadarMission } from "../../../Scripts/DataManager/Radar/RadarManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarRetreatWindow extends BaseWindow {

    private _data: RadarMission;

    onShown(args?: any[]) {
        this._data = args[0];
    }

    onHide() {

    }

    @CLICKLOCK(0.5, false)
    handleConfirm() {
        RadarManager.s_instance.giveUpMission(this._data.uid);
        WindowHelper.s_instance.closeWnd(WindowName.RadarRetreat);
        WindowHelper.s_instance.closeWnd(WindowName.RadarMap);

    }

    @CLICKLOCK(0.5, false)
    handleCancel() {
        WindowHelper.s_instance.closeWnd(WindowName.RadarRetreat);
    }
}
