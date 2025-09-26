import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceDemandItem extends BaseComp {
    @property(cc.Sprite)
    demandIcon: cc.Sprite = null;

    @property(cc.Label)
    demandLbl: cc.Label = null;

    @property(cc.Label)
    stockLbl: cc.Label = null;

    @property([cc.Color])
    labelColor: cc.Color[] = [];

    public materialId: number;
    private demandCount: number;
    private inited = false;

    init(id: number, count: number) {
        this.inited = true;
        this.materialId = id;
        this.demandCount = count;
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        if (tbl == null) {
            console.error("No Material Id", id);
            this.node.destroy();
            return;
        }
        Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
            this.demandIcon.spriteFrame = sp;
            this.demandIcon.node.scale = 120 / sp.getOriginalSize().height;
        })
        this.refStock();
    }

    @message(RaceEventName.refStorage)
    refStock() {
        if (this.inited) {
            let stock = RaceData.s_instance.getManager("Knapsack").getGoodsById(this.materialId);
            this.demandLbl.string = this.demandCount.toString();
            this.demandLbl.node.color = this.demandCount > stock ? this.labelColor[1] : this.labelColor[0];
            if (this.stockLbl) this.stockLbl.string = numToString.s_instance.getNumString(stock);
        }
    }

    isSatisfy() {
        let stock = RaceData.s_instance.getManager("Knapsack").getGoodsById(this.materialId);
        return stock >= this.demandCount;
    }

    onClick() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceMaterialDetail, null, [this.materialId]);
    }
}