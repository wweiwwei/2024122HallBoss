import GameDataManager from "../../DataManager/GameDataManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import ChargeManager from "../../DataManager/Pack/ChargeManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import { ChargeTbl } from "../../tblDataManager/ChargeTbl";
import { DayBagGiftTbl } from "../../tblDataManager/DayBagGiftTbl";

const { ccclass, property, menu } = cc._decorator;
// export enum ChargeDailyBundleItemType {
//     /**已购买一次 */
//     recv = 0,//-1已购买一次
//     /**未购买 */
//     buy = 1,//未购买0
//     /**拥有 */
//     has = 2,//拥有1 
// }
@ccclass
@menu('Comps/ChargeDailyBundleItem')
export default class ChargeDailyBundleItem extends BaseComp {

    @property(cc.Node) itemList: cc.Node[] = [];
    @property(cc.Label) itemsName: cc.Label = null;
    // @property(cc.Label) banneritemsName: cc.Label = null;
    @property(cc.Node) addSprite: cc.Node = null;
    @property(cc.Label) originPrice: cc.Label = null;
    @property(cc.Label) nowPrice: cc.Label = null;
    @property(cc.Label) chargeTip: cc.Label = null;
    @property(cc.Button) chargeBtn: cc.Button = null;

    // init(args: { tbl: ChargeTbl, isCharge: boolean, call_back: Function }) {
    //     // console.log("args.tbl =", args.tbl)
    //     this.chargeId = args.tbl.id
    //     this.call_back = args.call_back

    //     this.originPrice.string = `${LanguageTool.getCurrencyUnit()}${args.tbl.originPrice}`;
    //     this.nowPrice.string = args.tbl.PriceLabel;
    //     this.chargeBtn.interactable = !args.isCharge
    //     this.chargeTip.string = `每周限购(${args.isCharge ? 0 : 1}/1)`
    //     this.itemList.forEach(item => item.active = false)
    //     const items = ItemDataHelper.formatItemsFromList(args.tbl.Material);
    //     let itemNames: string[] = []
    //     items.forEach((item, idx) => {
    //         if (this.itemList[idx]) {
    //             let itemTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(item.id)
    //             itemNames.push(itemTbl.Name)
    //             this.itemList[idx].getChildByName('count').getComponent(cc.Label).string = `x${numToString.s_instance.getNumString(item.count)}`;
    //             this.itemList[idx].active = true;
    //             Loader.loadMaterialImgById(item.id, (img: cc.SpriteFrame) => {
    //                 this.itemList[idx].getComponent(cc.Sprite).spriteFrame = img
    //             })
    //         }
    //     })
    //     this.addSprite.active = items.length > 1;
    //     this.itemsName.string = itemNames.join('+')
    //     this.banneritemsName.string = args.tbl.desc
    // }


    // @property(cc.Node) itemList: cc.Node[] = [];
    // // @property(cc.Label) itemsName: cc.Label = null;
    // @property(cc.Label) banneritemsName: cc.Label = null;
    // @property(cc.Label) price: cc.Label = null;
    // @property(cc.Button) chargeBtn: cc.Button = null;

    // @property(cc.SpriteFrame)
    // itemNodeSp: cc.SpriteFrame = null

    // private itmeLabelArr = ['gkey_3179', '', 'gkey_3963']

    // private itmeType: ChargeDailyBundleItemType = ChargeDailyBundleItemType.buy

    private chargeId: number = -1;
    private call_back: Function = null
    init(args: { tbl: ChargeTbl, call_back: Function, dayBagGiftTbl: DayBagGiftTbl }) {
        const data = ChargeManager.s_instance.getDailyBundleData();
        //初始数据

        console.log("isCharge =", data.includes(args.dayBagGiftTbl.id))
        // console.log("tbl.id =", args.tbl.id)
        // console.log("getDailyData =", data)
        let isCharge = false
        if (ChargeManager.s_instance.getDayBagGiftPurchaseRecord(args.dayBagGiftTbl.id) < args.dayBagGiftTbl.Limit) {
            isCharge = false
        }
        else {
            isCharge = data.includes(args.dayBagGiftTbl.id)
        }

        // console.log("isCharge =", isCharge)
        this.chargeId = args.tbl.id
        this.call_back = args.call_back
        this.originPrice.string = args.tbl.PriceLabel//`${LanguageTool.getCurrencyUnit()}${args.tbl.originPrice}`;
        // this.nowPrice.string = args.tbl.PriceLabel;
        this.chargeBtn.interactable = !isCharge
        let chargeNum = args.dayBagGiftTbl.Limit - ChargeManager.s_instance.getDayBagGiftPurchaseRecord(args.dayBagGiftTbl.id)
        this.chargeTip.string = `每日限购(${chargeNum}/${args.dayBagGiftTbl.Limit})`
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

        // // this.itmeLabelArr[1] = args.tbl.PriceLabel;
        // this.price.string = args.tbl.PriceLabel;
        // // this.chargeBtn.interactable = !args.isCharge
        // this.itemList.forEach(item => item.active = false)
        // const items = ItemDataHelper.formatItemsFromList(args.tbl.Material);
        // let itemNames: string[] = []
        // items.forEach((item, idx) => {
        //     if (this.itemList[idx]) {
        //         let itemTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(item.id)
        //         itemNames.push(itemTbl.Name)
        //         this.itemList[idx].getChildByName('count').getComponent(cc.Label).string = `x${numToString.s_instance.getNumString(item.count)}`;
        //         this.itemList[idx].active = true;
        //         Loader.loadMaterialImgById(item.id, (img: cc.SpriteFrame) => {
        //             this.itemList[idx].getComponent(cc.Sprite).spriteFrame = img
        //         })
        //     }
        // })
        // // this.addSprite.active = items.length > 1;
        // // this.itemsName.string = itemNames.join('+')
        // this.banneritemsName.string = args.tbl.desc

        // const data = ChargeManager.s_instance.getDailyBundleData();
        // const isnowSeven = ChargeManager.s_instance.isNowSevenDay()
        // if (isnowSeven) {
        //     let recv = ChargeManager.s_instance.getCurdayRecv()
        //     if (recv.includes(this.chargeId)) {
        //         this.itmeType = ChargeDailyBundleItemType.has;
        //     }
        //     else {
        //         this.itmeType = ChargeDailyBundleItemType.recv;
        //     }
        // }
        // else if (data.includes(this.chargeId)) {
        //     this.itmeType = ChargeDailyBundleItemType.has;
        // }
        // else {
        //     this.itmeType = ChargeDailyBundleItemType.buy;
        // }
        // this.price.string = this.itmeLabelArr[this.itmeType]

        // if (this.itmeType == ChargeDailyBundleItemType.recv) {
        //     this.chargeBtn
        //         .getComponent(cc.Sprite)
        //         .setMaterial(0, this.btnMaterial[1]);
        // }
        // else {
        //     this.chargeBtn
        //         .getComponent(cc.Sprite)
        //         .setMaterial(0, this.btnMaterial[0]);
        // }

    }

    @CLICKLOCK(2)
    onChargeBtnclick() {
        if (this.call_back) {
            this.call_back(this.chargeId)
        }
    }
}