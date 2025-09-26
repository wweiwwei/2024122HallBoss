import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import RaceData from "../Data/RaceData";
import { RaceOrder } from "../Data/RaceOrderManager";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";
import RaceManufactureItem from "./RaceManufactureItem";

const { ccclass, property } = cc._decorator;
@ccclass
export default class ManufactureList extends BaseComp {
    @property(cc.Prefab)
    manufacturePrefab: cc.Prefab = null;

    @property(cc.Node)
    addNode: cc.Node = null;

    private manufactureItems: RaceManufactureItem[] = [];

    update(dt: number) {
        const lv = RaceData.s_instance.getManager("Player").get("slot");
        if (this.manufactureItems.length < lv) {
            const needCreate = lv - this.manufactureItems.length;
            for (let i = 0; i < needCreate; i++) {
                const node = cc.instantiate(this.manufacturePrefab);
                this.node.addChild(node);
                node.name = this.manufactureItems.length.toString();
                this.manufactureItems.push(node.getComponent(RaceManufactureItem));
                node.zIndex = 100 - this.manufactureItems.length;
            }
            if (this.manufactureItems.length >= GConfig.formula.slotExtendCoin.length) {
                this.addNode.active = false;
                this.node.getComponent(cc.Layout).paddingLeft = 20;
            }
        }
        this.manufactureItems.forEach((item, i) => {
            item.setState(RaceData.s_instance.getManager("Order").getAllOrder()[i]);
        })
    }

    @message(RaceEventName.addOrder)
    addOrderEffect(order: RaceOrder, pos: cc.Vec2) {
        ToastHelper.showMakeEffect(pos, order.formulaId, this.manufactureItems[order.orderId].node.convertToWorldSpaceAR(cc.v2()));
    }

    openAddSlot() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceExtendSlot);
    }

}