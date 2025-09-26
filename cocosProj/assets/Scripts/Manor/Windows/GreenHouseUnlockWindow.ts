import { Item } from "../../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../../Window/WindowName";
import PlotUnlockItem from "../PlotUnlockItem";


const { ccclass, property } = cc._decorator;

@ccclass
export default class GreenHouseUnlockWindow extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) item: cc.Prefab = null;

    private cost: Item[] = null;
    private cb = null
    private isTrue = false;
    onShown(args?: [number, Function]) {
        console.log("haha:PlotUnlockWindow", args);
        const tbl = GTable.getGreenHouseUnlockTblById(args[0])
        this.cost = Item.fromItemArray(tbl.cost);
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
        if (!Item.checkStorage(this.cost)) return ToastHelper.showTip("材料不足");
        if (Item.subItem(this.cost)) {
            this.isTrue = true;
            this.onClose()
        }
    }

    onClose(): void {
        if (this.cb) this.cb(this.isTrue);
        WindowHelper.s_instance.closeWnd(WindowName.GreenHouseUnlockWindow);
    }

    exitHandle() {
        this.onClose();
    }

}
