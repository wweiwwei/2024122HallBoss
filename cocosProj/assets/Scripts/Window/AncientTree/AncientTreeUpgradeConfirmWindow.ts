import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDef from "../../../Scripts/Config/GameDef";
import AncientTreeManager from "../../../Scripts/DataManager/AncientTree/AncientTreeManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class AncientTreeUpgradeConfirmWindow extends BaseWindow {

    @property(cc.Node)
    requireContainer: cc.Node = null;

    @property(cc.Prefab)
    requireItem: cc.Prefab = null;

    onShown() {
        this.refreshUpgradeRequire();
    }

    onHide() {

    }

    refresh() {

    }

    @message(EventName.AncientTreeLevelUp)
    refreshUpgradeRequire() {
        const levelTbl = AncientTreeManager.s_instance.getCurrentLevelTbl();
        this.requireContainer.removeAllChildren();
        const items = ItemDataHelper.formatItemsFromList(levelTbl.require);
        if (levelTbl.dewRequire > 0) {
            items.push({ id: GameDef.DewId, count: levelTbl.dewRequire });
        }
        items.forEach(item => {
            const node = cc.instantiate(this.requireItem);
            this.requireContainer.addChild(node);
            node.getComponent(KnapsackListItem).init(item.id, item.count);
        })
    }

    @CLICKLOCK(0.2, false)
    onConfirmBtnClick() {
        AncientTreeManager.s_instance.starUp();
    }

    onCancelClick() {
        WindowHelper.s_instance.closeWnd(WindowName.AncientTreeUpgradeConfirmWindow);
    }

}
