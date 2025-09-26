import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { Item } from "../../Scripts/Entity/Item";
import numToString from "../../Scripts/Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PlotUnlockItem extends cc.Component {
    @property(cc.Label) countlabel: cc.Label = null;
    @property(cc.Node) item: cc.Node = null;

    init(id: number, costNumber: number) {
        let useCount = Item.getStorage(id);
        this.countlabel.string = `${numToString.s_instance.getNumString(costNumber)}`;
        if (useCount < costNumber) {
            this.countlabel.node.color = cc.Color.RED;
        } else {
            this.countlabel.node.color = cc.Color.WHITE;
        }
        this.item.getComponent(KnapsackListItem).init(id, useCount);
    }

}
