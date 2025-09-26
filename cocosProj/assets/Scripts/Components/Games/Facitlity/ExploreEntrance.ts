import EventName from "../../../Config/EventName";
import ExploreManager from "../../../DataManager/ExploreManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/ExploreEntrance")
export default class ExploreEntrance extends BaseComp {

    @property(cc.Node)
    redDot: cc.Node = null;

    private BubbleShow = true;

    openExploreWnd() {
        WindowHelper.s_instance.openWnd("Explore");
    }

    initOnLoad() {
        this.checkRedPoint();
        this.schedule(this.checkRedPoint.bind(this), 1);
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
        this.redDot.active = ExploreManager.s_instance.checkRedPoint();
    }

    _hideBubble() {
        this.redDot.active = false;
    }

    @message(EventName.refExplore)
    checkRedPoint() {
        if (this.BubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.redDot.destroy();
    }
}