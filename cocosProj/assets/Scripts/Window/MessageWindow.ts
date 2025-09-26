import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu("Window/MessageWindow")
export default class MessageWindow extends BaseWindow {
    @property(cc.Label)
    tipsLbl:cc.Label = null;

    onShown(args?: any[]) {
        let str = args[0];
        this.tipsLbl.string = str;
    }

    onHide() {
    }
}