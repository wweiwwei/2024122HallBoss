import { ItemData } from "../../DataManager/NewBossOrderManager";
import BaseComp from "../../Framework/UI/BaseComp";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class KnapsackListGroup extends BaseComp {
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Node) content: cc.Node = null;

    @property(cc.Prefab) knapsackListItemPrefab: cc.Prefab = null;
    @property(cc.Node) knapsackListItemNode: cc.Node = null;
    private knapsackListItem: KnapsackListItem[] = [];
    public Lv: number = 0;
    init(args: { items: ItemData[], bCheck?: boolean, lv: number }) {
        this.Lv = args.lv
        this.title.string = `通关${this.Lv}层奖励`
        this.knapsackListItem.forEach(item => item.node.active = false)
        args.items.forEach((item, idx) => {
            if (!this.knapsackListItem[idx]) {
                let nd = cc.instantiate(this.knapsackListItemNode)
                nd.active = true
                let comp = nd.getComponent(KnapsackListItem)
                this.knapsackListItem[idx] = comp
                nd.parent = this.content
            }
            this.knapsackListItem[idx].init(item.id, item.count)
            this.knapsackListItem[idx].setCheckState(args.bCheck)
            this.knapsackListItem[idx].node.active = true
        })
    }
    setCheckState(state: boolean) {
        this.knapsackListItem.forEach(item => {
            item.setCheckState(state);
        })
    }
    onclick() {

    }
}
