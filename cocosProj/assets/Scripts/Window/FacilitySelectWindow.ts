import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator
@ccclass
@menu("Window/FacilitySelectWindow")
export default class FacilitySelectWindow extends BaseWindow {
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
        if (args[2] == true) {
            this.cost = 0;
            this.isMove = true;
        }
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.facility.resetBuildFacilityInfo(this._facilityId, this.isMove)
        }
        this.finishAnim.on(cc.Animation.EventType.FINISHED, () => {
            WindowHelper.s_instance.closeWnd(WindowName.FacilitySelect);
            SoundTool.resumeMusic();
        })
        this.cost = GIndex.facility.facilityAttrTblByFacilityId.get(this._facilityId).UpgradeCoin[0];
        Dispatcher.dispatchEvent(EventName.hideMainUI);
        Dispatcher.dispatchEvent(EventName.showSelectBox, [args[1]]);


    }

    onHide() {
        Dispatcher.dispatchEvent(EventName.hideSelectBox);
        Dispatcher.dispatchEvent(EventName.showMainUI);
    }

    onConfirmBtnClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            if (GModel.facility.buildFacilityInfo.isCurrentPosCanBuild) {
                GModel.facility.buildFacilityInfo.build(cc.tween(this.contentNode)
                    .to(0.15, { y: -cc.winSize.height / 2 - 500 }))
            } else {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_6);
            }
        } else {
            if (FacilityManager.s_instance.getBuildEnable()) {
                if (this.isMove) {
                    WindowHelper.s_instance.closeWnd(WindowName.FacilitySelect);
                    FacilityManager.s_instance.moveFacility(this._facilityId);
                } else if (PlayerManager.s_instance.subMoney(this.cost)) {
                    cc.tween(this.contentNode)
                        .to(0.15, { y: -cc.winSize.height / 2 - 500 })
                        .start();
                    FacilityManager.s_instance.buildFacility(this._facilityId);
                }
            } else {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_6);
            }
        }
    }

    @message(EventName.buildFacilityFinish)
    finish() {
        this.finishAnim.node.active = true;
    }
}