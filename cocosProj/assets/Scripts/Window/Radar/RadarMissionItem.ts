import RadarManager, { RadarMission } from "../../../Scripts/DataManager/Radar/RadarManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarMissionItem extends BaseComp {

    @property(cc.Sprite)
    circleSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    circleImgs: cc.SpriteFrame[] = [];

    @property(cc.Node)
    enteredNode: cc.Node = null;

    @property(cc.Sprite)
    radarFlagSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    radarFlagImgs: cc.SpriteFrame[] = [];

    private _data: RadarMission;

    init(data: RadarMission) {
        this._data = data;
        this.enteredNode.active = data.entered;
        this.circleSp.spriteFrame = this.circleImgs[data.star - 1];
        this.radarFlagSp.spriteFrame = this.radarFlagImgs[data.star - 1];
    }

    @CLICKLOCK(0.5, false)
    handleClick() {
        if (this._data.entered) {
            WindowHelper.s_instance.openWnd("RadarMap", null, [this._data]);
            return;
        }
        if (RadarManager.s_instance.isMissionLimit()) {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text4);
            return;
        }
        if (RadarManager.s_instance.isOtherEntered(this._data.uid)) {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text3);
            return;
        }
        WindowHelper.s_instance.openWnd("RadarDetail", null, [this._data]);
    }

    showAnimation() {
        this.node.getComponent(cc.Animation).play("RadarMissionItem_Ani", 0);
    }

}
