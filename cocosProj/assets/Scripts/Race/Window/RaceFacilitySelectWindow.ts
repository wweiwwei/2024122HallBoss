import SoundTool from "../../DataTool/SoundTool";
import { message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import ToastHelper from "../../Helper/ToastHelper";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, menu, property } = cc._decorator
@ccclass
export default class RaceFacilitySelectWindow extends BaseWindow {
    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Animation)
    finishAnim: cc.Animation = null;

    private _facilityId: number;
    private cost: number = 0;
    private isMove: boolean = false;

    /**
     * @param args args[0]:id args[1]:占地面积 args[2]:是否移动
     */
    onShown(args: any[]) {
        this._facilityId = args[0];
        this.finishAnim.on(cc.Animation.EventType.FINISHED, () => {
            RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacilitySelect);
            SoundTool.resumeMusic();
        })
        this.cost = RaceData.s_instance.getManager("Facility").getFacilityAttrTblById(this._facilityId).UpgradeCoin[0];
        Dispatcher.dispatchEvent(RaceEventName.hideMainUI);
        Dispatcher.dispatchEvent(RaceEventName.showSelectBox, [args[1]]);

        if (args[2] == true) {
            this.cost = 0;
            this.isMove = true;
        }
    }

    onHide() {
        Dispatcher.dispatchEvent(RaceEventName.hideSelectBox);
        Dispatcher.dispatchEvent(RaceEventName.showMainUI);
    }

    onConfirmBtnClicked() {
        if (RaceData.s_instance.getManager("Facility").getBuildEnable()) {
            if (this.isMove) {
                RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacilitySelect);
                RaceData.s_instance.getManager("Facility").moveFacility(this._facilityId);
            } else if (RaceData.s_instance.getManager("Player").sub("money", this.cost)) {
                cc.tween(this.contentNode)
                    .to(0.15, { y: -cc.winSize.height / 2 - 500 })
                    .start();
                RaceData.s_instance.getManager("Facility").buildFacility(this._facilityId);
            }
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_6);
        }
    }

    @message(RaceEventName.buildFacilityFinish)
    finish() {
        this.finishAnim.node.active = true;
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacilitySelect);
    }
}