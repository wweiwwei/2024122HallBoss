import { RewardData } from "../Window/CongratulationWindow";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BuffHelper from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { FacilityTbl } from "../tblDataManager/FacilityTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import ExploreManager from "./ExploreManager";
import FacilityManager from "./FacilityManager";
import ForceGuideManager from "./ForceGuideManager";
import FormulaManager, { OrderType } from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import GuidanceManager from "./GuidanceManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import MissionManualManager from "./MissionManualManager";
import NewBossOrderManager from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";
import RadarManager from "./Radar/RadarManager";
import { FormulaAttrTbl } from "../tblDataManager/FormulaAttrTbl";
import { MaterialTbl } from "../tblDataManager/MaterialTbl";

export default class OrderManager extends BaseMgr {
    protected id: string = "order";
    protected localDataKey = GameDef.OrderData;
    private static _instance: OrderManager;

    public static get s_instance(): OrderManager {
        if (!OrderManager._instance) {
            OrderManager._instance = new OrderManager();
        }
        return OrderManager._instance;
    }

    private orderData: OrderData;
    private DeliverManCount: number = 0;
    constructor() {
        super();
        this.orderData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        let tbl = GConfig.order.hamsterInterval;
        if (this.orderData == null) {
            this.orderData = new OrderData();
            this.orderData.hamsterConfig.timetamp = GameDataManager.s_instance.getDateNow();
            this.orderData.hamsterConfig.coldtime = tbl[0];
        }

        if (this.orderData.hamsterConfig == null) {
            this.orderData.hamsterConfig = {
                timetamp: GameDataManager.s_instance.getDateNow(),
                coldtime: tbl[0],
                times: 0
            };
        }
        if (!this.orderData.manufactureList) {
            this.orderData.manufactureList = {};
        }
        ArrayTool.ObjectForEach(this.orderData.manufactureList, (order, key) => {
            if (!order) {
                delete this.orderData.manufactureList[key];
            }
        })
        // this.refreshTakeawayOrders();
    }

    getData() {
        return this.orderData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.orderData);
    }

    getCurrentPage() {
        return this.orderData.currentPage;
    }

    setCurrentPage(num: number) {
        this.orderData.currentPage = num;
        this.saveData();
    }

    addOrder(formulaId: number, worldPos?: cc.Vec2, isOneKeyMake: boolean = false): boolean {
        const slotLevel = PlayerManager.s_instance.getSlotLevel();
        const currentOrderCount = Object.keys(this.orderData.manufactureList).length;
        if (slotLevel > currentOrderCount) {
            if (this.checkOrderCondition(formulaId, isOneKeyMake) === true) {
                return this._addOrder(formulaId, worldPos);
            }
            else if (isOneKeyMake) {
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
            } else {
                if (!isOneKeyMake) {
                    WindowHelper.s_instance.openWnd("Accelerate", null, [this.getMaxTimeOrderId()]);
                }
            }
        }
        return false;
    }

    finishOrder(orderId: number) {
        let item = this.orderData.manufactureList[orderId];
        if (item) {
            item.stamp -= GameDef.OneHour;
            Dispatcher.dispatchEvent(EventName.removeOrder, [orderId]);
        }
    }

    private getMaxTimeOrderId(): number {
        let result = this.orderData.manufactureList[0];
        let now = GameDataManager.s_instance.getPerformTime();
        const orders: Order[] = ArrayTool.ObjectToArray(this.orderData.manufactureList);
        orders.forEach(order => {
            let surplus = order.timer - now + order.stamp;
            if (surplus > result.timer - now + order.stamp) {
                result = order;
            }
        })
        return result.orderId;
    }

    private _addOrder(formulaId: number, worldPos?: cc.Vec2): boolean {
        let now = GameDataManager.s_instance.getPerformTime();
        let tbl = FormulaManager.s_instance.getFormulaTblById(formulaId);
        const TimeBuff = BuffHelper.getFormulaManufactureTimeBuff(formulaId);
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
        if (orderId >= PlayerManager.s_instance.getSlotLevel()) return false
        let item = new Order(orderId, formulaId, now, finalTime);
        this.orderData.manufactureList[item.orderId] = item;
        ForceGuideManager.s_instance.checkGuideEnd(`5`, formulaId.toString());
        const freeBuff = BuffHelper.getFormulaMaterialFreeBuff(formulaId);
        if (!ProbabilityTool.isHappend(freeBuff)) {
            for (let i = 0; i < tbl.InputMaterial.length; i++) {
                // 如果开启了月卡则计算消耗
                KnapsackManager.s_instance.subGoods(tbl.InputMaterial[i], Math.floor(tbl.InputQuantity[i] * BuffHelper.getFormulaMaterialsReduceBuff(formulaId)));
            }
        }
        FormulaManager.s_instance.upgradeFormulaExp(formulaId);
        GuidanceManager.s_instance.finishGuidance(formulaId);
        this.saveData();
        Dispatcher.dispatchEvent(EventName.addOrder, [item, worldPos]);
        return true;
    }

    checkOrderCondition(formulaId: number, isOneKeyMake: boolean): boolean {
        let tbl = FormulaManager.s_instance.getFormulaTblById(formulaId);
        for (let i = 0; i < tbl.InputMaterial.length; i++) {
            if (KnapsackManager.s_instance.getGoodsById(tbl.InputMaterial[i]) <
                Math.floor(tbl.InputQuantity[i] * BuffHelper.getFormulaMaterialsReduceBuff(formulaId))) {
                const FacilityTbls: FacilityTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFacilityTbl());
                // const Type0FacilityTbls: FacilityTbl[] = FacilityTbls.filter(tbl => tbl.Type === 0)
                // const Materials: number[] = []
                // Type0FacilityTbls.forEach(FacilityTbl => {
                //     FacilityTbl.Formula.forEach((id) => {
                //         Materials.push(id)
                //     })
                // });
                const Materials = FacilityTbls.filter(tbl => tbl.Type === 0).map(tbl => tbl.Formula[0]);
                const Spe_Mat = GameDef.Spe_Mat_Arr;
                if (Spe_Mat.indexOf(tbl.InputMaterial[i]) > -1 && !isOneKeyMake) {//去探险
                    const giftID = this.getGiftChargeId(tbl.InputMaterial[i]);
                    if (giftID == 2012 && this.isCanOpenGift(giftID)) {
                        let count = PropertyManager.s_instance.get("show_Spe_Mat_Lack_count");
                        if (count < 5) {
                            PropertyManager.s_instance.change("show_Spe_Mat_Lack_count", 1);
                            WindowHelper.s_instance.openWnd('CommonConfirm', null, ['特殊原料不足，是否跳转到探险界面获取特殊原料', () => {
                                WindowHelper.s_instance.closeWnd('Windows/MakeWindow')
                                WindowHelper.s_instance.openWnd("Explore");
                            }])
                        }
                        if (!HandsomeMiniGameSDK.isShowPay && count >= 5) {
                            PropertyManager.s_instance.set("show_Spe_Mat_Lack_count", 0);
                            WindowHelper.s_instance.openWnd("MaterialNotWindow", null, [[{ id: giftID, materialID: tbl.InputMaterial[i] }]]);
                        }
                    } else {
                        WindowHelper.s_instance.openWnd('CommonConfirm', null, ['特殊原料不足，是否跳转到探险界面获取特殊原料', () => {
                            WindowHelper.s_instance.closeWnd('Windows/MakeWindow')
                            WindowHelper.s_instance.openWnd("Explore");
                        }])
                    }
                } else if (Materials.indexOf(tbl.InputMaterial[i]) > -1 && !isOneKeyMake) {
                    const facilityId = FormulaManager.s_instance.getFacilityById(tbl.InputMaterial[i]);
                    const facilityExist = FacilityManager.s_instance.getFacilityLevel(facilityId) > 0;
                    const getVideoCount = PlayerManager.s_instance.getMaterialObtainTimes(facilityId) > 0;
                    const giftID = this.getGiftChargeId(tbl.InputMaterial[i]);
                    let count = ProbabilityTool.getRandomInt(1, 10);

                    if (!HandsomeMiniGameSDK.isShowPay && !getVideoCount && giftID == 2011 && this.isCanOpenGift(giftID) && count <= GameDef.MaterialGiftWeight) {
                        WindowHelper.s_instance.openWnd("MaterialNotWindow", null, [[{ id: giftID, materialID: tbl.InputMaterial[i] }]]);
                    } else if (facilityExist) {
                        WindowHelper.s_instance.openWnd("CommonConfirm", null, [
                            "原材料不足，是否前往商城购买材料？",
                            () => {
                                WindowHelper.s_instance.openWnd("Combine3Window", null, [{ defaultSelected: "ChargeWindow2" }])
                            }
                        ])
                        // ToastHelper.showTip("gkey_3166")
                        // WindowHelper.s_instance.openWnd("MaterialObtain", null, [facilityId]);
                    } else {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
                    }
                }
                else {
                    if (!isOneKeyMake) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
                }
                return false;
            }
        }
        return true;
    }

    // 输入兑换ID 查看是否还有领取机会
    isCanOpenGift(giftID: number) {
        const giftArr = PlayerManager.s_instance.shopGiftArr;
        let isTrue = true;
        if (giftArr.length > 0) {
            for (let i = 0; i < giftArr.length; i++) {
                if (giftArr[i][0] === giftID && giftArr[i][1] >= 3) {
                    isTrue = false;
                }
            }
        }
        return isTrue;
    }

    // 输入食材ID 返回对应的礼包id
    getGiftChargeId(formulaId: number) {
        const giftChargeTbls = PlayerManager.s_instance.getDiamondChargeTbl().filter(tbl => tbl.Type === 4);
        console.log("giftChargeTbls:", giftChargeTbls);

        for (let i = 0; i < giftChargeTbls.length; i++) {
            for (let k = 0; k < giftChargeTbls[i].Material.length; k += 2) {
                if (giftChargeTbls[i].Material[k] == formulaId) {
                    return giftChargeTbls[i].id;
                }
            }
        }
        return -1;
    }

    getAllOrder(): { [orderId: number]: Order } {
        return this.orderData.manufactureList;
    }

    completeOrder(orderId: number) {
        const now = GameDataManager.s_instance.getPerformTime();
        const order = this.orderData.manufactureList[orderId];
        if (order && order.stamp + order.timer - now <= 0) {
            const crit = BuffHelper.getFormulaCritBuff(order.formulaId);
            let count = 1;
            if (ProbabilityTool.isHappend(crit)) {
                count = 2;
            }
            KnapsackManager.s_instance.addGoods(order.formulaId, count);
            ToastHelper.showGoodsReward(order.formulaId, count);
            delete this.orderData.manufactureList[orderId]
        }
        Dispatcher.dispatchEvent(EventName.refreshManufactureState);
    }

    completeAllOrder() {
        ArrayTool.ObjectForEach(this.orderData.manufactureList, (order: Order, key: string) => {
            if (order) {
                this.completeOrder(Number(key));
            }
        })
    }

    private getHamsterId(): number {
        if (this.orderData.hamsterOrders.length == 0) {
            return 1;
        } else {
            return this.orderData.hamsterOrders[this.orderData.hamsterOrders.length - 1].hamsterId + 1;
        }
    }

    addHamsterOrder() {
        const max = GameDataManager.s_instance.getHamsterOrderMax();
        const rdCount = ProbabilityTool.getRandomInt(1, max);
        let addCount = 0;
        const existMax = max + MissionManager.s_instance.getMissionLvTbl(PlayerManager.s_instance.getLevel()).HamsterCount;
        for (let i = 0; i < rdCount; i++) {
            if (this.orderData.hamsterOrders.length >= existMax) break;
            let formulaId = FormulaManager.s_instance.randomFormula(OrderType.Hamster);
            if (formulaId > 0) {
                const unlock = MissionManualManager.s_instance.checkSpecialEventUnlock(GameDef.AchievementMissionSpecialEvent.HamsterOrderCount);
                let count = 2;
                if (unlock) {
                    count = this.randomCount();
                }
                let id = this.getHamsterId();
                let order: HamsterOrder = new HamsterOrder(id, formulaId, count);
                this.orderData.hamsterOrders.push(order);
                Dispatcher.dispatchEvent(EventName.addHamsterOrder, [order]);
                addCount++
            }
        }
        this.orderData.hamsterConfig.times++;
        this.checkHamsterColdTime();
        this.saveData();

    }

    addHamsterOrderById(formulaId: number) {
        if (formulaId > 0) {
            let count = this.randomCount();
            let id = this.getHamsterId();
            let order: HamsterOrder = new HamsterOrder(id, formulaId, count);
            this.orderData.hamsterOrders.push(order);
            this.orderData.hamsterConfig.times++;
            this.checkHamsterColdTime();
            this.saveData();
            Dispatcher.dispatchEvent(EventName.addHamsterOrder, [order]);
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

    //#region AchievementSpecialEvent

    AchievementSpecialEventHamsterOrder() {
        let formulaId = 31001;
        let count = 2;
        let id = this.getHamsterId();
        let order: HamsterOrder = new HamsterOrder(id, formulaId, count);
        this.orderData.hamsterOrders.push(order);
        this.orderData.canShowHamster = true;
        this.saveData();
        Dispatcher.dispatchEvent(EventName.addHamsterOrder, [order]);
    }

    //#endregion

    finishHamsterOrder(id: number) {
        let idx = this.orderData.hamsterOrders.findIndex(order => order.hamsterId === id);
        let submitRatio = (this.isOpenSubmitRatio() && this.orderData.submitRatioCheck) ? BuffHelper.getFORMULASUBMITRATIOBuff() : 1
        if (idx > -1) {
            let order: HamsterOrder = this.orderData.hamsterOrders[idx];
            if (order.count * submitRatio <= KnapsackManager.s_instance.getGoodsById(order.formulaId)) {
                this.orderData.hamsterOrders.splice(idx, 1);
                KnapsackManager.s_instance.subGoods(order.formulaId, order.count * submitRatio);
                let money = order.count * submitRatio * FormulaManager.s_instance.getPrice(order.formulaId, OrderType.Hamster);
                let trophy = PlayerManager.s_instance.addTrophyByFormulaId(order.formulaId, order.count * submitRatio, OrderType.Hamster);
                PlayerManager.s_instance.addMoney(money);
                ToastHelper.showGoodsReward(0, money);
                ToastHelper.showGoodsReward(2, trophy);
                Dispatcher.dispatchEvent(EventName.finishHamsterOrder, [order.hamsterId]);
                if (this.orderData.hamsterOrderTimes == 0) Dispatcher.dispatchEvent(EventName.FirstOrder);
                this.orderData.hamsterOrderTimes++;
                this.onHamsterOrderComplete(order.formulaId, submitRatio);
                this.saveData();
            } else {
                console.error("Lack of Goods" + id);
            }
        } else {
            console.error("Not Find Delivery " + id);
        }
    }
    giveupHamsterOrder(id: number) {
        let idx = this.orderData.hamsterOrders.findIndex(order => order.hamsterId === id);
        if (idx > -1) {
            let order: HamsterOrder = this.orderData.hamsterOrders[idx];
            this.orderData.hamsterOrders.splice(idx, 1);
            this.orderData.lastGiveupTimeStamp = GameDataManager.s_instance.getPerformTime();
            Dispatcher.dispatchEvent(EventName.giveupHamsterOrder, [order.hamsterId]);
            this.saveData();
        } else {
            console.error("Not Find Delivery " + id);
        }
    }
    getLastGiveupTime() {
        return this.orderData.lastGiveupTimeStamp || 0;
    }
    isOpenSubmitRatio() {
        let lv = PlayerManager.s_instance.getLevel()
        let ratio = BuffHelper.getFORMULASUBMITRATIOBuff()
        return lv >= 7 && ratio > 1;
    }
    getSubmitRatio() {
        return this.isOpenSubmitRatio() && this.orderData.submitRatioCheck ? BuffHelper.getFORMULASUBMITRATIOBuff() : 1;
    }
    getSubmitRatioCheck() {
        return this.orderData.submitRatioCheck
    }
    changeSubmitRatio(RatioCheck: boolean) {
        if (this.isOpenSubmitRatio()) {
            this.orderData.submitRatioCheck = RatioCheck;
            Dispatcher.dispatchEvent(EventName.submitRatioChange);
        } else {
            this.orderData.submitRatioCheck = false;
        }
    }
    getHamsterOrderTimes() {
        return this.orderData.hamsterOrderTimes;
    }


    getHamsterOrders(): Array<HamsterOrder> {
        return this.orderData.hamsterOrders;
    }

    getHamsterCount(): number {
        return this.orderData.hamsterOrders.length;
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
                result += order.count * this.getSubmitRatio();
            }
        })

        if (!this.orderData.takeawayData.isfinish) {
            this.orderData.takeawayData.orders.forEach(order => {
                if (order.formulaId == id) {
                    result += order.count;
                }
            })
        }
        if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.bossOrder)) {
            result += NewBossOrderManager.s_instance.getBossOrderRequireByFormulaId(id);
        }
        // 获取探险笔记的需求
        let demand = ExploreManager.s_instance.exploreNoteDemand()
        demand.forEach(item => {
            if (item[0] === id) {
                result += item[1]
            }
        })
        result += RadarManager.s_instance.getOrderRequireById(id);
        result -= KnapsackManager.s_instance.getGoodsById(id);
        result -= Object.keys(ArrayTool.ObjectFilter(this.orderData.manufactureList, order => order.formulaId == id)).length;
        if (result < 0) result = 0;
        return result;
    }

    getAllOrderFormulaId(): Array<number> {
        let result = new Set<number>();
        this.orderData.hamsterOrders.forEach(order => {
            result.add(order.formulaId);
        })

        this.orderData.takeawayData.orders.forEach(order => {
            result.add(order.formulaId);
        })

        if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.bossOrder)) {
            let data = NewBossOrderManager.s_instance.getBossOrderData();
            data.orders.forEach(order => {
                if (!order) return;
                order.require.forEach(item => {
                    result.add(item.id);
                })
            })
        }

        return Array.from(result);
    }

    isTakeawayOrdersFinish(): boolean {
        return this.orderData.takeawayData.orders.length == 0 || this.orderData.takeawayData.isfinish;
    }

    getTakeawayOrders(): Array<TakeawayOrder> {
        return this.orderData.takeawayData.orders;
    }

    finishTakeawayOrders() {
        let list = this.orderData.takeawayData.orders;
        let money: number = 0;
        let trophy: number = 0;
        for (let i = 0; i < list.length; ++i) {
            let info = list[i];
            let tbl = FormulaManager.s_instance.getFormulaTblById(info.formulaId);
            KnapsackManager.s_instance.subGoods(info.formulaId, info.count);
            trophy += PlayerManager.s_instance.getTrophyByFormulaId(info.formulaId, info.count, OrderType.TakeAway);
            money += Math.floor(FormulaManager.s_instance.getPrice(info.formulaId, OrderType.TakeAway) * info.count);
        }
        // PlayerManager.s_instance.addMoney(money);
        // ToastHelper.showGoodsReward(0, money);
        // ToastHelper.showGoodsReward(2, trophy);
        const rewardList: RewardData[] = [];
        rewardList.push(new RewardData(0, money));
        rewardList.push(new RewardData(2, trophy));
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewardList }]);
        this.orderData.takeawayData.isfinish = true;
        this.orderData.takeawayData.stamp = GameDataManager.s_instance.getDateNow();
        this.onTakeAwayOrderComplete();
        this.saveData();
        Dispatcher.dispatchEvent(EventName.finishTakeawayOrder);
    }
    setDeliverManCount(num: number) {
        this.DeliverManCount = num
    }

    checkTakeawayOrdersCondition(): boolean {
        if (this.orderData.takeawayData.isfinish) return false;
        let demandOrder = this.getTakeawayDemand();
        if (Object.keys(demandOrder).length === 0) return false;
        if (this.DeliverManCount === 0) return false;
        let result = true;
        Object.keys(demandOrder).forEach(key => {
            if (demandOrder[key] > KnapsackManager.s_instance.getGoodsById(Number(key))) {
                result = false;
            }
        })
        return result;
    }

    getTakeawayDemand(): { [id: number]: number } {
        let list = this.orderData.takeawayData.orders;
        let demandOrder = {};
        for (let i = 0; i < list.length; ++i) {
            let info = list[i]
            if (demandOrder[info.formulaId] == null) {
                demandOrder[info.formulaId] = info.count;
            } else {
                demandOrder[info.formulaId] += info.count;
            }
        }
        return demandOrder;
    }

    getHamsterColdTime() {
        return this.orderData.hamsterConfig.coldtime;
    }

    refreshTakeawayOrders(SystemFirstUnlock = false) {
        const takeAwayUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.takeAwayOrder);
        if (!takeAwayUnlock) return;
        let now = GameDataManager.s_instance.getDateNow();
        if (SystemFirstUnlock) {
            this.orderData.takeawayData = new TakeawayData([], now, false);
            this.orderData.takeawayData.orders = this.randomTakeawayOrders();
            this.saveData();
            Dispatcher.dispatchEvent(EventName.showDeliverMan);
        } else {
            if (this.orderData.takeawayData == null) {
                this.orderData.takeawayData = new TakeawayData([], now, false);
            }
            let data = this.orderData.takeawayData;
            if (!FormulaManager.s_instance.isFormulaEmpty()
                && (data.isfinish && now - data.stamp > GameDef.OneHour / 2)) {
                this.orderData.takeawayData.orders = this.randomTakeawayOrders();
                this.orderData.takeawayData.stamp = now;
                this.orderData.takeawayData.isfinish = false;
                this.saveData();
                Dispatcher.dispatchEvent(EventName.showDeliverMan);
            }
        }

    }

    gotoTakeAway() {
        const takeAwayUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.takeAwayOrder);
        if (!takeAwayUnlock) return;
        if (this.orderData.takeawayData.isfinish) return;
        WindowHelper.s_instance.openWnd("TakeawayOrder");
    }

    private randomTakeawayOrders(): Array<TakeawayOrder> {
        let result = new Array<TakeawayOrder>();
        const takeAwayRandomCount = () => {
            const lv = PlayerManager.s_instance.getLevel();
            const tbl = MissionManager.s_instance.getMissionLvTbl(lv);
            return ProbabilityTool.getRandomInt(tbl.TakeAwayOrderCount[0], tbl.TakeAwayOrderCount[1]);
        }
        if (FormulaManager.s_instance.getAllUnlockFomula().length >= 4) {
            for (let i = 0; i < 4; ++i) {
                let id = FormulaManager.s_instance.randomFormula(OrderType.TakeAway);
                while (result.findIndex(data => data.formulaId === id) > -1) {
                    id = FormulaManager.s_instance.randomFormula(OrderType.TakeAway);
                }
                let count = takeAwayRandomCount();
                result.push(new TakeawayOrder(id, count));
            }
        } else {
            for (let i = 0; i < 4; ++i) {
                let id = FormulaManager.s_instance.randomFormula(OrderType.TakeAway);
                let count = takeAwayRandomCount();
                result.push(new TakeawayOrder(id, count));
            }
        }
        return result;
    }

    public canShowHamster() {
        return this.orderData.canShowHamster;
    }

    randomCount(): number {
        const lv = PlayerManager.s_instance.getLevel();
        const tbl = MissionManager.s_instance.getMissionLvTbl(lv);
        return ProbabilityTool.getRandomInt(tbl.OrderCount[0], tbl.OrderCount[1]);
    }

    getNextHamsterOrder(order: HamsterOrder) {
        const index = this.orderData.hamsterOrders.findIndex(data => data.hamsterId === order.hamsterId)
        if (index >= this.orderData.hamsterOrders.length - 1) {
            return this.orderData.hamsterOrders[0];
        }
        return this.orderData.hamsterOrders[index + 1];
    }

    getPrevHamsterOrder(order: HamsterOrder) {
        const index = this.orderData.hamsterOrders.findIndex(data => data.hamsterId === order.hamsterId)
        if (index <= 0) {
            return this.orderData.hamsterOrders[this.orderData.hamsterOrders.length - 1];
        }
        return this.orderData.hamsterOrders[index - 1];
    }

    isAllOrderComplete() {
        let allComplete = true;
        let now = GameDataManager.s_instance.getPerformTime();
        ArrayTool.ObjectForEach(this.orderData.manufactureList, data => {
            if (data.timer - now + data.stamp > 0) {
                allComplete = false;
            }
        })
        return allComplete;
    }

    //#region callBack
    onHamsterOrderComplete(FormulaId: number, count: number) {
        Dispatcher.dispatchEvent(EventName.HamsterOrderComplete);
        MissionManager.s_instance.updateMissionProgress(MissionType.COMPLETE_NORMAL_ORDER, 0, count);
        MissionManager.s_instance.updateMissionProgress(MissionType.COMPLETE_NORMAL_ORDER_WITH_CERTAIN_FOOD, FormulaId, count);
    }

    onTakeAwayOrderComplete() {
        MissionManager.s_instance.updateMissionProgress(MissionType.COMPLETE_RIDER_ORDER, 0, 1);
    }
    //#endregion
}

class OrderData {
    constructor(
        public hamsterOrderTimes: number = 0,
        public canShowHamster: boolean = true,
        // public orderList: Array<Order> = [],
        public manufactureList: { [orderId: number]: Order } = {},
        public hamsterOrders: Array<HamsterOrder> = [],
        public takeawayData: TakeawayData = new TakeawayData(new Array<TakeawayOrder>(), GameDataManager.s_instance.getDateNow(), false),
        public hamsterConfig: { timetamp: number, coldtime: number, times: number } = { timetamp: 0, coldtime: 0, times: 0 },
        public currentPage: number = 0,
        public lastGiveupTimeStamp = 0,
        public submitRatioCheck = false,
    ) { }
}

export class Order {
    constructor(
        public orderId: number,
        public formulaId: number,
        public stamp: number,
        public timer: number,
    ) { }
}

export class HamsterOrder {
    constructor(
        public hamsterId: number,
        public formulaId: number,
        public count: number,
    ) { }
}

export class TakeawayData {
    constructor(
        public orders: Array<TakeawayOrder>,
        public stamp: number,
        public isfinish: boolean
    ) { }
}

export class TakeawayOrder {
    constructor(
        public formulaId: number,
        public count: number
    ) { }
}