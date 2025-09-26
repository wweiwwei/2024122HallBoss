import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import IntegralChestManager from "../../../DataManager/IntegralChestManager";
import TreasureChestManager from "../../../DataManager/TreasureChestManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";


const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/ChestEntrance")
export default class ChestEntrance extends BaseComp {

    @property(cc.Node)
    redDot: cc.Node = null;

    private bubbleShow = true;

    initOnLoad() {
        this.checkChestRedDot();
        this.schedule(() => {
            this.checkChestRedDot();
        }, 1)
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
            this.redDot.active = GModel.treasureChest.isShowRedDot();
        } else {
            this.redDot.active = IntegralChestManager.s_instance.isShowRedDot()//TreasureChestManager.s_instance.isShowRedDot();
        }
    }

    @message(EventName.refChest)
    checkChestRedDot() {
        if (this.bubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.redDot.destroy();
    }
}