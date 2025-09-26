import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import GetRewardHelper from "../../../Scripts/Helper/GetRewardHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerRisePackageItem extends BaseComp {

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

    @property(cc.Node)
    itemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    init(item: ItemData) {
        const node = cc.instantiate(this.itemPrefab);
        const itemComp = node.getComponent(KnapsackListItem);
        itemComp.init(item.id, item.count);
        itemComp.hideBg();
        itemComp.hideCount();
        this.itemContainer.addChild(node);
        this.nameLabel.string = GetRewardHelper.GetItemName(item.id);
        this.countLabel.string = `X${GetRewardHelper.GetItemCount(item.id, item.count)}`;
    }

}
