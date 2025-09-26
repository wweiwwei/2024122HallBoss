import EventName from "../../../Scripts/Config/EventName";
import NewPlayerSevenDayManager from "../../../Scripts/DataManager/NewPlayerSevenDayManager";
import { Dispatcher } from "../../../Scripts/Framework/Events/Dispatcher";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerSevenDayMissionTheme extends BaseComp {

    @property(cc.Label)
    remainTimeLabel: cc.Label = null;

    @property(cc.Label)
    title: cc.Label = null;

    @property(cc.Label)
    desc: cc.Label = null;
    private cb_close: Function = null;
    onShown() {
    }
    onHide() {
    }
    start() {
        this.refreshTime();
        this.schedule(this.refreshTime, 1);
        const configTbl = NewPlayerSevenDayManager.s_instance.getConfigTbl();
        this.title.string = configTbl.title;
        this.desc.string = configTbl.desc;
    }

    refreshTime() {
        const remainTime = NewPlayerSevenDayManager.s_instance.getRemainTime();
        this.remainTimeLabel.string = DateTool.formatToDDHHMM(remainTime);
        if (remainTime <= 0) {
            Dispatcher.dispatchEvent(EventName.checkActivityShow);
            WindowHelper.s_instance.closeWnd(WindowName.NewPlayerSevenDayMissionWindow);
        }
    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }

    onClose(event: any, data: any): void {
        if (this.cb_close) {
            this.cb_close()
        } else {
            WindowHelper.s_instance.closeWnd(WindowName.NewPlayerSevenDayMissionWindow);
        }
    }
}
