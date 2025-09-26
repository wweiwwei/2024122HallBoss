import PromotionRechargeWeekdayListItem from "../../Scripts/Components/UI/PromotionRechargeWeekdayListItem";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import EventName from "../Config/EventName";
import GameActivity from "../Config/GameActivity";
import GameDataManager from "../DataManager/GameDataManager";
import ChargeManager from "../DataManager/Pack/ChargeManager";
import PlayerManager from "../DataManager/PlayerManager";
import { CLICKLOCK, message } from "../Framework/Decorator";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import { WeekendGiftTbl } from "../tblDataManager/WeekendGiftTbl";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/PromotionRechargeWeekdayWindow")
export default class PromotionRechargeWeekdayWindow extends BaseWindow {
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;

    @property(cc.Label) time: cc.Label = null;

    private cb_close: Function = null

    private promotion: {
        startTime: number,
        endTime: number,
    } = { startTime: 0, endTime: 0 };
    private itemList: PromotionRechargeWeekdayListItem[] = null
    onShown(args?: any[]) {
        this.itemList = new Array()
        let now = GameDataManager.s_instance.getPerformTime();
        this.promotion.endTime = DateTool.getWeekEndingTime(now)
        this.promotion.startTime = this.promotion.endTime - DateTool.OneDay * 2;
        this.updateCurPromotion()
        this.scrollView.scrollToTop()
        this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER, 0);
    }
    @message(EventName.refPromotionRechargeWeekday)
    updateCurPromotion() {
        console.log("test- EventName.refPromotionRechargeWeekday")
        let now = GameDataManager.s_instance.getPerformTime();
        let week = DateTool.getWeekCountFromGMT(now)
        let PromotionRechargeWeekday = PlayerManager.s_instance.getPromotionRechargeWeekDay();
        let chargeRecord = PromotionRechargeWeekday[week]
        let Recharge = chargeRecord || []

        // let items = GameActivity.PromotionRechargeWeekDay.filter(item => {
        //     return item.id === 2116 ? (lv < 8 ? false : true) : true
        // })
        // items.forEach((item, idx) => {
        //     if (!this.itemList[idx]) {
        //         let nd = cc.instantiate(this.itemPrefab)
        //         nd.parent = this.content;
        //         this.itemList[idx] = nd.getComponent(PromotionRechargeWeekdayListItem)
        //     }
        // let tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(item.id);
        //     let isCharge = Recharge.includes(item.id)
        //     this.itemList[idx].init({ tbl: tbl, isCharge: isCharge, call_back: this.onChargeBtnclick.bind(this) })
        // })

        const tbls: WeekendGiftTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllWeekendGiftTbl());
        let index = 0
        let lv = PlayerManager.s_instance.getLevel()
        tbls.forEach(tbl => {
            if (!this.itemList[index]) {
                const item = cc.instantiate(this.itemPrefab);
                let prwl: PromotionRechargeWeekdayListItem = item.getComponent(PromotionRechargeWeekdayListItem)
                this.itemList.push(prwl)
                item.parent = this.content;
            }

            if (lv < tbl.unlock) {
                this.itemList[index].node.active = false
            }
            else {
                let chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.packageId);
                let isCharge = false
                if (Recharge.filter(id => { return id == tbl.id }).length < tbl.Limit) {
                    isCharge = false
                }
                else {
                    isCharge = Recharge.includes(tbl.id)
                }
                let data = { weekendGiftTbl: tbl, tbl: chargeTbl, isCharge: isCharge, haveNum: Recharge.filter(id => { return id == tbl.id }).length, call_back: this.onChargeBtnclick.bind(this) }
                this.itemList[index].init(data);

                if (tbl.id == 52004) {
                    this.itemList[index].node.active = lv < 8 ? false : true
                }
            }
            index++
        })
    }
    updateTime() {
        let now = GameDataManager.s_instance.getDateNow();
        if (now < this.promotion.endTime) {
            this.time.string = `${MultilingualAllCode.EmailListItem.text1} ??value1==${DateTool.formatToDDHHMM(this.promotion.endTime - now)}`
        }
        else {
            // this.updateCurPromotion()
        }
    }
    onHide() {
        this.onCloseBtnClicked(null, 'PromotionRechargeWeekday');
    }
    @CLICKLOCK(2)
    onChargeBtnclick(chargeId: number) {
        console.log("onChargeBtnclick")
        PlayerManager.s_instance.PromotionRechargeWeekDay(chargeId)
    }

    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'PromotionRechargeWeekdayWindow')
        }
    }
}

