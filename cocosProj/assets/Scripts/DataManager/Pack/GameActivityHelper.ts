
import PlayerInfoNetWorkHelper from "../../Helper/PlayerInfoNetWorkHelper";
import MainUI from "../../Scenes/MainUI";
import MarSDK from "../../SdkWrapper/MarSDK";
import QijieSDK from "../../SdkWrapper/QijieSDK";
import DateTool from "../../Utils/DateTool";
import CumulativeRechargeManager from "../CumulativeRechargeManager";
import GameDataManager from "../GameDataManager";
import MissionManager, { MissionType } from "../MissionManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
import WheelSurfManager from "../WheelSurfManager";

export default class GameActivityHelper {
    private static _instance: GameActivityHelper;

    public static get s_instance(): GameActivityHelper {
        if (!GameActivityHelper._instance) {
            GameActivityHelper._instance = new GameActivityHelper();
        }
        return GameActivityHelper._instance;
    }

    private orderList: { orderId: string, time: number, itemId: number }[] = [];
    private cdKeyList: { time: number, price: number }[] = [];
    private totalPay: number = 0;

    refreshInfo(cb?: Function) {
        PlayerInfoNetWorkHelper.getOrderList().then(info => {
            this.orderList = info.data;
            this.totalPay = info.total;
            this.cdKeyList = info.cdKey;
            // 测试，用于自己生成订单序列
            // this.orderList = [2002, 2003, 2004, 2005].map(item => { return { orderId: "test", time: Date.now(), itemId: item } })
            console.log("更新了玩家充值信息,当前订单列表", this.orderList);
            console.log("更新了玩家充值信息,当前充值总额", this.totalPay);
            MissionManager.s_instance.updateMissionProgress(MissionType.TOTAL_PAY, 0, 0);
            this.checkShowFun();
            WheelSurfManager.s_instance.isRestore();
            CumulativeRechargeManager.s_instance.checkTreasuryCount();
            if (!PlayerManager.s_instance.get("isRecharge") && (info.data.some(o => o.time > 1689833953000) || info.cdKey.some(o => o.time > 1689833953000 && o.price > 0))) {
                // 充值过了
                PlayerManager.s_instance.set("isRecharge", true)
                let nowTime = GameDataManager.s_instance.getDateNow();
                // 记录充值时间
                PlayerManager.s_instance.set("RechargeTime", nowTime - DateTool.getDayTime(nowTime));
            }
            if (cb) cb();
        }).catch(() => { console.log("获取充值信息失败") })
    }

    // 获取玩家的订单数量
    getOrderCount() {
        return this.orderList.length;
    }

    //获取玩家购买的额度
    getPlayerMoney() {
        return GSDK instanceof QijieSDK? this.totalPay : this.totalPay * 100;
    }

    // 今日充值总额
    getTodayCharge() {
        const time = GameDataManager.s_instance.getDateNow();
        const startTime = DateTool.getTodayStartTime(time);
        let today = this.orderList.filter(o => {
            const offest = o.time - startTime
            return offest >= 0 && offest < DateTool.OneDay
        })
            .map(o => {
                const tbl = GTable.getChargeTblById(o.itemId);
                return tbl.Price * 0.01;
            }).reduce((a, b) => a + b, 0);
        const todayCdKey = this.cdKeyList.filter(o => {
            const offest = o.time - startTime
            return offest >= 0 && offest < DateTool.OneDay
        })
            .map(o => {
                return o.price;
            }).reduce((a, b) => a + b, 0);
        today += todayCdKey;
        console.log("今日充值", today)
        return today;
    }

    //玩家买过多少次这个系列的礼包
    getHasBuyCount(id: number) {
        return this.orderList.filter(info => info.itemId === id).length;
    }

    getOrderList() {
        return this.orderList;
    }

    checkShowFun() {
        if (!PropertyManager.s_instance.get("isShowPlayerCommunityAndService")) {
            const _node = cc.find("Canvas/MainUI");
            let _t = _node ? _node.getComponent(MainUI) : null;
            if (_t) {
                _t.checkPlayerCommunityAndService();
                if (_t.issuerData == "易美") {
                    _t.openPlayerCommunityWindow();
                } else if (_t.issuerData == "游逸") {
                    _t.openServiceWindow();
                }
            }
        }
    }

}
