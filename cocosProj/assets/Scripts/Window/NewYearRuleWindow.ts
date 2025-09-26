import EventName from "../../Scripts/Config/EventName";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class NewYearRuleWindow extends BaseWindow {

    onShown(args?: any[]) {
    }

    onHide() {

    }

    @message([EventName.closeAllNewYearPanel])
    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.NewYearRule);
    }

}