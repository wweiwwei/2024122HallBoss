import BaseWindow from "../../Framework/UI/BaseWindow";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class AthleticsRuleWindow extends BaseWindow {

    onShown(args?: any[]) {

    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.AthleticsRule);
    }

}