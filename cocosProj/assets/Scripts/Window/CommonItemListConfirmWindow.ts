import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonItemListConfirmWindow extends BaseWindow {
    @property(cc.Node) requireContainer: cc.Node = null;
    @property(cc.Prefab) requireItem: cc.Prefab = null;
    @property(cc.Label) tip: cc.Label = null;
    @property(cc.Label) succTip: cc.Label = null; @property(cc.Label)
    cancelTip: cc.Label = null;

    private succ: Function;
    private cancel: Function;
    private requires: ItemData[] = null;
    onShown(args?: [string, Function?, Function?, string?, string?, ItemData[]?]) {
        if (args) {
            let str = LanguageTool.setLabelString(args[0]);
            this.tip.string = str;
            this.succ = args[1];
            this.cancel = args[2];
            if (args[3]) {
                this.succTip.string = args[3];
            } else {
                this.succTip.string = MultilingualAllCode.Global.common_tip.confirm
            }
            if (args[4]) {
                this.cancelTip.string = args[4];
            } else {
                this.cancelTip.string = MultilingualAllCode.Global.common_tip.cancel;
            }
            if (args[5]) {
                this.requires = args[5];
            }
        }
        this.refreshRequire();
    }
    onHide() {
    }
    refreshRequire() {
        this.requireContainer.removeAllChildren();
        if (this.requires) {
            this.requires.forEach(item => {
                const node = cc.instantiate(this.requireItem);
                this.requireContainer.addChild(node);
                node.getComponent(KnapsackListItem).init(item.id, item.count);
            })
        }
    }

    @CLICKLOCK(1)
    onConfirmBtnClick() {
        if (this.succ) this.succ();
        WindowHelper.s_instance.closeWnd(WindowName.CommonItemListConfirmWindow);
    }
    @CLICKLOCK(1)
    onCancelClick() {
        if (this.cancel) this.cancel();
        WindowHelper.s_instance.closeWnd(WindowName.CommonItemListConfirmWindow);
    }
}
