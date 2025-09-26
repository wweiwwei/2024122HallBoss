import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonRewardPreviewWindow extends BaseWindow {

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Button)
    confirmBtn: cc.Button = null;

    @property(cc.Layout)
    layout: cc.Layout = null;

    private data: CommonRewardPreviewWindowData;

    onShown(args: [CommonRewardPreviewWindowData]) {
        this.data = args[0];
        this.confirmBtn.interactable = this.data.canGet;
        if (this.data.items.length < 4) {
            this.layout.type = cc.Layout.Type.HORIZONTAL;
        }
        this.data.items.forEach(data => {
            const itemNode = cc.instantiate(this.itemPrefab);
            this.rewardContainer.addChild(itemNode);
            itemNode.getComponent(KnapsackListItem).init(data.id, data.count);
        })
    }

    onHide() {

    }

    @CLICKLOCK(0.5, false)
    handleConfirm() {
        WindowHelper.s_instance.closeWnd(WindowName.CommonRewardPreviewWindow);
        if (this.data.obtainCb) this.data.obtainCb();
    }

}
// 注意该窗口是不会处理物品获取逻辑的，需要在点击领取的回调中处理
export type CommonRewardPreviewWindowData = {
    items: ItemData[],
    canGet: boolean,
    obtainCb: () => void,
}
