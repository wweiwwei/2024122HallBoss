import EventName from "../../../Scripts/Config/EventName";
import AncientTreeManager from "../../../Scripts/DataManager/AncientTree/AncientTreeManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

@ccclass
export default class AncientTreeEntrance extends BaseComp {


    @property(cc.Node)
    redDot: cc.Node = null;

    private BubbleShow = true;

    initOnLoad() {
        this.checkRedPoint();
    }

    @message(EventName.showCreatorBubble)
    showBubble() {
        this.BubbleShow = true;
        this._showBubble();
    }

    @message(EventName.hideCreatorBubble)
    hideBubble() {
        this.BubbleShow = false;
        this._hideBubble();
    }

    _showBubble() {
        this.redDot.active = AncientTreeManager.s_instance.isShowRedDot();
    }

    _hideBubble() {
        this.redDot.active = false;
    }

    @message([EventName.refStorage, EventName.AncientTreeRefreshAfkReward, EventName.AncientTreeRewardObatined])
    checkRedPoint() {
        if (this.BubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.redDot.destroy();
    }

}
