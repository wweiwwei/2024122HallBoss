import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import RaceWindowHelper from "../../../Scripts/Race/Window/RaceWindowHelper";
import RuleTextHelper from "../../Helper/RuleTextHelper";
import { RuleTextTbl } from "../../tblDataManager/RuleTextTbl";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonRuleWindow extends BaseWindow {

    @property(cc.Label)
    ruleLabel: cc.Label = null;

    @property(cc.Node)
    arrowNode: cc.Node = null;

    private curPage = 0
    private key: string

    onShown(args?: [string]) {
        const [key] = args
        this.key = key
        const tbls = RuleTextHelper.s_instance.getRule(key)
        this.arrowNode.active = tbls.length > 1
        this.ruleLabel.string = tbls[this.curPage].config[0]
    }

    onHide() {

    }

    onRight() {
        const tbls = RuleTextHelper.s_instance.getRule(this.key)
        if (this.curPage < tbls.length - 1) this.curPage++
        this.ruleLabel.string = tbls[this.curPage].config[0]
    }

    onLeft() {
        const tbls = RuleTextHelper.s_instance.getRule(this.key)
        if (this.curPage > 0) this.curPage--
        this.ruleLabel.string = tbls[this.curPage].config[0]
    }

    closeWindow() {
        WindowHelper.s_instance.closeWnd(WindowName.CommonRule);
        RaceWindowHelper.s_instance.closeWnd(WindowName.CommonRule);
    }

}
