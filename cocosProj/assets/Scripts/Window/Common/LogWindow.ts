import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import BaseWindow from "../../Framework/UI/BaseWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LogWindow extends BaseWindow {

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Node)
    itemPrefab: cc.Node = null;

    onShown(args?: [string[]]) {
        const log = args[0]
        log.forEach(l => {
            const n = cc.instantiate(this.itemPrefab)
            n.getComponent(cc.Label).string = l
            this.ItemContainer.addChild(n)
        })
        this.itemPrefab.active = false
    }

    onHide() {

    }

}
