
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
export default class AncientTreeWaterConfirmWindow extends BaseWindow {

    @property(cc.Node)
    requireContainer: cc.Node = null;

    @property(cc.Prefab)
    requireItem: cc.Prefab = null;

    @property(cc.Label)
    remainLabel: cc.Label = null;

    onShown() {
        const lvTbl = AncientTreeManager.s_instance.getCurrentLevelTbl();
        const cost = ItemDataHelper.formatItemsFromList(lvTbl.waterCost);
        cost.forEach(data => {
            const node = cc.instantiate(this.requireItem);
            node.getComponent(KnapsackListItem).init(data.id, data.count);
            this.requireContainer.addChild(node);
        })
        this.refresh();
    }

    onHide() {

    }

    @message(EventName.AncientTreeRefreshWatering)
    refresh() {
        const hasWater = AncientTreeManager.s_instance.getTodayhasWatering();
        this.remainLabel.string = LanguageTool.paramAppend(MultilingualAllCode.AncientTreeWindow.text1, [`${GameDef.AncientTreeDailyWaterLimit - hasWater}`]);
    }

    @CLICKLOCK(0.2, false)
    onConfirmBtnClick() {
        AncientTreeManager.s_instance.dailyWatering();
    }

    onCancelClick() {
        WindowHelper.s_instance.closeWnd(WindowName.AncientTreeWaterConfirmWindow);
    }

}
