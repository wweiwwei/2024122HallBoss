import EventName from "../../../Scripts/Config/EventName";
import GameDef from "../../../Scripts/Config/GameDef";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { Dispatcher } from "../../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarEntranceWindow extends BaseWindow {

    @property(cc.Label)
    detailLabel: cc.Label = null;
    @property(cc.Node) chestBtnNode: cc.Node = null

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
        const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(GameDef.FacilityId.Radar);
        this.detailLabel.string = tbl.Description;
        if (this.chestBtnNode)
            this.chestBtnNode.active = true
    }

    onHide() {

    }

    onEnterBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.RadarEntrance, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
            // WindowHelper.s_instance.openWnd("Radar");
            WindowHelper.s_instance.openWnd("NewRadarWindow");
        });
    }

    onMoveBtnClicked() {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(GameDef.FacilityId.Radar);
        WindowHelper.s_instance.openWnd("FacilitySelect", null, [GameDef.FacilityId.Radar, tbl.Area, true]);
        this.onClose();
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.RadarEntrance, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
        })
    }

    onNextClick() {
        WindowHelper.s_instance.closeWnd(WindowName.RadarEntrance, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [GameDef.FacilityId.Radar, true]);
        })
    }

    onPrevClick() {
        WindowHelper.s_instance.closeWnd(WindowName.RadarEntrance, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [GameDef.FacilityId.Radar, false]);
        })
    }

}
