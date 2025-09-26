import EventName from "../../../Config/EventName";
import OrderManager, { Order } from "../../../DataManager/OrderManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import ManufactureItem from "./ManufactureItem";
const { ccclass, property } = cc._decorator;
@ccclass
export default class ManufactureList extends BaseComp {
    @property(cc.Prefab)
    manufacturePrefab: cc.Prefab = null;

    @property(cc.Node)
    addNode: cc.Node = null;

    private manufactureItems: ManufactureItem[] = [];

    update(dt: number) {
        const lv = PlayerManager.s_instance.getSlotLevel();
        if (this.manufactureItems.length < lv) {
            const needCreate = lv - this.manufactureItems.length;
            for (let i = 0; i < needCreate; i++) {
                const node = cc.instantiate(this.manufacturePrefab);
                this.node.addChild(node);
                node.name = this.manufactureItems.length.toString();
                this.manufactureItems.push(node.getComponent(ManufactureItem));
                node.zIndex = 100 - this.manufactureItems.length;
            }
            if (this.manufactureItems.length >= GConfig.formula.slotExtendCoin.length) {
                this.addNode.active = false;
                this.node.getComponent(cc.Layout).paddingLeft = 20;
            }
        }
        this.manufactureItems.forEach((item, i) => {
            item.setState(OrderManager.s_instance.getAllOrder()[i]);
        })
    }

    @message(EventName.addOrder)
    addOrderEffect(order: Order, pos: cc.Vec2) {
        ToastHelper.showMakeEffect(pos, order.formulaId, this.manufactureItems[order.orderId].node.convertToWorldSpaceAR(cc.v2()));
    }

    openAddSlot() {
        WindowHelper.s_instance.openWnd("ExtendSlot");
    }

}