import { ItemData } from "../../DataManager/NewBossOrderManager";
import BaseComp from "../../Framework/UI/BaseComp";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RankRewardListItem extends BaseComp {
    @property([cc.Node]) starNodes: cc.Node[] = [];
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) knapsackListItemPrefab: cc.Prefab = null;
    @property(cc.Node) knapsackListItemNode: cc.Node = null;

    private knapsackListItem: KnapsackListItem[] = [];
    init(args: { rank: number[], items: ItemData[] }) {

        this.knapsackListItem.forEach(item => item.node.active = false)
        args.items.forEach((item, idx) => {
            if (!this.knapsackListItem[idx]) {
                let nd = cc.instantiate(this.knapsackListItemNode)
                nd.active = true
                let comp = nd.getComponent(KnapsackListItem)
                this.knapsackListItem[idx] = comp
                nd.parent = this.content
            }
            this.knapsackListItem[idx].node.active = true
            this.knapsackListItem[idx].init(item.id, item.count)
        })
        this.title.node.active = true
        if (args.rank[1] < 0) {
            this.title.string = `${args.rank[0]}+`
        } else {
            this.title.string = `${args.rank[0]}\n|\n${args.rank[1]}`
        }
    }
}
