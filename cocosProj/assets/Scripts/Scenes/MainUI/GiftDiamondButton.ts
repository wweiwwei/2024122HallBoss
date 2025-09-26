import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GiftDiamondButton extends BaseComp {

    @property(cc.Label)
    TimeLabel: cc.Label = null;

    @property(cc.Node)
    TxtNode: cc.Node = null;

    @property(cc.Animation)
    Anim: cc.Animation = null;

    private timeRemain = 1000000000;
    private animPlaying = false;

    setTime(interval: number) {
        this.timeRemain = interval;
        this.Anim.play(this.Anim.getClips()[0].name);
        this.animPlaying = false;
        this.TxtNode.active = false;
        this.TimeLabel.node.active = true;
    }

    onClick() {
        if (this.timeRemain <= 0) {
            WindowHelper.s_instance.openWnd("DiamondGift");
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_10);
        }
    }

    update(dt) {
        this.timeRemain -= dt;
        if (this.timeRemain > 0) {
            this.TxtNode.active = false;
            this.TimeLabel.node.active = true;
            const padZero = (str: string) => {
                if (str.length === 1) {
                    return '0' + str;
                } else {
                    return str;
                }
            }
            const minuteStr = String(Math.floor(this.timeRemain / 60));
            const secondStr = String(Math.floor(this.timeRemain % 60));
            this.TimeLabel.string = `${padZero(minuteStr)}:${padZero(secondStr)}`;
        } else if (!this.animPlaying) {
            this.TxtNode.active = true;
            this.TimeLabel.node.active = false;
            this.Anim.play(this.Anim.getClips()[1].name);
            this.animPlaying = true;
        }
    }
}
