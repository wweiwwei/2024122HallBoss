import BaseWindow from "../../Framework/UI/BaseWindow";
import WindowHelper from "../../Helper/WindowHelper";
import RaceWindowHelper from "../../Race/Window/RaceWindowHelper";
import RuleTextHelper from "../../Helper/RuleTextHelper";
import { RuleTextTbl } from "../../tblDataManager/RuleTextTbl";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonLongTextWindow extends BaseWindow {

    @property(cc.Label)
    title: cc.Label = null;
    @property(cc.Label)
    ruleLabel: cc.Label = null;
    @property(cc.WebView)
    web1: cc.WebView = null;
    @property(cc.WebView)
    web2: cc.WebView = null;
    onShown(args?: [string, number]) {
        const [title, index] = args
        this.title.string = title
        if (index === 0) {
            this.web1.node.active = true;
            this.web2.node.active = false;
        } else {
            this.web1.node.active = false;
            this.web2.node.active = true;
        }

    }

    onHide() {

    }


    closeWindow() {
        WindowHelper.s_instance.closeWnd(WindowName.CommonLongText);
        RaceWindowHelper.s_instance.closeWnd(WindowName.CommonLongText);
    }

}
