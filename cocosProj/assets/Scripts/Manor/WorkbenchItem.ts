import EventName from "../../Scripts/Config/EventName";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { FlowerTbl } from "../../Scripts/tblDataManager/FlowerTbl";
import Loader from "../../Scripts/Utils/Loader";
import { ManorWareHouseEnum } from "../../Scripts/aaa/GEnum";
import { Item } from "../../Scripts/Entity/Item";
import WorkbenchDialog from "./Windows/WorkbenchDialog";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WorkbenchItem extends cc.Component {
    @property(cc.Sprite) icon: cc.Sprite = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Label) numLabel: cc.Label = null;

    private tbl: FlowerTbl = null;
    private count: number = 0;
    private id: number = null;
    public get getId() { return this.id };
    private index: number = null;
    public get getIndex() { return this.index };

    private ctx: WorkbenchDialog

    init(id: number, index: number, ctx: WorkbenchDialog) {
        this.ctx = ctx
        this.id = id;
        this.index = index;
        this.tbl = ManorManager.s_instance.getTblById(this.id);
        this.nameLabel.string = this.tbl.Name;
        this.count = ManorManager.s_instance.getManorValue(this.tbl.id);

        this.numLabel.string = `x${this.count}`;
        this.nameLabel.node.color = Item.getQualityColor(id);

        Loader.loadRes("Manor/Textures/Icon/plant/" + this.tbl.Img, cc.SpriteFrame, (res) => {
            if (res) this.icon.spriteFrame = res;
        });
    }

    subCount() {
        this.count -= 1;
        this.numLabel.string = `x${this.count}`;
    }

    recoverCount() {
        this.count += 1;
        this.numLabel.string = `x${this.count}`;
    }

    addManorMaterialItem() {
        if (this.count > 0) {
            // this.subCount();
            const isAdd = this.ctx.showManorMaterialItem(this.tbl, this.index, this)
            if (isAdd) this.subCount()
            // Dispatcher.dispatchEvent(EventName.showManorMaterialItem, [this.tbl, this.index, this])
        } else {
            ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack);
        }
    }

    detailsHandle() {
        WindowHelper.s_instance.openWnd("ManorDetailsWindow", null, [ManorWareHouseEnum.FLOWERS, this.id]);
    }

}
