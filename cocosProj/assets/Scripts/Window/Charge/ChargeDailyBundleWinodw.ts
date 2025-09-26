import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper, ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import ChargeManager from "../../../Scripts/DataManager/Pack/ChargeManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { ChargeTbl } from "../../../Scripts/tblDataManager/ChargeTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import Loader from "../../../Scripts/Utils/Loader";
import { DayBagGiftTbl } from "../../tblDataManager/DayBagGiftTbl";
import ChargeDailyBundleItem from "./ChargeDailyBundleItem";

const { ccclass, property } = cc._decorator;

@ccclass//ChargeDailyBundleWindow
export default class ChargeDailyBundleWinodw extends BaseWindow {

    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;

    private cb_close: Function = null
    private itemList: Array<ChargeDailyBundleItem> = null

    onShown(args?: any[]) {
        this.itemList = new Array()
        this.scrollView.scrollToTop()

        this.refreshBtn()
    }

    @CLICKLOCK(0.5)//为购买
    onChargeBtnclick(chargeId: number) {
        PlayerManager.s_instance.chargeDiamond(chargeId)
    }

    onHide() {

    }

    @message(EventName.refChargeDailyBundle)
    refreshBtn() {
        // console.log("test- EventName.refChargeDailyBundle")
        const tbls: DayBagGiftTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllDayBagGiftTbl());
        let index = 0
        let lv = PlayerManager.s_instance.getLevel()
        tbls.forEach(tbl => {
            if (!this.itemList[index]) {
                const item = cc.instantiate(this.itemPrefab);
                let prwl: ChargeDailyBundleItem = item.getComponent(ChargeDailyBundleItem)
                this.itemList.push(prwl)
                item.parent = this.content;
            }
            if (lv < tbl.unlock) {
                this.itemList[index].node.active = false
            }
            else {
                let chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.packageId);
                let data = { tbl: chargeTbl, call_back: this.onChargeBtnclick.bind(this), dayBagGiftTbl: tbl }
                console.log("chargeTbl =", chargeTbl)
                this.itemList[index].init(data);
            }

            index++
        })
        console.log("tbls =", tbls)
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
