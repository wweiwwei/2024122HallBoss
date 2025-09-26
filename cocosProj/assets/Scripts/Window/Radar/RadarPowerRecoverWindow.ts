import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import RadarManager from "../../../Scripts/DataManager/Radar/RadarManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarPowerRecoverWindow extends BaseWindow {

    @property(cc.Label)
    textLabel: cc.Label = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

    @property(cc.Label)
    priceLabel: cc.Label = null;

    private count: number;

    onShown(args?: any[]) {
        // const limit = RadarManager.s_instance.getPowerAddLimit();
        this.textLabel.string = LanguageTool.paramAppend(MultilingualAllCode.RadarTips_ch.text13, [GConfig.radar.diamondPowerRecoverDailyLimit.toString()]);
        this.count = 0;
        this.refreshCount();
    }

    onHide() {

    }

    refreshCount() {
        this.countLabel.string = this.count.toString();
        this.priceLabel.string = (this.count * GConfig.radar.powerRecoverDiamondRequire).toString();
    }

    handleSub() {
        this.count -= 10;
        if (this.count < 0) {
            this.count = 0
        }
        this.refreshCount();
    }

    handleAdd() {
        const limit = RadarManager.s_instance.getPowerAddLimit();
        this.count += 10;
        if (this.count > limit - limit % 10) {
            this.count = limit - limit % 10;
        }
        this.refreshCount();
    }

    @CLICKLOCK(2, false)
    handleConfirm() {
        if (this.count <= 0) {
            WindowHelper.s_instance.closeWnd(WindowName.RadarPowerRecover);
            return;
        }
        if (PlayerManager.s_instance.subDiamond(this.count * GConfig.radar.powerRecoverDiamondRequire)) {
            RadarManager.s_instance.addPower(this.count);
            WindowHelper.s_instance.closeWnd(WindowName.RadarPowerRecover);
        }
    }

}
