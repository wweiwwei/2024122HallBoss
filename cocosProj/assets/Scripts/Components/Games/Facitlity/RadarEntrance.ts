import EventName from "../../../Config/EventName";
import NewRadarManager from "../../../DataManager/Radar/NewRadarManager";
import RadarManager from "../../../DataManager/Radar/RadarManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/RadarEntrance")
export default class RadarEntrance extends BaseComp {

    @property(cc.Node)
    PowerNode: cc.Node = null;

    private bubbleShow = true;

    initOnLoad() {
        this.refBubble();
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
        this.PowerNode.active = false;
    }

    _showBubble() {
        if (NewRadarManager.s_instance.isShowRedot()) {
            this.PowerNode.active = true;
        } else {
            this.PowerNode.active = false;
        }
    }

    @message([EventName.refRadarMission, EventName.refRadarPower])
    refBubble() {
        if (this.bubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.PowerNode.destroy();
    }

}