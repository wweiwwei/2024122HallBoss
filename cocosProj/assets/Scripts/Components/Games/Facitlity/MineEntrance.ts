import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import MineManager from "../../../DataManager/MineManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import WindowName from "../../../Window/WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Games/MineEntrance")
export default class MineEntrance extends BaseComp {

    @property(cc.Label)
    powerLabel: cc.Label = null;

    @property(cc.Node)
    PowerNode: cc.Node = null;

    private bubbleShow = true;

    initOnLoad() {
        this.refMinePower();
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
        const minePower = MineManager.s_instance.getMineData().currentPower;
        if (minePower < 10) {
            this.PowerNode.active = false;
        } else {
            this.PowerNode.active = true;
            this.powerLabel.string = minePower.toString();
        }
    }

    openMineWnd() {
        WindowHelper.s_instance.openWnd("Mine");
    }

    @message(EventName.refMinePower)
    refMinePower() {
        if (this.bubbleShow) {
            this._showBubble();
        }
    }

    releaseOnDestroy() {
        this.PowerNode.destroy();
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.MineFacilityDetail, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
        })
    }

    onNextClick() {
        WindowHelper.s_instance.closeWnd(WindowName.MineFacilityDetail, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [GameDef.FacilityId.Well, true]);
        })
    }

    onPrevClick() {
        WindowHelper.s_instance.closeWnd(WindowName.MineFacilityDetail, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [GameDef.FacilityId.Well, false]);
        })
    }
}