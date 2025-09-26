import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import MissionManager from "../../DataManager/MissionManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import ToastHelper from "../../Helper/ToastHelper";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import RaceEventName from "../Event/RaceEventName";
import BaseRaceManager from "./BaseRaceManager";
import RaceBuffHelper from "./RaceBuffHelper";
import RaceData from "./RaceData";
import { RaceOrderType } from "./RaceFormulaManager";

export default class RaceOrderManager extends BaseRaceManager {

    getData() {
        return this.orderData;
    }

    private orderData: RaceOrderData;
    private orderCount: number = 0;

    constructor(data) {
        super();
        this.orderData = data;
        this.initData();
    }

    initData() {
        if (this.orderData == null) {
            this.orderData = new RaceOrderData();
        }
        if (!this.orderData.manufactureList) {
            this.orderData.manufactureList = {};
        }
    }

    getAllOrderFormulaId(): Array<number> {
        let result = new Set<number>();
        return Array.from(result);
    }

    getAllOrder(): { [orderId: number]: RaceOrder } {
        return this.orderData.manufactureList;
    }

    /**
 * 获取订单需求
 * @param id 食物ID
 * @returns 
 */
    getCountByFormulaId(id: number) {
        let result = 0;
        this.orderData.hamsterOrders.forEach(order => {
            if (order.formulaId == id) {
                result += order.count;
            }
        })
        result += RaceData.s_instance.getManager("Mission").getCountByFormulaId(id);
        result -= RaceData.s_instance.getManager("Knapsack").getGoodsById(id);
        result -= Object.keys(ArrayTool.ObjectFilter(this.orderData.manufactureList, order => order.formulaId == id)).length;
        if (result < 0) result = 0;
        return result;
    }


    addOrder(formulaId: number, worldPos?: cc.Vec2, isOneKeyMake: boolean = false): boolean {
        const slotLevel = RaceData.s_instance.getManager("Player").get("slot");
        const currentOrderCount = Object.keys(this.orderData.manufactureList).length;
        if (slotLevel > currentOrderCount) {
            if (this.checkOrderCondition(formulaId, isOneKeyMake) === true) {
                return this._addOrder(formulaId, worldPos);
            }
        } else {
            const now = GameDataManager.s_instance.getPerformTime();
            const completeOrderId = Object.keys(this.orderData.manufactureList).filter((key: string) => {
                const orderId = Number(key);
                const order = this.orderData.manufactureList[orderId];
                return order.stamp + order.timer - now <= 0;
            })
            if (completeOrderId.length > 0) {
                if (this.checkOrderCondition(formulaId, isOneKeyMake) === true) {
                    this.completeOrder(Number(completeOrderId[0]));
                    return this._addOrder(formulaId, worldPos);
                }
            }
        }
        return false;
    }

    finishOrder(orderId: number) {
        let item = this.orderData.manufactureList[orderId];
        if (item) {
            item.stamp -= GameDef.OneHour;
            Dispatcher.dispatchEvent(RaceEventName.removeOrder, [orderId]);
        }
    }


    completeOrder(orderId: number) {
        const now = GameDataManager.s_instance.getPerformTime();
        const order = this.orderData.manufactureList[orderId];
        if (order && order.stamp + order.timer - now <= 0) {
            const crit = RaceBuffHelper.getFormulaCritBuff(order.formulaId);
            let count = 1;
            if (ProbabilityTool.isHappend(crit)) {
                count = 2;
            }
            RaceData.s_instance.getManager("Knapsack").addGoods(order.formulaId, count);
            ToastHelper.showGoodsReward(order.formulaId, count);
            delete this.orderData.manufactureList[orderId]
        }
        Dispatcher.dispatchEvent(RaceEventName.refreshManufactureState);
    }

    completeAllOrder() {
        ArrayTool.ObjectForEach(this.orderData.manufactureList, (order: RaceOrder, key: string) => {
            if (order) {
                this.completeOrder(Number(key));
            }
        })
    }

    private _addOrder(formulaId: number, worldPos?: cc.Vec2): boolean {
        let now = GameDataManager.s_instance.getPerformTime();
        let tbl = RaceData.s_instance.getManager("Formula").getFormulaTblById(formulaId);
        const TimeBuff = RaceBuffHelper.getFormulaManufactureTimeBuff(formulaId);
        let finalTime = Math.round(tbl.Time) * TimeBuff;
        if (GameDef.Debug.quickManufacture) {
            finalTime = 1000;
        }
        if (finalTime < 1000) {
            finalTime = 1000;
        }
        const generateOrderId = () => {
            let res = 0;
            while (this.orderData.manufactureList[res]) {
                res++;
            }
            return res;
        }
        const orderId = generateOrderId();
        if (orderId >= RaceData.s_instance.getManager("Player").get("slot")) return false
        let item = new RaceOrder(orderId, formulaId, now, finalTime);
        this.orderData.manufactureList[item.orderId] = item;
        const freeBuff = RaceBuffHelper.getFormulaMaterialFreeBuff(formulaId);
        if (!ProbabilityTool.isHappend(freeBuff)) {
            for (let i = 0; i < tbl.InputMaterial.length; i++) {
                // 如果开启了月卡则计算消耗
                RaceData.s_instance.getManager("Knapsack").subGoods(tbl.InputMaterial[i], Math.floor(tbl.InputQuantity[i] * RaceBuffHelper.getFormulaMaterialsReduceBuff(formulaId)));
            }
        }
        RaceData.s_instance.getManager("Formula").upgradeFormulaExp(formulaId);
        this.saveData();
        Dispatcher.dispatchEvent(RaceEventName.addOrder, [item, worldPos]);
        return true;
    }

    checkOrderCondition(formulaId: number, isTrue: boolean): boolean {
        let tbl = RaceData.s_instance.getManager("Formula").getFormulaTblById(formulaId);
        for (let i = 0; i < tbl.InputMaterial.length; i++) {
            if (RaceData.s_instance.getManager("Knapsack").getGoodsById(tbl.InputMaterial[i]) < Math.floor(tbl.InputQuantity[i] * RaceBuffHelper.getFormulaMaterialsReduceBuff(formulaId))) {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
                return false;
            }
        }
        return true;
    }

    saveData() {

    }

    getCurrentPage() {
        return this.orderData.currentPage;
    }

    setCurrentPage(num: number) {
        this.orderData.currentPage = num;
        this.saveData();
    }

    getHamsterOrderTimes() {
        return this.orderData.hamsterOrderTimes;
    }


    finishHamsterOrder(id: number) {
        let idx = this.orderData.hamsterOrders.findIndex(order => order.hamsterId === id);
        if (idx > -1) {
            let order: RaceHamsterOrder = this.orderData.hamsterOrders[idx];
            if (order.count <= RaceData.s_instance.getManager("Knapsack").getGoodsById(order.formulaId)) {
                this.orderData.hamsterOrders.splice(idx, 1);
                RaceData.s_instance.getManager("Knapsack").subGoods(order.formulaId, order.count);
                let money = order.count * RaceData.s_instance.getManager("Formula").getPrice(order.formulaId, RaceOrderType.Hamster);
                const tbl = RaceData.s_instance.getManager("Formula").getFormulaTblById(order.formulaId);
                RaceData.s_instance.getManager("Player").add("money", money);
                RaceData.s_instance.getManager("Player").add("point", tbl.Point * order.count);
                ToastHelper.showGoodsReward(0, money);
                Dispatcher.dispatchEvent(RaceEventName.finishHamsterOrder, [order.hamsterId]);
                if (this.orderData.hamsterOrderTimes == 0) Dispatcher.dispatchEvent(RaceEventName.FirstOrder);
                this.orderData.hamsterOrderTimes++;
                this.onHamsterOrderComplete(order.formulaId);
                this.saveData();

            } else {
                console.error("Lack of Goods" + id);
            }
        } else {
            console.error("Not Find Delivery " + id);
        }
    }

    onHamsterOrderComplete(FormulaId: number) {
        Dispatcher.dispatchEvent(RaceEventName.HamsterOrderComplete);
    }

    getNextHamsterOrder(order: RaceHamsterOrder) {
        const index = this.orderData.hamsterOrders.findIndex(data => data.hamsterId === order.hamsterId)
        if (index >= this.orderData.hamsterOrders.length - 1) {
            return this.orderData.hamsterOrders[0];
        }
        return this.orderData.hamsterOrders[index + 1];
    }

    getPrevHamsterOrder(order: RaceHamsterOrder) {
        const index = this.orderData.hamsterOrders.findIndex(data => data.hamsterId === order.hamsterId)
        if (index <= 0) {
            return this.orderData.hamsterOrders[this.orderData.hamsterOrders.length - 1];
        }
        return this.orderData.hamsterOrders[index - 1];
    }

    getHamsterOrders() {
        return this.orderData.hamsterOrders;
    }

    getHamsterCount(): number {
        return this.orderData.hamsterOrders.length;
    }

    getHamsterColdTime() {
        return this.orderData.hamsterConfig.coldtime;
    }

    addHamsterOrder() {
        const max = GameDataManager.s_instance.getHamsterOrderMax();
        const rdCount = ProbabilityTool.getRandomInt(1, max);
        let addCount = 0;
        const existMax = max + MissionManager.s_instance.getMissionLvTbl(RaceData.s_instance.getConfig().getRaceLevel()).HamsterCount;
        for (let i = 0; i < rdCount; i++) {
            if (this.orderData.hamsterOrders.length >= existMax) break;
            let formulaId = RaceData.s_instance.getManager("Formula").randomFormula(RaceOrderType.Hamster);
            if (formulaId > 0) {
                let count = this.randomCount();
                let id = this.getHamsterId();
                let order = new RaceHamsterOrder(id, formulaId, count);
                this.orderData.hamsterOrders.push(order);
                Dispatcher.dispatchEvent(RaceEventName.addHamsterOrder, [order]);
                addCount++
            }
        }
        this.orderData.hamsterConfig.times++;
        this.checkHamsterColdTime();
        this.saveData();

    }

    randomCount(): number {
        const lv = RaceData.s_instance.getConfig().getRaceLevel();
        const tbl = MissionManager.s_instance.getMissionLvTbl(lv);
        return ProbabilityTool.getRandomInt(tbl.OrderCount[0], tbl.OrderCount[1]);
    }

    private getHamsterId(): number {
        if (this.orderData.hamsterOrders.length == 0) {
            return 1;
        } else {
            return this.orderData.hamsterOrders[this.orderData.hamsterOrders.length - 1].hamsterId + 1;
        }
    }

    checkHamsterColdTime() {
        let tbl = GConfig.order.hamsterInterval;
        if (DateTool.IsNextDay(this.orderData.hamsterConfig.timetamp, GameDataManager.s_instance.getDateNow())) {
            this.orderData.hamsterConfig = {
                timetamp: GameDataManager.s_instance.getDateNow(),
                coldtime: tbl[0],
                times: 0
            }
        } else if (this.orderData.hamsterConfig.times % tbl[2] == 0) {
            this.orderData.hamsterConfig.coldtime += tbl[1];
            if (this.orderData.hamsterConfig.coldtime > tbl[3]) {
                this.orderData.hamsterConfig.coldtime = tbl[3];
            }
        }
    }


}

class RaceOrderData {
    constructor(
        public manufactureList: { [orderId: number]: RaceOrder } = {},
        public currentPage: number = 0,
        public hamsterOrderTimes: number = 0,
        public hamsterOrders: Array<RaceHamsterOrder> = [],
        public hamsterConfig: { timetamp: number, coldtime: number, times: number } = { timetamp: 0, coldtime: 0, times: 0 },
    ) { }
}

export class RaceOrder {
    constructor(
        public orderId: number,
        public formulaId: number,
        public stamp: number,
        public timer: number,
    ) { }
}

export class RaceHamsterOrder {
    constructor(
        public hamsterId: number,
        public formulaId: number,
        public count: number,
    ) { }
}