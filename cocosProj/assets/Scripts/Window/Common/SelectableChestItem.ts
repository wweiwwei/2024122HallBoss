import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import GetRewardHelper from "../../../Scripts/Helper/GetRewardHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SelectableChestItem extends BaseComp {

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    selectedNode: cc.Node = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    private cb: () => boolean;

    private item: KnapsackListItem;

    setData(itemData: ItemData, cb: () => boolean) {
        this.nameLabel.string = GetRewardHelper.GetItemName(itemData.id, itemData.count);
        const item = cc.instantiate(this.itemPrefab);
        this.item = item.getComponent(KnapsackListItem);
        this.item.init(itemData.id, itemData.count);
        item.parent = this.ItemContainer;
        this.selectedNode.active = false;
        this.cb = cb;
    }

    // updateCount(itemData: ItemData) {
    //     this.item.init(itemData.id, itemData.count);
    // }

    handleClick() {
        this.selectedNode.active = this.cb();
    }

}
