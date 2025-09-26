import GameDataManager from "../../DataManager/GameDataManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import ChargeManager from "../../DataManager/Pack/ChargeManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import { ChargeTbl } from "../../tblDataManager/ChargeTbl";
import { WeekendGiftTbl } from "../../tblDataManager/WeekendGiftTbl";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";

const { ccclass, property, menu } = cc._decorator;
export enum PromotionRechargeWeekdayItemType {
    /**已购买一次 */
    recv = 0,//-1已购买一次
    /**未购买 */
    buy = 1,//未购买0
    /**拥有 */
    has = 2,//拥有1 
}
@ccclass
@menu('Comps/PromotionRechargeWeekdayListItem')
export default class PromotionRechargeWeekdayListItem extends BaseComp {

    @property(cc.Node) itemList: cc.Node[] = [];
    @property(cc.Label) itemsName: cc.Label = null;
    // @property(cc.Label) banneritemsName: cc.Label = null;
    @property(cc.Node) addSprite: cc.Node = null;
    @property(cc.Label) originPrice: cc.Label = null;
    @property(cc.Label) nowPrice: cc.Label = null;
    @property(cc.Label) chargeTip: cc.Label = null;
    @property(cc.Button) chargeBtn: cc.Button = null;

    private chargeId: number = -1;
    private call_back: Function = null
    init(args: { weekendGiftTbl: WeekendGiftTbl, tbl: ChargeTbl, isCharge: boolean, haveNum: number, call_back: Function }) {
        // console.log("args.tbl =", args.tbl)
        this.chargeId = args.tbl.id
        this.call_back = args.call_back
        this.originPrice.string = args.tbl.PriceLabel//`${LanguageTool.getCurrencyUnit()}${args.tbl.originPrice}`;
        // this.nowPrice.string = args.tbl.PriceLabel;
        this.chargeBtn.interactable = !args.isCharge
        let chargeNum = args.weekendGiftTbl.Limit - args.haveNum
        this.chargeTip.string = `每周限购(${chargeNum}/${args.weekendGiftTbl.Limit})`
        this.itemList.forEach(item => item.active = false)
        const items = ItemDataHelper.formatItemsFromList(args.tbl.Material);
        let itemNames: string[] = []
        items.forEach((item, idx) => {
            if (this.itemList[idx]) {
                let itemTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(item.id)
                itemNames.push(itemTbl.Name)
                this.itemList[idx].getChildByName('count').getComponent(cc.Label).string = `x${numToString.s_instance.getNumString(item.count)}`;
                this.itemList[idx].active = true;
                Loader.loadMaterialImgById(item.id, (img: cc.SpriteFrame) => {
                    this.itemList[idx].getComponent(cc.Sprite).spriteFrame = img
                })
            }
        })
        this.addSprite.active = items.length > 1;
        this.itemsName.string = args.tbl.text1//itemNames.join('+')
        // this.banneritemsName.string = args.tbl.desc
    }
    @CLICKLOCK(2)
    onChargeBtnclick() {
        if (this.call_back) {
            this.call_back(this.chargeId)
        }
    }
}
