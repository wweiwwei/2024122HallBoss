import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import SkinManager from "../../../DataManager/SkinManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import ToastHelper from "../../../Helper/ToastHelper";
import { LuckySpinshopTbl } from "../../../tblDataManager/LuckySpinshopTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LuckySpinShopListItem extends cc.Component {
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) nameLbl: cc.Label = null;
    @property(cc.Sprite) priceTypeIconSp: cc.Sprite = null;
    @property(cc.Label) priceLbl: cc.Label = null;
    @property(cc.Label) countLbl: cc.Label = null;
    @property(cc.Node) forbidden: cc.Node = null;

    private luckySpinTbl: LuckySpinshopTbl = null;
    init(index: number, luckySpinTbl: LuckySpinshopTbl) {
        console.log("11111:", index, luckySpinTbl);
        this.luckySpinTbl = luckySpinTbl;
        const tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()).filter(i => i.id == luckySpinTbl.RewardId)[0];
        // 拥有全局的皮肤
        Loader.loadRes("resources/Textures/Dialog/FacilityDetail/skin/" + tbl.Image, cc.SpriteFrame, (res) => {
            this.iconSp.spriteFrame = res;
            this.iconSp.node.scale = 0.7;
        });
        this.nameLbl.string = tbl.Name;

        this.priceLbl.string = luckySpinTbl.Price.toString();
        this.countLbl.string = "x" + numToString.s_instance.getNumString(luckySpinTbl.Count);

        this.forbidden.active = SkinManager.s_instance.getAllGlobalSkinItems().filter(i => i.id == luckySpinTbl.RewardId).length > 0;
    }

    @CLICKLOCK(0.5)
    onItemClick() {
        if (this.forbidden.active) return;
        // 扣除
        let isCost = KnapsackManager.s_instance.subGoods(this.luckySpinTbl.costId, this.luckySpinTbl.coin);
        if (isCost) {
            // 没有这个皮肤
            let items = SkinManager.s_instance.getAllGlobalSkinItems();
            if (items.filter(i => i.id == this.luckySpinTbl.RewardId).length <= 0) {
                items.push({ id: this.luckySpinTbl.RewardId });
                SkinManager.s_instance.setAllGlobalSkinItems(items);
            }
            this.forbidden.active = SkinManager.s_instance.getAllGlobalSkinItems().filter(i => i.id == this.luckySpinTbl.RewardId).length > 0;
            ToastHelper.showGoodsReward(this.luckySpinTbl.RewardId, 1);
        }
    }

}
