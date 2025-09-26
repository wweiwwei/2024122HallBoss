import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FacilityChestDetailWindow")
export default class FacilityChestDetailWindow extends BaseWindow {

    popUp(showFunc?: Function) {
        let node0: cc.Node = this.node.children[0].children[0];
        let node1: cc.Node = this.node.children[0].children[1];
        node0.scale = 0;
        cc.tween(node0)
            .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
            .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();
        node1.scale = 0;
        cc.tween(node1)
            .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
            .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
            .start();

    }

    onShown(args?: any[]) {

    }


    onHide() {

    }

    onEnterBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilityChestDetail, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
            WindowHelper.s_instance.openWnd("IntegralChestWindow");
        });
    }

    onMoveBtnClicked() {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(GameDef.FacilityId.Chest);
        WindowHelper.s_instance.openWnd("FacilitySelect", null, [GameDef.FacilityId.Chest, tbl.Area, true]);
        this.onClose();
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilityChestDetail, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
        })
    }

    onNextClick() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilityChestDetail, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [GameDef.FacilityId.Chest, true]);
        })
    }

    onPrevClick() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilityChestDetail, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [GameDef.FacilityId.Chest, false]);
        })
    }

}