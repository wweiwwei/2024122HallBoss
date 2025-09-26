import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import ChargeManager from "../../../Scripts/DataManager/Pack/ChargeManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { NewPlayerPackageTbl } from "../../../Scripts/tblDataManager/NewPlayerPackageTbl";
import Loader from "../../../Scripts/Utils/Loader";
import GameDef from "../../Config/GameDef";
import DataHelper from "../../Helper/DataHelper";
import { ChargeTbl } from "../../tblDataManager/ChargeTbl";
import { NewBagGiftTbl } from "../../tblDataManager/NewBagGiftTbl";
import numToString from "../../Utils/numToString";

const { ccclass, property } = cc._decorator;
export enum NewPlayerPackageItemType {
    /**已购买一次 */
    recv = 0,//-1已购买一次
    /**未购买 */
    buy = 1,//未购买0
    /**拥有 */
    has = 2,//拥有1 
}
@ccclass
export default class NewPlayerPackageItem extends BaseComp {

    @property(cc.Node) itemList: cc.Node[] = [];
    @property(cc.Label) itemsName: cc.Label = null;
    @property(cc.Node) addSprite: cc.Node = null;
    @property(cc.Label) originPrice: cc.Label = null;
    @property(cc.Label) nowPrice: cc.Label = null;
    @property(cc.Label) chargeTip: cc.Label = null;
    @property(cc.Button) chargeBtn: cc.Button = null;
    // @property(cc.Node) itemNode: cc.Button = null;
    @property(cc.Node) employeeDetail: cc.Node = null;

    private chargeId: number = -1;
    private call_back: Function = null
    private tbl: NewBagGiftTbl = null

    init(args: { tbl: NewBagGiftTbl, chargeTbl: ChargeTbl, call_back: Function }) {
        this.tbl = args.tbl
        if (args.tbl.showDescribes) {
            this.employeeDetail.active = true
        }
        this.chargeId = args.chargeTbl.id
        this.call_back = args.call_back

        let hasBuyNewPlayerPackage = ChargeManager.s_instance.getData().hasBuyNewPlayerPackage

        let isCharge = false
        if (args.tbl.img) {
            isCharge = hasBuyNewPlayerPackage.includes(args.tbl.packageId)
        }
        if (!isCharge)
            isCharge = hasBuyNewPlayerPackage.includes(args.tbl.id)
        this.originPrice.string = args.chargeTbl.PriceLabel//`${LanguageTool.getCurrencyUnit()}${args.chargeTbl.originPrice}`;
        // this.nowPrice.string = args.chargeTbl.PriceLabel;
        this.chargeBtn.interactable = !isCharge
        // this.chargeTip.string = `每日限购(${isCharge ? 0 : 1}/1)`
        this.chargeTip.node.active = false
        this.itemList.forEach(item => item.active = false)
        const items = ItemDataHelper.formatItemsFromList(args.tbl.reward);

        items.forEach((item, idx) => {
            if (this.itemList[idx]) {
                if (args.tbl.img) {
                    if (idx == 0) {
                        this.itemList[idx].active = true
                        this.itemList[idx].getChildByName('count').getComponent(cc.Label).string = `x${1}`;
                        Loader.loadRes(GameDef.NewPlayerPackageDir + args.tbl.img, cc.SpriteFrame, (img: cc.SpriteFrame) => {
                            this.itemList[idx].getComponent(cc.Sprite).spriteFrame = img
                        });
                    }
                    return
                }

                // let itemTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(item.id)
                this.itemList[idx].getChildByName('count').getComponent(cc.Label).string = `x${numToString.s_instance.getNumString(item.count)}`;
                this.itemList[idx].active = true;

                Loader.loadMaterialImgById(item.id, (img: cc.SpriteFrame) => {
                    this.itemList[idx].getComponent(cc.Sprite).spriteFrame = img
                })

            }
        })
        if (!args.tbl.img) {
            this.addSprite.active = items.length > 1;
        }
        else {
            this.addSprite.active = false
        }
        this.itemsName.string = args.tbl.text
    }

    @CLICKLOCK(2)
    onChargeBtnclick() {
        if (this.call_back) {
            this.call_back(this.chargeId)
        }
    }

    onEmployeeDetail() {
        if (this.tbl.showDescribes) {
            WindowHelper.s_instance.openWnd("EmployerDetailWindow", null, [{ empId: Number(this.tbl.showDescribes), tbl: this.tbl }]);
        }
    }

}


