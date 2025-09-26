import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MineManager from "../../Scripts/DataManager/MineManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/MineFacilityDetailWindow")
export default class MineFacilityDetailWindow extends BaseWindow {

    @property(cc.Label)
    MinePowerLabel: cc.Label = null;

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
        this.refMinePower();
    }

    @message(EventName.refMinePower)
    refMinePower() {
        const power = MineManager.s_instance.getMineData().currentPower;
        this.MinePowerLabel.string = `${power}/${GameDef.MineMaxPower}`;
    }

    onHide() {

    }

    onEnterBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.MineFacilityDetail, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
            WindowHelper.s_instance.openWnd("Mine");
        });
    }

    onMoveBtnClicked() {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(GameDef.FacilityId.Well);
        WindowHelper.s_instance.openWnd("FacilitySelect", null, [GameDef.FacilityId.Well, tbl.Area, true]);
        this.onClose();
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