import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonSelectItem extends BaseComp {

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    selectedNode: cc.Node = null;

    @property(cc.Button)
    selectButton: cc.Button = null;

    private cb: () => boolean;

    setData(itemData: ItemData, cb: () => boolean, onlyPreview: boolean) {
        const item = cc.instantiate(this.itemPrefab);
        item.getComponent(KnapsackListItem).init(itemData.id, itemData.count);
        item.parent = this.ItemContainer;
        this.selectedNode.active = false;
        this.cb = cb;
        this.selectButton.interactable = !onlyPreview;
    }

    @CLICKLOCK(0.1, false)
    handleClick() {
        this.selectedNode.active = this.cb();
    }

}
