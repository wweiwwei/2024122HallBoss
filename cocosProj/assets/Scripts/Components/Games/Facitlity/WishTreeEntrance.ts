import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import CollectionManager from "../../../DataManager/CollectionManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/WishTreeEntrance")
export default class WishTreeEntrance extends BaseComp {

    @property(cc.Node)
    redDot: cc.Node = null;

    private bubbleShow = true;

    initOnLoad() {
        this.checkWishTreeRedDot();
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
        if (GameDef.SystemInclude.serverSettlement) {
            this.redDot.active = GModel.collection.isShowRedDot();
        } else {
            this.redDot.active = CollectionManager.s_instance.isShowRedDot();
        }
    }

    @message(EventName.refCollection)
    checkWishTreeRedDot() {
        if (this.bubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.redDot.destroy();
    }
}