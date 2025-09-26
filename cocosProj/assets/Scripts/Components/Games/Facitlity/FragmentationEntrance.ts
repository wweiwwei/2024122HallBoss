import EventName from "../../../Config/EventName";
import CollectionManager from "../../../DataManager/CollectionManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/FragmentationEntrance")
export default class FragmentationEntrance extends BaseComp {

    @property(cc.Node)
    redDot: cc.Node = null;

    private bubbleShow = true;

    initOnLoad() {
        this.checkFragmentationRedDot();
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
        this.redDot.active = CollectionManager.s_instance.isShowRedDot();
    }

    @message(EventName.refCollection)
    checkFragmentationRedDot() {
        if (this.bubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.redDot.destroy();
    }
}