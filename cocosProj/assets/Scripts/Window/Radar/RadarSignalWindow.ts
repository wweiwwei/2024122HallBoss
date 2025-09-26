import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import RadarManager from "../../../Scripts/DataManager/Radar/RadarManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarSignalWindow extends BaseWindow {

    @property(cc.Label)
    text: cc.Label = null;

    onShown(args?: any[]) {
        this.text.string = LanguageTool.paramAppend(MultilingualAllCode.RadarTips_ch.text1, [GConfig.radar.signalDiamondRequire.toString()]);
    }

    onHide() {

    }

    handleConfirm() {
        if (PlayerManager.s_instance.subDiamond(GConfig.radar.signalDiamondRequire)) {
            RadarManager.s_instance.upgradeSign();
            WindowHelper.s_instance.closeWnd(WindowName.RadarSignal);
        }
    }



}
