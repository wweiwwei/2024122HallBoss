import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class SkinConfirmWindow extends BaseWindow {

    @property(cc.Label)
    tip: cc.Label = null;

    private succ: Function;
    private cancel: Function;

    onShown(args?: any[]) {
        if (args) {
            this.tip.string = args[0];
            this.succ = args[1];
            this.cancel = args[2];
        }
    }

    onHide() {

    }

    onConfirmBtnClick() {
        if (this.succ) this.succ();
        WindowHelper.s_instance.closeWnd(WindowName.SkinConfirmWindow);
    }

    onCancelClick() {
        if (this.cancel) this.cancel();
        WindowHelper.s_instance.closeWnd(WindowName.SkinConfirmWindow);
    }

}
