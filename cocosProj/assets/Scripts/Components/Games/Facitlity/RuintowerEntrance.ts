import EventName from "../../../Config/EventName";
import TowerChallengeManager from "../../../DataManager/TowerChallengeManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/RuintowerEntrance")
export default class RuintowerEntrance extends BaseComp {

    @property(cc.Node)
    redDot: cc.Node = null;

    private bubbleShow = true;

    initOnLoad() {
        this.checkWishTreeRedDot();
        this.schedule(this.checkWishTreeRedDot, 3, cc.macro.REPEAT_FOREVER)
    }

    @message(EventName.hideCreatorBubble)
    hideBubble() {
        this.bubbleShow = false;
        this._hideBubble();
    }

    @message(EventName.showCreatorBubble)
    showBubble() {
        this.bubbleShow = true;
        this._showBubble();
    }

    _hideBubble() {
        this.redDot.active = false;
    }

    _showBubble() {
        this.redDot.active = TowerChallengeManager.s_instance.getHangupReward().length > 0;
    }

    @message([EventName.refTowerReward])
    checkWishTreeRedDot() {
        if (this.bubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.redDot.destroy();
    }
}