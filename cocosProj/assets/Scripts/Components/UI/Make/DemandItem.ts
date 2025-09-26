import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Comps/Common/DemandItem')
export default class DemandItem extends BaseComp {
    @property(cc.Sprite) demandIcon: cc.Sprite = null;
    @property(cc.Label) demandLbl: cc.Label = null;
    @property(cc.Label) stockLbl: cc.Label = null;
    @property(cc.Label) itemNameLbl: cc.Label = null;
    @property([cc.Color]) labelColor: cc.Color[] = [];

    public materialId: number;
    private demandCount: number;
    private itemName?: string;
    private inited = false;

    init(id: number, count: number, name?: string) {
        this.inited = true;
        this.materialId = id;
        this.demandCount = count;
        this.itemName = name
        console.log("init id =", id)
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        console.log("init tbl =", tbl)
        if (tbl == null) {
            console.error("No Material Id", id);
            this.node.destroy();
            return;
        }
        if (this.demandIcon)
            Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
                this.demandIcon.spriteFrame = sp;
                this.demandIcon.node.scale = 120 / sp.getOriginalSize().height;
            })
        this.refStock();
    }

    @message(EventName.refStorage)
    refStock() {
        if (this.inited) {
            let stock = KnapsackManager.s_instance.getGoodsById(this.materialId);
            if (this.demandLbl) {
                this.demandLbl.string = this.demandCount.toString();
                if (this.labelColor)
                    this.demandLbl.node.color = this.demandCount > stock ? this.labelColor[1] : this.labelColor[0];
            }
            if (this.stockLbl) this.stockLbl.string = numToString.s_instance.getNumString(stock);
            if (this.itemNameLbl) {
                this.itemNameLbl.string = this.itemName || ""
            }
        }
    }

    isSatisfy() {
        let stock = KnapsackManager.s_instance.getGoodsById(this.materialId);
        return stock >= this.demandCount;
    }

    onClick() {
        WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.materialId]);
    }
}