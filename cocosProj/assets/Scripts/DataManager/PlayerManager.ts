import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import PlatformConfig from "../Config/PlatformConfig";
import { Check, CLICKLOCK } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BuffHelper from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { ChargeTbl } from "../tblDataManager/ChargeTbl";
import { SignInTbl } from "../tblDataManager/SignInTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import EmployeeManager from "./EmployeeManager";
import FormulaManager, { OrderType } from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import ChargeManager from "./Pack/ChargeManager";
import PropertyManager from "./PropertyManager";
import SDKManager, { PLATFORM } from "./SDKManager";
import StatisticsManager, { StaticsKey } from "./StatisticsManager";
import GameActivity from "../Config/GameActivity";
import { FirstpackageTbl } from "../tblDataManager/FirstpackageTbl";
import { WeekendGiftTbl } from "../tblDataManager/WeekendGiftTbl";
import { NewPackageTbl } from "../tblDataManager/NewPackageTbl";
import PackManager from "./Pack/PackManager";

export default class PlayerManager extends BaseMgr {
    protected id: string = "Player";
    protected localDataKey = GameDef.PlayerData;
    private static _instance: PlayerManager;

    public static get s_instance(): PlayerManager {
        if (!PlayerManager._instance) {
            PlayerManager._instance = new PlayerManager();
        }
        return PlayerManager._instance;
    }

    private playerData: PlayerData;

    private signInTbls: SignInTbl[];
    private DiamondChargeTbls: ChargeTbl[];

    public isFirstGame: boolean = false;
    constructor() {
        super();
        this.playerData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    static release() {
        this._instance = null;
    }

    DataFix() {
        if (isNaN(this.playerData.money)) {
            this.playerData.money = 0;
            this.saveData();
        }
        if (!this.playerData.PromotionRecharge) {
            this.playerData.PromotionRecharge = [];
        }
        if (!this.playerData.PromotionRechargeWeekdayEx) {
            this.playerData.PromotionRechargeWeekdayEx = {};
        }
        if (!this.playerData.EmployeeSortDisable) {
            this.playerData.EmployeeSortDisable = [];
        }
    }

    initData() {
        this.signInTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSignInTbl());
        const ChargeTbls: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
        this.DiamondChargeTbls = ChargeTbls;
        if (this.playerData == null) {
            this.playerData = new PlayerData(0, GConfig.base.initCoin, GConfig.base.initDiamond, GConfig.base.initTrophy, GConfig.formula.initSlot);
            this.saveData();
            this.isFirstGame = true;
        }
        if (this.playerData.IsGetRadarUpgradeMaterial == null) {
            this.playerData.IsGetRadarUpgradeMaterial = false
        }
        if (this.playerData.IsGetSkinMaterial == null) {
            this.playerData.IsGetSkinMaterial = false
        }
        if (this.playerData.BuyEmployeeLevel == null)
            this.playerData.BuyEmployeeLevel = 0
        if (this.playerData.GetFirstDepositEmployeeLevel == null)
            this.playerData.GetFirstDepositEmployeeLevel = 0
        if (this.playerData.isResetFirst == null)
            this.playerData.isResetFirst = true

        if (this.playerData.isResetFirst) {
            this.playerData.isResetFirst = false
            this.playerData.isRecharge = false
            this.playerData.firstPackageGet = [false, false, false]
        }

        if (this.playerData.GetFirstCharge == null) {
            this.playerData.GetFirstCharge = 0
        }

        if (this.playerData.rechargeNum == null) {
            this.playerData.rechargeNum = 0
        } if (this.playerData.haveRechargeReward == null) {
            this.playerData.haveRechargeReward = []
        }

        if (this.playerData.BuyNurse == null) {
            this.playerData.BuyNurse = 0
        }
        if (this.playerData.BuySnowman == null) {
            this.playerData.BuySnowman = 0
        }
        if (this.playerData.BuyWukong == null) {
            this.playerData.BuyWukong = 0
        }
        if (this.playerData.BuyToad == null) {
            this.playerData.BuyToad = 0
        }

        if (this.playerData.BuySS == null) {
            this.playerData.BuySS = [false, false, false, false]
        }
    }
    getMiniGameCfg() {
        if (GameDef.isBrowserTest) {
            return GameDef.SystemInclude.MiniGameCfg
        } else if (cc.sys.platform === cc.sys.WECHAT_GAME || cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
            return GameDef.SystemInclude.MiniGameCfg
        } else {
            return 0;
        }
    }
    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.playerData);
    }

    getData() {
        return this.playerData;
    }
    getMaterialObtainTimes(facilityId: number) {
        this.checkIsNextDay();
        if (this.playerData.materialObtain == null) {
            this.playerData.materialObtain = {};
        }
        if (this.playerData.materialObtain[facilityId] == null) {
            this.playerData.materialObtain[facilityId] = GameDef.MaterialVideoObtainCount;
        }
        return this.playerData.materialObtain[facilityId];
    }

    subMaterialObtainTimes(facilityId: number, count = 1) {
        this.checkIsNextDay();
        if (this.playerData.materialObtain == null) {
            this.playerData.materialObtain = {};
        }
        if (this.playerData.materialObtain[facilityId] == null) {
            this.playerData.materialObtain[facilityId] = GameDef.MaterialVideoObtainCount;
        }
        this.playerData.materialObtain[facilityId] -= count;
        Dispatcher.dispatchEvent(EventName.videoMaterialObtain)
    }

    getMaterialDiamondObtainTimes(facilityId: number) {
        this.checkIsNextDay();
        if (this.playerData.materialDiamondObtain == null) {
            this.playerData.materialDiamondObtain = {};
        }
        if (this.playerData.materialDiamondObtain[facilityId] == null) {
            this.playerData.materialDiamondObtain[facilityId] = 0;
        }
        return this.playerData.materialDiamondObtain[facilityId];
    }

    addMaterialDiamondObtainTimes(facilityId: number) {
        this.checkIsNextDay();
        if (this.playerData.materialDiamondObtain == null) {
            this.playerData.materialDiamondObtain = {};
        }
        if (this.playerData.materialDiamondObtain[facilityId] == null) {
            this.playerData.materialDiamondObtain[facilityId] = 0;
        }
        this.playerData.materialDiamondObtain[facilityId]++;
    }

    addMoney(num: number) {
        if (isNaN(Number(num))) {
            if (GameDef.SystemInclude.ThrowError || GameDef.isBrowserTest) {
                console.error("money add NaN");
            }
            return;
        }
        this.playerData.money += num;
        KnapsackManager.s_instance.addGoods(0, num);
        StatisticsManager.s_instance.addStatics(StaticsKey.ACC_MONEY, num);
        MissionManager.s_instance.updateMissionProgress(MissionType.GET_COIN, 0, num);
        Dispatcher.dispatchEvent(EventName.refMoney);
        this.saveData();
    }

    subMoney(num: number, isTips: boolean = true): boolean {
        console.log("subMoney =", num)
        if (isNaN(Number(num))) {
            if (GameDef.SystemInclude.ThrowError || GameDef.isBrowserTest) {
                console.error("money sub NaN");
            }
            return;
        }
        if (this.playerData.money >= num) {
            this.playerData.money -= num;
            KnapsackManager.s_instance.subGoods(0, num);
            StatisticsManager.s_instance.addStatics(StaticsKey.ACC_COST_MONEY, num);
            Dispatcher.dispatchEvent(EventName.refMoney);
            this.saveData();
            return true;
        } else {
            if (isTips) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
            return false;
        }
    }

    getMoney(): number {
        return this.playerData.money;
    }

    addDiamond(num: number) {
        this.playerData.diamond += num;
        KnapsackManager.s_instance.addGoods(1, num);
        StatisticsManager.s_instance.addStatics(StaticsKey.ACC_DIAMOND, num);
        this.saveData();
        GameDataManager.s_instance.saveToServer();
        Dispatcher.dispatchEvent(EventName.refDimaond);
    }

    subDiamond(num: number, isTips: boolean = true, from: string = null): boolean {
        if (this.playerData.diamond >= num) {
            this.playerData.diamond -= num;
            KnapsackManager.s_instance.subGoods(1, num);
            StatisticsManager.s_instance.addStatics(StaticsKey.ACC_COST_DIAMOND, num);
            Dispatcher.dispatchEvent(EventName.refDimaond);
            this.saveData();
            if (num != 0 && from) {
                SDKManager.s_instance.onEvent(`subDiamond_${from}`, { sku: num });
            }
            GameDataManager.s_instance.saveToServer();

            return true;
        } else {
            if (isTips) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
            return false;
        }
    }

    returnDiamond(num: number) {
        this.playerData.diamond += num;
        KnapsackManager.s_instance.returnItem(1, num);
        Dispatcher.dispatchEvent(EventName.refDimaond);
    }

    getDiamond(): number {
        return this.playerData.diamond;
    }

    getLevel(): number {
        return this.playerData.level;
    }

    addLevel() {
        this.playerData.level += 1;
        MissionManager.s_instance.updateMissionProgress(MissionType.PLAYER_LEVEL, 0, 1);
        Dispatcher.dispatchEvent(EventName.refLevel);
        Dispatcher.dispatchEvent(EventName.LevelUp);
        if (HandsomeMiniGameSDK.channelSDK) {
            if (this.playerData.level === 1 && PlatformConfig.minichannel == "YiMei") {
                HandsomeMiniGameSDK.channelSDK.AttributionReport("25", { action: "firstLevelUp" });
            } else if (this.playerData.level === 1 && PlatformConfig.minichannel == "WanXin") {
                HandsomeMiniGameSDK.channelSDK.RoleInfo(4);
            } else if (PlatformConfig.minichannel == "Snk") {
                // 角色每次升级升级
                HandsomeMiniGameSDK.channelSDK.uploadInfo(1);
            }
        }
        if (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid)) {
            if (this.playerData.level === 2) {//海外google资深老板时使玩家评星
                WindowHelper.s_instance.openWnd("CommentFeedbackWindow")
            }
        }
        YouYiAndroidSDK.creating_enter_Level_Role("LevelLog");
        const stamp = PropertyManager.s_instance.get("playerReachLevelStamp");
        stamp[this.playerData.level] = GameDataManager.s_instance.getDateNow();
        ChargeManager.s_instance.checkLevelPackageUnlock();
        ChargeManager.s_instance.checkNewPlayerRisePackageUnlock();
        GameDataManager.s_instance.saveToServer();
        SDKManager.s_instance.onEvent("levelUp", { level: this.playerData.level });
        this.saveData();
    }

    getSlotLevel() {
        return this.playerData.slotLevel;
    }

    upgradeSlotLevel() {
        this.playerData.slotLevel++;
        MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_SLOT_LEVEL, 0, 1);
        this.saveData();
        Dispatcher.dispatchEvent(EventName.addSlot);
    }

    addTrophy(count: number) {
        const limit = MissionManager.s_instance.getMissionLvTbl(this.getLevel()).TrophyMax;
        if (this.playerData.trophy >= limit) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_15);
            return;
        }
        this.playerData.trophy += count;
        KnapsackManager.s_instance.addGoods(2, count);
        StatisticsManager.s_instance.addStatics(StaticsKey.ACC_TROPHY, count);
        Dispatcher.dispatchEvent(EventName.refTrophy);
        this.saveData();
    }

    isTrophyLimit() {
        const limit = MissionManager.s_instance.getMissionLvTbl(this.getLevel()).TrophyMax;
        return this.playerData.trophy >= limit;
    }

    addTrophyByFormulaId(formulaId: number, count: number, orderType: number) {
        let tbl = FormulaManager.s_instance.getFormulaTblById(formulaId);
        let result = tbl.Trophy * count;
        result *= BuffHelper.getOrderThrophyBuff();
        if (!isNaN(Number(GameDef.OrderCoefficient.Trophy[orderType]))) {
            result *= GameDef.OrderCoefficient.Trophy[orderType];
        }
        result = Math.round(result);
        this.addTrophy(result);
        return result;
    }

    getTrophyByFormulaId(formulaId: number, count: number, orderType: number) {
        let tbl = FormulaManager.s_instance.getFormulaTblById(formulaId);
        let result = tbl.Trophy * count;
        result *= BuffHelper.getOrderThrophyBuff();
        if (!isNaN(Number(GameDef.OrderCoefficient.Trophy[orderType]))) {
            if (orderType === OrderType.BossOrder) {
                const buff = BuffHelper.getBossOrderBuff();
                result *= GameDef.OrderCoefficient.Trophy[orderType] + buff;
            } else {
                result *= GameDef.OrderCoefficient.Trophy[orderType];
            }
        }
        result = Math.round(result);
        return result;
    }

    subTrophy(num: number): boolean {
        if (this.playerData.trophy >= num) {
            this.playerData.trophy -= num;
            KnapsackManager.s_instance.subGoods(2, num);
            StatisticsManager.s_instance.addStatics(StaticsKey.ACC_COST_TROPHY, num);
            Dispatcher.dispatchEvent(EventName.refTrophy);
            this.saveData();
            return true;
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_4);
            return false;
        }
    }

    getTrophy() {
        return this.playerData.trophy;
    }

    checkSignIn() {
        if (GameDef.Debug.unlimitSignIn) {
            if (this.playerData.signIn < 7) {
                return true;
            } else {
                return false;
            }
        }
        const tbl = this.signInTbls[this.playerData.signIn];
        if (!tbl) return false;
        const unlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.signIn);
        if (!unlock) return false;
        if (this.playerData.signIn === 0 || DateTool.IsNextDay(this.playerData.signInTime, GameDataManager.s_instance.getDateNow())) {
            return true;
        }
        return false;
    }

    SignIn() {
        const tbl = this.signInTbls[this.playerData.signIn];
        this.playerData.signIn++;
        MissionManager.s_instance.updateMissionProgress(MissionType.SIGN_IN, 0, 1);
        if (tbl.rewardID < 10) {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: tbl.rewardID, count: tbl.rewardCount }] }]);
        } else {
            const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(tbl.rewardID);
            if (materialTbl) {
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: tbl.rewardID, count: tbl.rewardCount }] }]);
            } else {
                EmployeeManager.s_instance.addEmployeeById(tbl.rewardID, true);
            }
        }
        Dispatcher.dispatchEvent(EventName.checkUnlockUI)
        this.playerData.signInTime = GameDataManager.s_instance.getDateNow();
        this.saveData();
    }

    getSignInDay() {
        return this.playerData.signIn;
    }


    isFirstChargeDouble(ChargeId: number) {
        return this.playerData.firstChargeDouble.indexOf(ChargeId) < 0;
    }

    @CLICKLOCK(2)
    chargeDiamond(ChargeId: number) {
        GameDataManager.s_instance.NetWordCheck(() => {
            const ChargeTbl: ChargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(ChargeId);
            SDKManager.s_instance.charge(ChargeTbl.sku)
        })
    }

    getChargeRewardBySku(sku: string, ispink: boolean = false) {
        if (ispink) {
            SDKManager.s_instance.onEvent("PinkCharge", { sku: sku });
        } else {
            SDKManager.s_instance.onEvent("Charge", { sku: sku });
        }
        ChargeManager.s_instance.chargeBySku(sku);
    }

    getFreeDiamondData() {
        this.checkIsNextDay();
        return this.playerData.ChargeFreeDiamond;
    }

    getTodayDiamondGetIdx() {
        return this.playerData.freeDiamondIdx
    }

    setTodayDiamondGetIdx(index: number[]) {
        this.playerData.freeDiamondIdx = index;
        this.saveData();
    }

    addVideoCount() {
        this.checkIsNextDay();
        this.playerData.ChargeFreeDiamond.todayVideoCount++;
        this.saveData();
        if (this.playerData.ChargeFreeDiamond.videoCount < 5) {
            Dispatcher.dispatchEvent(EventName.checkFreeDiamondRedDot);
        }
    }

    getDiamondChargeTbl() {
        return this.DiamondChargeTbls;
    }

    private checkIsNextDay() {
        const isNextDay = DateTool.IsNextDay(this.playerData.ChargeFreeDiamond.stamp, GameDataManager.s_instance.getDateNow());
        if (isNextDay) {
            this.playerData.ChargeFreeDiamond = new FreeDiamondData(GameDataManager.s_instance.getDateNow());
            this.playerData.diamondGiftCount = 0;
            this.playerData.rubbishDimaond = 0;
            this.playerData.thiefDiamond = 0;
            this.playerData.freeDiamondIdx = [];
            this.playerData.materialObtain = {};
            this.playerData.materialDiamondObtain = {};
            this.playerData.shopGiftArr = [];
            this.playerData.FreeDiamondTime = 0;
            this.saveData();
        }
    }

    isRecharge() {
        return this.playerData.isRecharge;
    }

    /**
     * 首充礼包红点
     * @returns 
     */
    isShowFirstPackageRedDot() {
        // 没有充值的时候首充 红点亮着
        if (!this.playerData.isRecharge) return true;
        if (this.canObtainFirstPackage(1)) return true;
        if (this.canObtainFirstPackage(2)) return true;
        if (this.canObtainFirstPackage(3)) return true;
        return false;
    }

    /**
     * 首充礼包展示
     * @returns 
     */
    isShowFirstPackage() {
        // 三天领取完后再消失
        return !(this.playerData.firstPackageGet[0])//&& this.playerData.firstPackageGet[1] && this.playerData.firstPackageGet[2]);
    }

    /**
     * 计算天数
     * @returns 
     */
    getPassDay() {
        return DateTool.getDayPass(this.playerData.RechargeTime, GameDataManager.s_instance.getDateNow());
    }

    /**
     * 是否可以领取礼包
     * @param day 第几天
     * @returns 
     */
    canObtainFirstPackage(day: number) {
        if (!this.playerData.isRecharge) return false;
        // 第一天
        if (day == 1) {
            return !this.playerData.firstPackageGet[day - 1];
        }
        // // 第二天
        // if (day == 2) {
        //     return this.getPassDay() > 1 && !this.playerData.firstPackageGet[day - 1];
        // }
        // // 第三天
        // if (day == 3) {
        //     return this.getPassDay() > 2 && !this.playerData.firstPackageGet[day - 1];
        // }
        return false;
    }

    /**
     * 领取首充礼包
     * @param dayNubmer 领取第几天的
     */
    obtainFirstPackageReward(dayNubmer: number) {
        let _firstData: FirstpackageTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFirstpackageTbl())[dayNubmer - 1];
        let awardArr = [];
        if (dayNubmer == 1) {
            const id1 = _firstData.Material[0];
            // const id2 = _firstData.Material[2];
            this.playerData.firstPackageGet[0] = true;
            EmployeeManager.s_instance.addEmployeeById(id1, true, () => {
                // EmployeeManager.s_instance.addEmployeeById(id2, true, () => {
                //     // console.log("test- addEmployeeById callBack")
                //     // console.log("test- GetFirstDepositEmployeeLevel", PlayerManager.s_instance.getData().GetFirstDepositEmployeeLevel)
                // PlayerManager.s_instance.getData().GetFirstDepositEmployeeLevel = 1
                // Dispatcher.dispatchEvent(EventName.GetFirstDepositEmployee)
                // })
            });

            // 增加材料
            for (let i = 2; i < _firstData.Material.length; i += 2) {
                let _materisl_id = _firstData.Material[i];
                let _materisl_num = _firstData.Material[i + 1];
                awardArr.push({ id: _materisl_id, count: _materisl_num });
            }
            // 打开奖励弹窗
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                // if (this.playerData.firstPackageGet[2]) {
                WindowHelper.s_instance.closeWnd(WindowName.FirstPackage, () => {
                    PlayerManager.s_instance.getData().GetFirstCharge = 1
                    Dispatcher.dispatchEvent(EventName.GetFirstCharge)
                })
                // }
            }, [{ reward: awardArr }]);
        }
        // else {
        //     // 增加金币
        //     if (_firstData.Coin > 0) awardArr.push({ id: 0, count: _firstData.Coin });
        //     // 增加钻石
        //     if (_firstData.Diamond > 0) awardArr.push({ id: 1, count: _firstData.Diamond });
        //     // 增加材料
        //     for (let i = 0; i < _firstData.Material.length; i += 2) {
        //         let _materisl_id = _firstData.Material[i];
        //         let _materisl_num = _firstData.Material[i + 1];
        //         awardArr.push({ id: _materisl_id, count: _materisl_num });
        //     }
        //     // 打开奖励弹窗
        //     WindowHelper.s_instance.openWnd("Congratulation", () => {
        //         if (this.playerData.firstPackageGet[2]) {
        //             WindowHelper.s_instance.closeWnd(WindowName.FirstPackage, () => {

        //             })
        //         }
        //     }, [{ reward: awardArr }]);
        //     this.playerData.firstPackageGet[dayNubmer - 1] = true;
        // }
        Dispatcher.dispatchEvent(EventName.refFirstPackage);
        Dispatcher.dispatchEvent(EventName.fristPackage);
        this.saveData();
    }

    isClearAd() {
        return this.playerData.clearAd;
    }
    //18月卡档或者免广告都可以解锁离线制作功能
    isAutoMake() {
        return this.isClearAd() || PropertyManager.s_instance.isClearAdWeed()
    }

    //首充双倍重置
    resetFirstDouble() {
        this.playerData.firstChargeDouble = [];
    }
    isSkipAd() {
        return this.isClearAd() ||
            PropertyManager.s_instance.isClearAdTime() ||
            PropertyManager.s_instance.isClearAdWeed()
    }
    //
    resetPromotionRecharge() {
        this.playerData.PromotionRecharge = [];
    }
    //促销页面
    checkOpenPromotionRecharge(): boolean {
        let promotionItem = GameActivity.PromotionRecharge.filter(item => {
            let now = GameDataManager.s_instance.getDateNow();
            return now >= item.startTime && now <= item.endTime;
        })
        return promotionItem.length === 1 && this.playerData.PromotionRecharge.indexOf(promotionItem[0].id) === -1;
    }
    getPromotionRecharge() {
        return this.playerData.PromotionRecharge;
    }
    PromotionRecharge(id: number) {
        if (GameActivity.PromotionRecharge.some(item => item.id === id) && this.playerData.PromotionRecharge.indexOf(id) === -1) {
            if (this.checkOpenPromotionRecharge()) {
                PlayerManager.s_instance.chargeDiamond(id);
            }
        }
    }
    PromotionRechargeSucc(tbl: ChargeTbl) {
        this.playerData.PromotionRecharge.push(tbl.id);
        let items = GetRewardHelper.getRewardListByList(tbl.Material)
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: items }]);
        Dispatcher.dispatchEvent(EventName.refPromotionRecharge);
    }
    //周末促销礼包
    //
    checkOpenPromotionRechargeWeekDay(): boolean {
        let now = GameDataManager.s_instance.getDateNow();
        let weekDayEnding = DateTool.getWeekEndingTime(now)
        return now >= weekDayEnding - DateTool.OneDay * 2 && now <= weekDayEnding
    }
    resetPromotionRechargeWeekDay() {
        this.playerData.PromotionRechargeWeekdayEx = {};
    }
    checkIsChargeAll() {
        let now = GameDataManager.s_instance.getDateNow();
        let week = DateTool.getWeekCountFromGMT(now)
        let chargeRecord = this.playerData.PromotionRechargeWeekdayEx[week]
        let Recharge = chargeRecord || []
        let lv = PlayerManager.s_instance.getLevel()
        let chargeAll = GameActivity.PromotionRechargeWeekDay.every(item => {
            if (item.id === 2116 && lv < 8) {//这条充值未到等级不开启
                return true;
            } else {
                return Recharge.includes(item.id);
            }
        })
        return chargeAll
    }
    getPromotionRechargeWeekDay() {
        return this.playerData.PromotionRechargeWeekdayEx;
    }
    PromotionRechargeWeekDay(id: number) {
        PlayerManager.s_instance.chargeDiamond(id);
        return
        let now = GameDataManager.s_instance.getDateNow();
        let week = DateTool.getWeekCountFromGMT(now)
        if (GameActivity.PromotionRechargeWeekDay.some(item => item.id === id)) {
            let chargeRecord = this.playerData.PromotionRechargeWeekdayEx[week]
            let Recharge = chargeRecord || []
            if (!Recharge.includes(id) && this.checkOpenPromotionRechargeWeekDay()) {
                PlayerManager.s_instance.chargeDiamond(id);
            }
        }
    }
    PromotionRechargeWeekDaySucc(chargeTbl: ChargeTbl) {
        let now = GameDataManager.s_instance.getDateNow();
        let week = DateTool.getWeekCountFromGMT(now)
        if (!this.playerData.PromotionRechargeWeekdayEx[week]) {
            this.playerData.PromotionRechargeWeekdayEx[week] = []
        }
        const tbls: WeekendGiftTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllWeekendGiftTbl());
        let tbl2 = tbls.filter((tbl) => {
            return tbl.packageId == chargeTbl.id
        })[0]

        this.playerData.PromotionRechargeWeekdayEx[week].push(tbl2.id)
        let items = GetRewardHelper.getRewardListByList(chargeTbl.Material)
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: items }]);
        Dispatcher.dispatchEvent(EventName.refPromotionRechargeWeekday);
    }
    getEmployeeSortDisable() {
        return this.playerData.EmployeeSortDisable
    }
    setEmployeeSortDisable(list: number[]) {
        this.playerData.EmployeeSortDisable = list
    }
    // 获取商店礼包数组
    get shopGiftArr() {
        return this.playerData.shopGiftArr;
    }

    set shopGiftArr(arr) {
        this.playerData.shopGiftArr = arr;
        this.saveData();
    }

    get<T extends keyof typeof this.playerData>(key: T): typeof this.playerData[T] {
        return this.playerData[key];
    }

    set<T extends keyof typeof this.playerData>(key: T, value: typeof this.playerData[T]) {
        this.playerData[key] = value;
    }

    /**累加充值次数 */
    addRechargeNum() {
        this.getData().rechargeNum++
        Dispatcher.dispatchEvent(EventName.AddRechargeNum)
    }

    isAllGetReward() {
        let tbls = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllContinuedPackageTbl()
        );
        let a = PlayerManager.s_instance.getData().haveRechargeReward.find((d) => {
            if (d == tbls[tbls.length - 1].id) {
                return d
            }
        })
        if (a)
            return true

        return false
    }

    isGetRechargeReward() {
        let isHaveReward = (num) => {
            let data = PlayerManager.s_instance.getData().haveRechargeReward.find((d) => {
                if (d == num)
                    return d
            })
            if (data) {
                return true
            }
            return false
        }
        let tbls = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllContinuedPackageTbl()
        );
        let tbl = tbls.find((d) => {
            if (PlayerManager.s_instance.getData().rechargeNum >= d.num && !isHaveReward(d.id))
                return d
        })
        if (tbl)
            return true

        return false
    }

    /**新礼包兼容 */
    newPackCompatible() {
        // let getFirstpackage = () => {
        //     return this.playerData.firstPackageGet[0]
        // }
        // let showBuySSEmployee: boolean = true

        // if (getFirstpackage() && this.playerData.GetFirstDepositEmployeeLevel === 0) {
        //     showBuySSEmployee = false
        //     this.playerData.GetFirstDepositEmployeeLevel = 1
        //     Dispatcher.dispatchEvent(EventName.GetFirstDepositEmployee)
        // }

        let isHas = () => {
            let arr = [50012, 50013, 50015, 2019, 2069, 2097]
            for (let i = 0; i < arr.length; i++) {
                const element = arr[i];
                if (ChargeManager.s_instance.getData().hasBuyNewPlayerPackage.includes(element))
                    return true
            }
            return false
        }
        // console.log("this.playerData.BuyEmployeeLevel =", this.playerData.BuyEmployeeLevel)
        // if (showBuySSEmployee && (isHas() && this.playerData.BuyEmployeeLevel === 0)) {
        //     this.playerData.BuyEmployeeLevel = 1
        //     // Dispatcher.dispatchEvent(EventName.BuySSEmployee)
        // }

        // if ((isHas() && this.playerData.GetFirstCharge === 0)) {
        //     this.playerData.GetFirstCharge = 1
        //     Dispatcher.dispatchEvent(EventName.GetFirstCharge)
        // }


        this.isBuyPackage()
    }

    isBuyPackage() {

        if (PackManager.s_instance.getData().newRules[45].accCount == 1) {
            if (PlayerManager.s_instance.getData().BuyNurse == 0) {
                PlayerManager.s_instance.getData().BuyNurse = 2
            }
            if (!PlayerManager.s_instance.getData().BuySS[0] && PlayerManager.s_instance.getData().BuyNurse == 1) {
                PlayerManager.s_instance.getData().BuyNurse = 2
                PlayerManager.s_instance.getData().BuySS[0] = true
            }
        }
        if (PackManager.s_instance.getData().newRules[46].accCount == 1) {
            if (PlayerManager.s_instance.getData().BuySnowman == 0) {
                PlayerManager.s_instance.getData().BuySnowman = 2
            }
            if (!PlayerManager.s_instance.getData().BuySS[1] && PlayerManager.s_instance.getData().BuySnowman == 1) {
                PlayerManager.s_instance.getData().BuySnowman = 2
                PlayerManager.s_instance.getData().BuySS[1] = true
            }
        }
        if (PackManager.s_instance.getData().newRules[47].accCount == 1) {
            if (PlayerManager.s_instance.getData().BuyWukong == 0) {
                PlayerManager.s_instance.getData().BuyWukong = 2
            }
            if (!PlayerManager.s_instance.getData().BuySS[2] && PlayerManager.s_instance.getData().BuyWukong == 1) {
                PlayerManager.s_instance.getData().BuyWukong = 2
                PlayerManager.s_instance.getData().BuySS[2] = true
            }
        }
        if (PackManager.s_instance.getData().newRules[48].accCount == 1) {
            if (PlayerManager.s_instance.getData().BuyToad == 0) {
                PlayerManager.s_instance.getData().BuyToad = 2
            }
            if (!PlayerManager.s_instance.getData().BuySS[3] && PlayerManager.s_instance.getData().BuyToad == 1) {
                PlayerManager.s_instance.getData().BuyToad = 2
                PlayerManager.s_instance.getData().BuySS[3] = true
            }
        }
        const tbls: NewPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPackageTbl());
        let BuyNurseTbl = tbls.find((tbl) => { return tbl.packageId == 2019 })

        if (ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyNurseTbl.id) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyNurseTbl.packageId) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyNurseTbl.id2)) {
            if (PlayerManager.s_instance.getData().BuyNurse == 0) {
                PlayerManager.s_instance.getData().BuyNurse = 1
            }
            Dispatcher.dispatchEvent(EventName.BuyNurse)
        }
        let BuySnowmanTbl = tbls.find((tbl) => { return tbl.packageId == 2069 })
        if (ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuySnowmanTbl.id) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuySnowmanTbl.packageId) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuySnowmanTbl.id2)) {
            if (PlayerManager.s_instance.getData().BuySnowman == 0) {
                PlayerManager.s_instance.getData().BuySnowman = 1
            }
            Dispatcher.dispatchEvent(EventName.BuySnowman)
        }
        let BuyWukongTbl = tbls.find((tbl) => { return tbl.packageId == 2267 })
        if (ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyWukongTbl.id) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyWukongTbl.packageId) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyWukongTbl.id2)) {
            if (PlayerManager.s_instance.getData().BuyWukong == 0) {
                PlayerManager.s_instance.getData().BuyWukong = 1
            }
            Dispatcher.dispatchEvent(EventName.BuyWukong)
        }
        let BuyToadTbl = tbls.find((tbl) => { return tbl.packageId == 2097 })
        if (ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyToadTbl.id) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyToadTbl.packageId) ||
            ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(BuyToadTbl.id2)) {
            if (PlayerManager.s_instance.getData().BuyToad == 0) {
                PlayerManager.s_instance.getData().BuyToad = 1
            }
            Dispatcher.dispatchEvent(EventName.BuyToad)
        }
    }
}

class PlayerData {

    constructor(
        public level: number = 0,
        public money: number,
        public diamond: number,
        public trophy: number,
        public slotLevel: number = 1,
        public signIn: number = 0,
        public signInTime: number = GameDataManager.s_instance.getDateNow(),
        public materialObtain: { [facilityId: number]: number } = {},
        public materialDiamondObtain: { [facilityId: number]: number } = {},
        public firstChargeDouble: number[] = [],
        public firstPackageGet: boolean[] = [false, false, false], // 获取首充三天
        public ChargeFreeDiamond: FreeDiamondData = new FreeDiamondData(GameDataManager.s_instance.getDateNow()),
        public diamondGiftCount: number = 0,//钻石礼包数量
        public rubbishDimaond: number = 0,
        public thiefDiamond: number = 0,
        public freeDiamondIdx: number[] = [],
        public clearAd: boolean = false,
        public shopGiftArr: number[][] = [],
        public isRecharge: boolean = false, // 是否充值
        public RechargeTime: number = null, // 充值时间
        public giftReward: number = 0,//礼包数量
        public FreeDiamondTime: number = 0,//免费钻石礼包时间
        public TimePackSumtype11: number = 0,
        public TimePackSumtype12: number = 0,
        public TimePackSumtype13: number = 0,
        public PromotionRecharge: number[] = [],//购买促销礼包的记录
        public PromotionRechargeWeekdayEx: { [week: number]: number[] } = {},//购买周末促销礼包的记录,week，指0开始的周数
        public EmployeeSortDisable: number[] = [],//1代表所有限定，2代表所有非限定唯一其余则为员工id
        public IsGetRadarUpgradeMaterial: boolean = false,//是否领取下架雷达升级材料
        public IsGetSkinMaterial: boolean = false,//是否领取下架皮肤奖励

        public BuyEmployeeLevel: number = 0,//领取s员工开启对应礼包推送
        public GetFirstDepositEmployeeLevel: number = 0,//购买ss员工开启对应礼包推送
        public GetFirstCharge: number = 0,//首次充值推送ss礼包

        public rechargeNum: number = 0,//首次充值次数
        public haveRechargeReward: number[] = [],//领取首冲奖励

        public isResetFirst: boolean = true,

        public BuyNurse: number = 0,//护士
        public BuySnowman: number = 0,//雪人
        public BuyWukong: number = 0,//悟空
        public BuyToad: number = 0,//鱿鱼

        public BuySS: boolean[] = [false, false, false, false]
    ) { }
}

export class FreeDiamondData {
    constructor(
        public stamp: number,
        public todayVideoCount: number = 0,
        public videoCount: number = 0,
        public isGet: boolean = false
    ) { }
}