import { Item } from "../../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import EventName from "../../Config/EventName";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import WindowName from "../../Window/WindowName";
import PlotUnlockItem from "../PlotUnlockItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PlotUnlockWindow extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) item: cc.Prefab = null;

    private cost: Item[] = null;
    private cb = null
    private isTrue = false;
    private cur_id: number;
    onShown(args?: [number, Function]) {
        console.log("haha:PlotUnlockWindow", args);
        const tbl = GTable.getPlantUnlockTblById(args[0])
        this.cur_id = args[0]
        this.cost = Item.fromItemArray(tbl.unlickCondition);
        this.cb = args[1];
        this.cost.forEach(i => {
            let _item = cc.instantiate(this.item);
            _item.parent = this.content;
            _item.getComponent(PlotUnlockItem).init(i.id, i.count);
        })
    }

    onHide() {

    }

    @CLICKLOCK(0.5)
    enterHandle() {
        if (!Item.checkStorage(this.cost)) return ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack);
        if (Item.subItem(this.cost)) {
            Dispatcher.dispatchEvent(EventName.manorBuyLandConfirm, [this.cur_id])
            this.isTrue = true;
            this.onClose()
        }
    }

    onClose(): void {
        if (this.cb) this.cb(this.isTrue);
        WindowHelper.s_instance.closeWnd(WindowName.PlotUnlockWindow);
    }

    exitHandle() {
        this.onClose();
    }

}
