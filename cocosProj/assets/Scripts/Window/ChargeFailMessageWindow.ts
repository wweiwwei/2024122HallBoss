import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu("Window/ChargeMessageFailWindow")
export default class ChargeMessageFailWindow extends BaseWindow {

    onShown() {

    }

    onHide() {
    }

    onClose(){
        WindowHelper.s_instance.closeWnd(WindowName.ChargeFailMessage);
    }
}