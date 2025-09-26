import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import { FundGetState } from "../../../Scripts/DataManager/Pack/FundHelper";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonFundKnapsackListItem extends BaseComp {

    @property(cc.Node)
    redDot: cc.Node = null;

    @property(cc.Node)
    finishNode: cc.Node = null;

    @property(cc.Node)
    itemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    private clickFunc: Function = null;

    init(itemData: ItemData, clickFunc: Function) {
        this.clickFunc = clickFunc;
        const itemNode = cc.instantiate(this.itemPrefab);
        itemNode.getComponent(KnapsackListItem).init(itemData.id, itemData.count);
        itemNode.getComponent(cc.Button).enabled = false;
        this.itemContainer.addChild(itemNode);
    }

    setGetState(state: FundGetState) {
        this.redDot.active = state === FundGetState.CanGet;
        this.finishNode.active = state === FundGetState.HasGet;
    }

    @CLICKLOCK(1, false)
    onClick() {
        if (this.clickFunc) this.clickFunc();
    }

}
