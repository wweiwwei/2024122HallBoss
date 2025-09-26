import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import { MaterialTbl } from "../tblDataManager/MaterialTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import TSUtil from "../Utils/TSUtil";
import EmailManager, { EmailData, LocalEmail } from "./EmailManager";
import EmployeeManager, { EmployeeExp } from "./EmployeeManager";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import { MateriaiItemType } from "./KnapsackManager";
import PlayerManager from "./PlayerManager";

//数据过滤相关接口
type PickBy<Base, TargetType> = {
    [Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];

// 属性管理
export default class PropertyManager extends BaseMgr {
    protected id: string = "Property";
    protected localDataKey = GameDef.PropertyData;
    private static _instance: PropertyManager = null;
    private _propertyData: PropertyData;
    private headFrameTbls: MaterialTbl[] = [];
    public static get s_instance(): PropertyManager {
        if (!PropertyManager._instance) {
            PropertyManager._instance = new PropertyManager();
        }
        return PropertyManager._instance;
    }

    constructor() {
        super();
        this._propertyData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        if (this._propertyData == null) {
            this._propertyData = new PropertyData(nowTime, nowTime - DateTool.getDayTime(nowTime));
            if (this._propertyData["timeFundChargeCount"] == 1 && this._propertyData["timeFundChargeTIme"] == 0 && nowTime >= 1643299200000 && nowTime <= 1644940800000) {
                //1.29 时间戳1643299200000
                this._propertyData["timeFundChargeTIme"] = 1643299200000;
            } else if (this._propertyData["timeFundChargeTIme"] != 0 && nowTime >= 1644940800000) {
                // 2.15 时间戳1644940800000
                if (this._propertyData["isTimeFundCharge"] == 1 && this._propertyData["topupTimeFundChargeData"].length >= 14) {
                    this._propertyData["timeFundChargeTIme"] = 0;
                    this._propertyData["timeFundChargeCount"] += 1;
                } else if (this._propertyData["isTimeFundCharge"] == 0) {
                    this._propertyData["timeFundChargeTIme"] = 0;
                    this._propertyData["timeFundChargeCount"] += 1;
                }
            }
        } else {
            if (!this._propertyData["accEmployeePowerCost"]) {
                this._propertyData["accEmployeePowerCost"] = 0;
            }
            if (!this._propertyData["timeNorseData"]) {
                this._propertyData["timeNorseData"] = { isShow: false, time: 0, isGet: false };
            }
            if (!this._propertyData["upgradeCount"]) {
                this._propertyData["upgradeCount"] = 0;
            }
            // 直升礼包恢复 三天后
            let oldTime = this._propertyData.stamp - DateTool.getDayTime(this._propertyData.stamp); // 注册当天时间(取当天是时间)
            let nowTime = GameDataManager.s_instance.getDateNow() - DateTool.getDayTime(GameDataManager.s_instance.getDateNow());// 现在时间取当天
            if (DateTool.getDayPass(oldTime, nowTime) >= 3 && !this._propertyData["timeUpgradeData"].isGet && this._propertyData["upgradeCount"] == 0) {
                this._propertyData["upgradeCount"] += 1;
                this._propertyData["timeUpgradeData"] = { isShow: false, time: 0, isGet: false };
            }

            if (!this._propertyData["timeUpgradeData"]) {
                this._propertyData["timeUpgradeData"] = { isShow: false, time: 0, isGet: false };
            }
            if (!this._propertyData["rewardVideoData"]) {
                this._propertyData["rewardVideoData"] = {
                    VideoGet: [], //已获取的视频奖励
                    PointGet: [], //已获取的积分奖励
                    video: 0, //今日视频次数
                    point: 0, //累计积分
                    stamp: 0, //上次观看视频的时间
                } //开发者报恩
            }
            if (!this._propertyData["cumulativeVideo"]) {
                this._propertyData["cumulativeVideo"] = 0;
            }
            if (!this._propertyData["isFirstPay"]) {
                this._propertyData["isFirstPay"] = false;
            }
            if (!this._propertyData["fieldGuideEmployee"]) {
                this._propertyData["fieldGuideEmployee"] = [];
                // 把已经存在的员工记录上去
                for (let i = 0; i < EmployeeManager.s_instance.getEmployeeList().length; i++) {
                    if (this._propertyData["fieldGuideEmployee"].indexOf(EmployeeManager.s_instance.getEmployeeList()[i].getId()) == -1) {
                        this._propertyData["fieldGuideEmployee"].push(EmployeeManager.s_instance.getEmployeeList()[i].getId());
                    }
                }
            }
            if (!this._propertyData["recruitStaffFloor"]) {
                this._propertyData["recruitStaffFloor"] = 0;
            }
            if (!this._propertyData["recruitStaffS_Card"]) {//S_FragSelected
                this._propertyData["recruitStaffS_Card"] = 0;
            }
            if (!this._propertyData["PersonalData"]) {
                this._propertyData["PersonalData"] = { name: "老板你好", isFirst: true, head: 12003, headArr: [12003] };
                let type = this._propertyData["fieldGuideEmployee"].map(e => e);
                this._propertyData["PersonalData"].headArr = type;
            }
            if (!this._propertyData["fundChargeCount"]) {
                this._propertyData["fundChargeCount"] = 0;
            }
            if (!this._propertyData["timeFundChargeTIme"]) {
                this._propertyData["timeFundChargeTIme"] = 0;
            }

            if (!this._propertyData["timeFundChargeCount"]) {
                this._propertyData["timeFundChargeCount"] = 1;
            }
            if (!this._propertyData["isTimeFundCharge"]) {
                this._propertyData["isTimeFundCharge"] = 0;
            }
            if (!this._propertyData["freeTimeFundChargeData"]) {
                this._propertyData["freeTimeFundChargeData"] = [];
            }
            if (!this._propertyData["topupTimeFundChargeData"]) {
                this._propertyData["topupTimeFundChargeData"] = [];
            }

            if (!this._propertyData["TimePacks"]) {
                this._propertyData["TimePacks"] = { hasGet: [], open: {} };
            }
            if (!this._propertyData["SkillResetPackInfo"]) {
                this._propertyData["SkillResetPackInfo"] = {
                    accTime: 0,
                    nextPackTime: 10,
                };
            }
            if (!this._propertyData["RecruitingData"]) {
                this._propertyData["RecruitingData"] = { isShow: false, time: 0, GetCount: [] }
            }
            if (!this._propertyData["AccumulativeLevelSEmployee"]) {
                this._propertyData["AccumulativeLevelSEmployee"] = EmployeeManager.s_instance.getEmployeeList().filter(e => e.getQuality() >= 3).length;
            }
            if (!this._propertyData["FreeVideoConfig"]) {
                if (PlayerManager.s_instance.isClearAd()) {
                    // 开启了去广告
                    this._propertyData["FreeVideoConfig"] = {
                        Make: GameDef.FreeVideoConfig.Make, // 批量制作
                        ExploreSpeedUp: GameDef.FreeVideoConfig.ExploreSpeedUp,  // 探险加速次数
                        ShopFreeUpdate: GameDef.FreeVideoConfig.ShopFreeUpdate, // 商店免费刷新次数
                        freeRecruit: GameDef.FreeVideoConfig.freeRecruit, // 免费招募
                        freeBaptizeProperty: GameDef.FreeVideoConfig.freeBaptizeProperty,// 免费洗练属性
                        freeBaptizeSkill: GameDef.FreeVideoConfig.freeBaptizeSkill,    // 免费洗练技能
                    }
                } else {
                    this._propertyData["FreeVideoConfig"] = {
                        Make: [0, 0], // 批量制作
                        ExploreSpeedUp: 0,  // 探险加速次数
                        ShopFreeUpdate: 0, // 商店免费刷新次数
                        freeRecruit: 0, // 免费招募
                        freeBaptizeProperty: 0,// 免费洗练属性
                        freeBaptizeSkill: 0,    // 免费洗练技能
                    }
                }
            }
            if (!this._propertyData["mineMaxFloor"]) {
                this._propertyData["mineMaxFloor"] = 0;
            }

            if (!this._propertyData["rightBtnOne"]) {
                this._propertyData["rightBtnOne"] = [0, 0, 0, 0];
                if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.monthCard)) {
                    this._propertyData["rightBtnOne"][0] = 1;
                } else if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.Fund)) {
                    this._propertyData["rightBtnOne"][1] = 1;
                } else if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.charge)) {
                    this._propertyData["rightBtnOne"][2] = 1;
                } else if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.clearAd) &&
                    !PlayerManager.s_instance.isClearAd()) {
                    this._propertyData["rightBtnOne"][3] = 1;
                }
            }

            if (!this._propertyData["makeVideoData"]) {
                this._propertyData["makeVideoData"] = [] as MakeVideoData[];
            } else {
                //将旧数据转换为新数据结构
                if (!(this._propertyData["makeVideoData"] instanceof Array)) {
                    let combineDate: {
                        makeId: number,
                        time: number,
                        maxCount: number,
                        finalCount: number,
                        foodData: [], // 扣除的食物总和
                        oneTime: number,
                        freeRadom: number,
                    } = this._propertyData["makeVideoData"]//尝试兼容旧数据

                    this._propertyData["makeVideoData"] = [] as MakeVideoData[];

                    try {
                        let combine: MakeVideoData = new MakeVideoData();
                        if (combineDate.makeId !== 0) {
                            combine.makeId = combineDate.makeId;
                            combine.time = combineDate.time;
                            combine.maxCount = combineDate.maxCount;
                            combine.finalCount = combineDate.finalCount;
                            combine.foodData = combineDate.foodData;
                            combine.freeRadom = combineDate.freeRadom;
                            combine.autoUpdateShowNow = 0;
                            this._propertyData["makeVideoData"].push(combine)
                        }
                    }
                    catch (e) {
                        console.log(e)
                    }
                }
            }
            this._propertyData["makeVideoData"].forEach(data => {
                if (data.oneTime < 1) data.oneTime = 1;
            })

            if (!this._propertyData["miniGameUser_info"]) {
                this._propertyData["miniGameUser_info"] = {
                    nowLevel: 1,
                    power: GameDef.miniGameConfig.PowerInit,
                    ItemNum: 3,
                    giftCount: 0,
                    getAward: 0
                }
            }

            if (!this._propertyData["isOpenNewMiniGame"]) {
                this._propertyData["isOpenNewMiniGame"] = false;
            }
            if (!this._propertyData["PlayerBaseTeam"] || this._propertyData["PlayerBaseTeam"].length === 0) {
                this.refreshBaseTeam();
            }
            this._propertyData["PlayerBaseTeam"].forEach(data => Reflect.setPrototypeOf(data, EmployeeExp.prototype));
            this._propertyData["PlayerBaseTeam"].forEach(data => data.dataFix());

            if (this._propertyData["timeFundChargeCount"] == 1 && this._propertyData["timeFundChargeTIme"] == 0 && nowTime >= 1643299200000 && nowTime <= 1644940800000) {
                //1.29 时间戳1643299200000
                this._propertyData["timeFundChargeTIme"] = 1643299200000;
            } else if (this._propertyData["timeFundChargeTIme"] != 0 && nowTime >= 1644940800000) {
                // 2.15 时间戳1644940800000
                if (this._propertyData["isTimeFundCharge"] == 1 && this._propertyData["topupTimeFundChargeData"].length >= 14) {
                    this._propertyData["timeFundChargeTIme"] = 0;
                    this._propertyData["timeFundChargeCount"] += 1;
                } else if (this._propertyData["isTimeFundCharge"] == 0) {
                    this._propertyData["timeFundChargeTIme"] = 0;
                    this._propertyData["timeFundChargeCount"] += 1;
                }
            }
            if (!this._propertyData["hasResetDouble"]) {
                this._propertyData["hasResetDouble"] = true;
                PlayerManager.s_instance.resetFirstDouble();
            }
            if (!this._propertyData.hasResetDouble2) {
                this._propertyData.hasResetDouble2 = true;
                PlayerManager.s_instance.resetFirstDouble();
            }
            this._propertyData["FreeVideoConfig"].Make = [0, 0];

            // 字节分享奖励
            if (!this._propertyData["recordAward"]) {
                this._propertyData["recordAward"] = false;
            }

            if (!this._propertyData["addDesktop"]) {
                this._propertyData["addDesktop"] = false;
            }

            // 领取月卡砖石记录
            if (!this._propertyData["getCard1Record"]) {
                this._propertyData["getCard1Record"] = [];
            }
            if (!this._propertyData["getCard2Record"]) {
                this._propertyData["getCard2Record"] = [];
            }
            if (!this._propertyData["ReshopInfo"]) {
                this._propertyData["ReshopInfo"] = {};
            }

            if (!this._propertyData["activity_info_dailyGather"]) this._propertyData.activity_info_dailyGather = 0;
            if (!this._propertyData["activity_info_giftArr"]) this._propertyData.activity_info_giftArr = [];
            if (!this._propertyData["activity_info_freeArr"]) this._propertyData.activity_info_freeArr = [];
            if (!this._propertyData["activity_info_endTime"]) this._propertyData.activity_info_endTime = 0;

            if (!this._propertyData["activity_info_dailyGather_Free"]) this._propertyData.activity_info_dailyGather_Free = 0;
            if (!this._propertyData["activity_info_giftArr_Free"]) this._propertyData.activity_info_giftArr_Free = [];
            if (!this._propertyData["activity_info_freeArr_Free"]) this._propertyData.activity_info_freeArr_Free = [];
            if (!this._propertyData["activity_info_endTime_Free"]) this._propertyData.activity_info_endTime_Free = 0;

            if (!this._propertyData["activity_info_dailyGather_New"]) this._propertyData.activity_info_dailyGather_New = 0;
            if (!this._propertyData["activity_info_giftArr_New"]) this._propertyData.activity_info_giftArr_New = [];
            if (!this._propertyData["activity_info_freeArr_New"]) this._propertyData.activity_info_freeArr_New = [];
            if (!this._propertyData.newPlayerGatherActivityStamp) this._propertyData.newPlayerGatherActivityStamp = -1;

            if (!this._propertyData.hasResetActivity) {
                this._propertyData.hasResetActivity = true;
                this._propertyData.activity_info_dailyGather = 0;
                this._propertyData.activity_info_freeArr = [];
                this._propertyData.activity_info_giftArr = [];
            }

            if (!this._propertyData.dailyLogin) {
                this._propertyData.dailyLogin = {
                    day: 0,
                    stamp: 0,
                } //玩家累计登录天数
            }

            if (!this._propertyData["isClearOneTime"]) this._propertyData["isClearOneTime"] = false;
            if (!this._propertyData["clearOneTime"]) this._propertyData["clearOneTime"] = 0;
            if (!this._propertyData["isClearOneWeek"]) this._propertyData["isClearOneWeek"] = false;
            if (!this._propertyData["clearOneWeekTime"]) this._propertyData["clearOneWeekTime"] = 0;

            if (!this._propertyData["clearTimeCount"]) this._propertyData["clearTimeCount"] = 0;
            if (!this._propertyData["clearWeekCount"]) this._propertyData["clearWeekCount"] = 0;
            if (!this._propertyData["dailyFreeCoin"]) this._propertyData["dailyFreeCoin"] = {
                todayGet: 0,
                nextAvailableTime: 0,
            }
            if (!this._propertyData["dailyFreeDiamond"]) this._propertyData["dailyFreeDiamond"] = {
                todayGet: 0,
                nextAvailableTime: 0,
            }

            if (!this._propertyData["collectAwardIsGet"]) this._propertyData["collectAwardIsGet"] = false;
            if (!this._propertyData["miniGameQueryData"]) this._propertyData["miniGameQueryData"] = null;
            if (!this._propertyData["miniGameIsNextDay"]) this._propertyData["miniGameIsNextDay"] = false;

            if (!this._propertyData.keyActionReport) {
                this._propertyData.keyActionReport = {};
            }
            if (typeof this._propertyData.challengeRefCountOneDay !== 'number') {
                this._propertyData.challengeRefCountOneDay = 0;
            }
            if (!this._propertyData.playerReachLevelStamp) {
                this._propertyData.playerReachLevelStamp = {};
                const now = GameDataManager.s_instance.getDateNow();
                const lv = PlayerManager.s_instance.getLevel();
                for (let i = 0; i <= lv; i++) {
                    this._propertyData.playerReachLevelStamp[i] = now;
                }
            }

            if (!this._propertyData["isShowPlayerCommunityAndService"]) this._propertyData["isShowPlayerCommunityAndService"] = false;
            if (!this._propertyData.monCard1Data) {
                const origin = this._propertyData.monCard_1
                if (origin.day === 0) {
                    this._propertyData.monCard1Data = new MonthCard()
                } else {
                    const count = Math.round(origin.day / 30)
                    this._propertyData.monCard1Data = new MonthCard(new Array(count).fill(origin.time), origin.getCount)
                }
            }
            if (!this._propertyData.monCard2Data) {
                const origin = this._propertyData.monCard_2
                if (origin.day === 0) {
                    this._propertyData.monCard2Data = new MonthCard()
                } else {
                    const count = Math.round(origin.day / 30)
                    this._propertyData.monCard2Data = new MonthCard(new Array(count).fill(origin.time), origin.getCount)
                }
            }
            this.checkIsNextDay();
            this.saveData();
            this.refreshMonthCardEndTimeCache();
        }
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this._propertyData);
    }

    getData() {
        return this._propertyData;
    }
    resetMiniGameUserinfo() {
        this._propertyData["miniGameUser_info"] = {
            nowLevel: 1,
            power: GameDef.miniGameConfig.PowerInit,
            ItemNum: 3,
            giftCount: 0,
            getAward: 0
        }
    }
    checkIsNextDay() {
        const isNextDay = DateTool.IsNextDay(this._propertyData.stamp, GameDataManager.s_instance.getDateNow());
        if (isNextDay) {
            this._propertyData.stamp = GameDataManager.s_instance.getDateNow();

            this._propertyData.rubbishDimaond = 0;
            this._propertyData.rubbishNail = 0;
            this._propertyData.rubbishHammer = 0;

            this._propertyData.thiefDiamond = 0;
            this._propertyData.thiefNail = 0;
            this._propertyData.thiefHammer = 0;

            this._propertyData.mineDiamond = 0;
            this._propertyData.mineNail = 0;
            this._propertyData.mineHammer = 0;

            this._propertyData.exploreDiamond = 0;

            this._propertyData.show_Spe_Mat_Lack_count = 0;

            this._propertyData.rewardVideoData.VideoGet = [];
            this._propertyData.rewardVideoData.video = 0;

            // 小游戏体力
            this._propertyData.miniGameUser_info.power = GameDef.miniGameConfig.PowerInit;
            this._propertyData.miniGameUser_info.giftCount = 0;
            this._propertyData.miniGameUser_info.getAward = 0;

            if (PlayerManager.s_instance.isClearAd()) {
                // 开启了去广告
                this._propertyData.FreeVideoConfig.Make = GameDef.FreeVideoConfig.Make;
                this._propertyData.FreeVideoConfig.ExploreSpeedUp = GameDef.FreeVideoConfig.ExploreSpeedUp;
                this._propertyData.FreeVideoConfig.ShopFreeUpdate = GameDef.FreeVideoConfig.ShopFreeUpdate;
                this._propertyData.FreeVideoConfig.freeRecruit = GameDef.FreeVideoConfig.freeRecruit;
                this._propertyData.FreeVideoConfig.freeBaptizeProperty = GameDef.FreeVideoConfig.freeBaptizeProperty;
                this._propertyData.FreeVideoConfig.freeBaptizeSkill = GameDef.FreeVideoConfig.freeBaptizeSkill;
            } else {
                this._propertyData.FreeVideoConfig.Make = [0, 0];
                this._propertyData.FreeVideoConfig.ExploreSpeedUp = 0;
                this._propertyData.FreeVideoConfig.ShopFreeUpdate = 0;
                this._propertyData.FreeVideoConfig.freeRecruit = 0;
                this._propertyData.FreeVideoConfig.freeBaptizeProperty = 0;
                this._propertyData.FreeVideoConfig.freeBaptizeSkill = 0;
            }

            // 字节分享奖励
            this._propertyData.recordAward = false;

            // 每月活动 有充值
            this._propertyData.activity_info_dailyGather = 0;
            this._propertyData.activity_info_freeArr = [];
            // 活动 无充值
            this._propertyData.activity_info_dailyGather_Free = 0;
            this._propertyData.activity_info_freeArr_Free = [];
            // // 新人活动
            this._propertyData.activity_info_dailyGather_New = 0;
            this._propertyData.activity_info_freeArr_New = [];
            this._propertyData["dailyFreeCoin"] = {
                todayGet: 0,
                nextAvailableTime: 0,
            }
            this._propertyData["dailyFreeDiamond"] = {
                todayGet: 0,
                nextAvailableTime: 0,
            }
            this._propertyData.challengeRefCountOneDay = 0;
            Dispatcher.dispatchEvent(EventName.refVideoReward);
            Dispatcher.dispatchEvent(EventName.refreshNewDay);
            this.refreshBaseTeam();
        }
    }

    /**获取玩家的数据       
      * @param key 要获取的属性
      * @example
      * this.get("Money");
      */
    get<T extends keyof typeof this._propertyData>(key: T): typeof this._propertyData[T] {
        this.checkIsNextDay();
        if (key == "PlayerBaseTeam" && this._propertyData["PlayerBaseTeam"].length === 0) {
            this.refreshBaseTeam();
        }
        return this._propertyData[key];
    }

    /**设置玩家的数据
     * @param key 要设置的属性
     * @param value 要设置的值
     * @example
     * this.set("Money", 100);
     */
    set<T extends keyof typeof this._propertyData>(key: T, value: typeof this._propertyData[T]) {
        this._propertyData[key] = value;
        this.saveData();
        //可以添加其他逻辑，如：发射事件出去，改变ui表现，实现数据和表现的绑定
    }

    /**改变玩家数值类型的数据，返回当前的数值  
     * @param key 要改变的属性
     * @param changes 变化值  >0表示增加  <0表示减小
     * @param canNegative 改变后的值是否能为负数，可选，默认不能为负数
     * @example
     * //通用：
     * this.change("Money", -100); // 改变后的值如果为负数则会报错，并且改变不生效
     * //特殊：
     * this.change("Money", -100, true); // 改变后的值可以为负数了，改变直接生效
     */

    change(key: PickBy<typeof this._propertyData, number>, changes: number, canNegative = false) {
        let oldData = this.get(key);
        //数据类型检查
        if (typeof oldData == "number") {
            let newData: number = oldData + changes;
            //数据范围检查
            if (canNegative || newData >= 0) {
                this.set(key, <any>newData);
                this.saveData();
            } else {
                console.error("数值变化后为不合法的负数，此次改变不生效!");
            }
        } else {
            console.error("要改变值不是数字类型!");
        }
        // | this.get(key)
        return this.get(key);
    }

    /**
     * 对比大小
     * @param key 要改变的属性
     * @param other 要对比的值
     * @returns 
     */
    contrastSize(key: PickBy<typeof this._propertyData, number>, other: number) {
        let _data = this.get(key);
        //数据类型检查
        if (typeof _data == "number") {
            return _data < other;
        } else {
            console.error("要改变值不是数字类型!");
        }
        return false;
    }

    getMonthCard1Email(): LocalEmail[] {
        const _tb1 = GameDataManager.s_instance.getConfigPool().getChargeTblById(2017);
        const m = this._propertyData.monCard1Data;
        const title = MultilingualAllCode.GameDef.monthCardtetil;
        const des = MultilingualAllCode.GameDef.monthCardDes;
        const newTitle = LanguageTool.paramAppend(title, [MultilingualAllCode.GameDef.monthCard1]);
        const newDes = LanguageTool.paramAppend(des, [MultilingualAllCode.GameDef.monthCard1]);
        const data: LocalEmail[] = [];
        const now = GameDataManager.s_instance.getDateNow();
        for (let i = 0; i < MonthCard.canGetReward(m); i++) {
            data.push({
                coin: 0, // 金币
                desc: newDes, // 邮件内容
                diamond: _tb1.extraDiamond, // 钻石
                id: EmailManager.s_instance.generateLocalEmailId(), // 邮件ID
                isGet: false, // 是否领取
                other: "",  // 其他
                title: newTitle,   // 标题
                userid: Number(GameDataManager.s_instance.getUserId()),   // 用户ID
                validity_time: now + DateTool.OneDay * 365,    // 有效领取时间
                isLocal: true, // 是否本地邮件
                localEmailType: "monthCard1",
            });
        }
        return data;
    }

    getMonthCard2Email(): LocalEmail[] {
        const _tb1 = GameDataManager.s_instance.getConfigPool().getChargeTblById(2018);
        const m = this._propertyData.monCard2Data;
        const title = MultilingualAllCode.GameDef.monthCardtetil;
        const des = MultilingualAllCode.GameDef.monthCardDes;
        const newTitle = LanguageTool.paramAppend(title, [MultilingualAllCode.GameDef.monthCard2]);
        const newDes = LanguageTool.paramAppend(des, [MultilingualAllCode.GameDef.monthCard2]);
        const data: LocalEmail[] = [];
        const now = GameDataManager.s_instance.getDateNow();
        for (let i = 0; i < MonthCard.canGetReward(m); i++) {
            data.push({
                coin: 0, // 金币
                desc: newDes, // 邮件内容
                diamond: _tb1.extraDiamond, // 钻石
                id: EmailManager.s_instance.generateLocalEmailId(), // 邮件ID
                isGet: false, // 是否领取
                other: "",  // 其他
                title: newTitle,   // 标题
                userid: Number(GameDataManager.s_instance.getUserId()),   // 用户ID
                validity_time: now + DateTool.OneDay * 365,    // 有效领取时间
                isLocal: true, // 是否本地邮件
                localEmailType: "monthCard2",
            });
        }
        return data;
    }

    get monthCard1RemainDay() {
        const m = this._propertyData.monCard1Data
        return MonthCard.remainDay(m)
    }

    get monthCard2RemainDay() {
        const m = this._propertyData.monCard2Data
        return MonthCard.remainDay(m)
    }

    buyMonthCard1() {
        const time = DateTool.getTodayWeeHourPass()
        this._propertyData.monCard1Data.begin.push(time)
        this.refreshMonthCardEndTimeCache()
    }

    buyMonthCard2() {
        const time = DateTool.getTodayWeeHourPass()
        this._propertyData.monCard2Data.begin.push(time)
        this.refreshMonthCardEndTimeCache()
    }

    private refreshMonthCardEndTimeCache() {
        this.cacheEnd1 = MonthCard.endTime(this._propertyData.monCard1Data)
        this.cacheEnd2 = MonthCard.endTime(this._propertyData.monCard2Data)
    }

    private cacheEnd1 = -1
    get isMonthCard1() {
        const now = GameDataManager.s_instance.getDateNow()
        // console.log("月卡1", this.cacheEnd1 >= now)
        return this.cacheEnd1 >= now
    }

    private cacheEnd2 = -1
    get isMonthCard2() {
        const now = GameDataManager.s_instance.getDateNow()
        // console.log("月卡2", this.cacheEnd2 >= now)
        return this.cacheEnd2 >= now
    }

    obtainMonthEmail1() {
        this._propertyData.monCard1Data.hasGet += 1
        this._propertyData.getCard1Record.push(new Date().toLocaleDateString());
    }

    obtainMonthEmail2() {
        this._propertyData.monCard2Data.hasGet += 1
        this._propertyData.getCard2Record.push(new Date().toLocaleDateString());
    }

    isOpenTimeFund() {
        return this._propertyData["timeFundChargeTIme"] != 0;
    }

    // 复刻当前玩家队伍
    private refreshBaseTeam() {
        this._propertyData.PlayerBaseTeam = [];
        const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
        EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
        const Limit = FacilityManager.s_instance.getDormitoryCapacity();
        const StaffCount = Math.min(EmployeeList.length, Limit);
        for (let i = 0; i < StaffCount; i++) {
            const copyData = TSUtil.deepCopy(EmployeeList[i]);
            copyData['__proto__'] = EmployeeExp.prototype;
            this._propertyData.PlayerBaseTeam.push(copyData);
        }
    }

    public isClearAdTime(): boolean {
        // 是否购买了一小时体验
        if (this._propertyData.isClearOneTime) {
            // 判断时间是否过了
            let now = GameDataManager.s_instance.getDateNow();
            if (now - this._propertyData.clearOneTime >= DateTool.OneHour) {
                // 过时
                this._propertyData.clearOneTime = 0;
                this._propertyData.isClearOneTime = false;
                this.saveData();
                return false;
            } else {
                // 还没有过时
                return true;
            }
        }
        return false;
    }

    public isClearAdWeed(): boolean {
        if (this._propertyData.isClearOneWeek) {
            // 判断时间是否过了
            let now = GameDataManager.s_instance.getDateNow();
            if (now - this._propertyData.clearOneWeekTime >= (DateTool.OneDay * 7)) {
                // 过时
                this._propertyData.clearOneWeekTime = 0;
                this._propertyData.isClearOneWeek = false;
                this.saveData();
                return false;
            } else {
                // 还没有过时
                return true;
            }
        }
        return false;
    }
    getMakeVideoDataByMakeId(makeId: number): MakeVideoData {
        let ret: MakeVideoData = null;
        for (let item of this.get("makeVideoData")) {
            if (item.makeId === makeId) {
                ret = item;
                break;
            }
        }
        return ret;
    }
    setMakeVideoDataByMakeId(makeId: number, data: MakeVideoData) {
        if (this.getMakeVideoDataByMakeId(makeId)) {
            for (let idx in this.get("makeVideoData")) {
                let item = this.get("makeVideoData")[idx]
                if (item.makeId === makeId) {
                    this.get("makeVideoData")[idx] = data
                    break;
                }
            }
        }
        else {
            this.pushMakeVideoData(data)
        }
    }
    clearMakeVideoDataByMakeId(makeId: number) {
        for (let idx in this.get("makeVideoData")) {
            if (this.get("makeVideoData")[idx].makeId === makeId) {
                this.get("makeVideoData").splice(Number(idx), 1)
            }
        }
    }
    pushMakeVideoData(data: MakeVideoData) {
        if (!this.getMakeVideoDataByMakeId(data.makeId)) {
            this.get("makeVideoData").push(data)
        }
    }
    getHeadFrameTbls() {
        if (this.headFrameTbls.length > 0) {
            return this.headFrameTbls
        } else {
            this.headFrameTbls = (ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()) as MaterialTbl[]).filter(tbl => tbl.Type === MateriaiItemType.headFrame)
            return this.headFrameTbls
        }
    }
}

export class PropertyData {
    constructor(
        public stamp: number,
        public fundChargeTIme: number, // 兑换时间
        public fundChargeCount: number = 1,     // 投资领取次数

        public timeFundChargeTIme: number = 0,  // 开始兑换时间
        public timeFundChargeCount: number = 1,     // 限时投资领取次数
        // 是否购买基金礼包 (0为未购买 1为购买)
        public isTimeFundCharge: number = 0,
        // 记录免费领取和充值领取记录
        public freeTimeFundChargeData: number[] = [],
        public topupTimeFundChargeData: number[] = [],

        // 记录小偷、垃圾、古井的每天上限
        public rubbishDimaond: number = 0,
        public rubbishNail: number = 0,
        public rubbishHammer: number = 0,

        public thiefDiamond: number = 0,
        public thiefNail: number = 0,
        public thiefHammer: number = 0,

        public mineDiamond: number = 0,
        public mineNail: number = 0,
        public mineHammer: number = 0,

        public exploreDiamond: number = 0,

        // 是否购买基金礼包 (0为未购买 1为购买)
        public isFundCharge: number = 0,
        // 记录免费领取和充值领取记录
        public freeFundChargeData: number[] = [],
        public topupFundChargeData: number[] = [],

        public show_Spe_Mat_Lack_count: number = 0, // 展示特殊材料不足次数
        public Exp_stone_count: number = 0, // 展示经验石提示次数
        public Business_Bible_count: number = 0,// 展示商业宝典提示次数

        public monCard_1 = { isTrue: false, time: 0, day: 0, getCount: 0 },    // 解锁第一张月卡的时间
        public monCard_2 = { isTrue: false, time: 0, day: 0, getCount: 0 },    // 解锁第二张月卡的时间

        public accEmployeePowerCost: number = 0, //员工累计体力消耗

        public timeNorseData = { isShow: false, time: 0, isGet: false },// 限时护士角色礼包
        public timeUpgradeData = { isShow: false, time: 0, isGet: false },  // 限时直升礼包
        public upgradeCount = 0,// 第二次开始直升礼包
        public rewardVideoData = {
            VideoGet: [], //已获取的视频奖励
            PointGet: [], //已获取的积分奖励
            video: 0, //今日视频次数
            point: 0, //累计积分
            stamp: 0, //上次观看视频的时间
        }, //开发者报恩

        public cumulativeVideo: number = 0, // 累计视频次数（用户进入游戏开始计算）
        public isFirstPay: boolean = false, // 是否第一次付费

        public fieldGuideEmployee: number[] = [], // 图鉴激活的员工

        public recruitStaffFloor: number = 0, // 招募员工次数
        public recruitStaffS_Card: number = 0,//抽s卡次数

        public PersonalData = { name: "老板你好", isFirst: true, head: 12003, headArr: [12003] }, //玩家名字

        public TimePacks: {
            hasGet: number[];
            open: { [id: number]: number };
        } = {
                hasGet: [],
                open: {},
            }, //限时礼包

        public SkillResetPackInfo = {
            accTime: 0,
            nextPackTime: 10,
        },// 技能重置信息

        public RecruitingData = { isShow: false, time: 0, GetCount: [] }, // 开服奖励

        public AccumulativeLevelSEmployee: number = 0,  // 累计获得S员工

        public FreeVideoConfig = {
            Make: [0, 0], // 批量制作
            ExploreSpeedUp: 0,  // 探险加速次数
            ShopFreeUpdate: 0, // 商店免费刷新次数
            freeRecruit: 0, // 免费招募
            freeBaptizeProperty: 0,// 免费洗练属性
            freeBaptizeSkill: 0,    // 免费洗练技能
        },

        public makeVideoData: MakeVideoData[] = [],
        public mineMaxFloor = 0, //挖矿曾经到达的最大层数
        public rightBtnOne = [0, 0, 0, 0], // 是否第一次解锁

        // 小游戏数据
        public miniGameUser_info = {
            nowLevel: 1,
            power: GameDef.miniGameConfig.PowerInit,
            ItemNum: 3,
            giftCount: 0,
            getAward: 0,
        },

        public isOpenNewMiniGame = false, // 第一次打开小游戏

        public PlayerBaseTeam: EmployeeExp[] = [], //玩家今天的队伍复刻，用于生成外敌和咸鱼敌人

        public hasResetDouble = true, //是否已经重置了首充，2022年春节重置，新玩家默认已重置
        public recordAward = false,  // 字节分享奖励

        public addDesktop = false,  // 字节添加桌面

        public getCard1Record: string[] = [],
        public getCard2Record: string[] = [],
        public ReshopInfo: {
            [id: number]: {
                buyStamp: number,
                hasGet: number[],
            }
        } = {},

        // 有活动礼包的
        public activity_info_dailyGather: number = 0, // 活动
        public activity_info_giftArr: number[][] = [], // 限购的活动礼包
        public activity_info_freeArr: number[][] = [], // 每日免费的活动礼包（每日会重置）
        public activity_info_endTime: number = 0, // 结束时间

        // 没有购买的活动礼包
        public activity_info_dailyGather_Free: number = 0, // 活动
        public activity_info_giftArr_Free: number[][] = [], // 限购的活动礼包
        public activity_info_freeArr_Free: number[][] = [], // 每日免费的活动礼包（每日会重置）
        public activity_info_endTime_Free: number = 0, // 结束时间

        public dailyLogin = {
            day: 0,
            stamp: 0,
        }, //玩家累计登录天数

        // 新手礼包
        public activity_info_dailyGather_New: number = 0, // 活动
        public activity_info_giftArr_New: number[][] = [], // 限购的活动礼包
        public activity_info_freeArr_New: number[][] = [], // 每日免费的活动礼包（每日会重置）
        public newPlayerGatherActivityStamp: number = -1, // 新手活动的时间戳
        // 免广告
        public isClearOneTime: boolean = false,
        public clearOneTime: number = 0,
        public clearTimeCount: number = 0,
        public isClearOneWeek: boolean = false,
        public clearOneWeekTime: number = 0,
        public clearWeekCount: number = 0,

        public buyNurseTime: number = 0, //购买小护士的时间
        public dailyFreeCoin = {
            todayGet: 0,
            nextAvailableTime: 0,
        },// 每日商城免费金币
        public dailyFreeDiamond = {
            todayGet: 0,
            nextAvailableTime: 0,
        },// 每日商城免费钻石

        public collectAwardIsGet: boolean = false, // 奖励
        public miniGameQueryData: any = null,
        public miniGameIsNextDay: boolean = false,
        public keyActionReport: { [key: string]: number } = {}, //已经上报的关键行为
        public challengeRefCountOneDay = 0,//挑战刷新，一天两次以上需要花费钻石
        public hasResetDouble2 = true, //是否已经重置了首充，2022年6月17日，，新玩家默认已重置
        public playerReachLevelStamp: {
            [lv: number]: number
        } = { 0: GameDataManager.s_instance.getDateNow() }, //玩家到达的等级时间戳
        public hasResetActivity = true, //是否已经重置了活动，2022年7月25日，新玩家默认已重置

        public isShowPlayerCommunityAndService: boolean = false, // 是否首充展示
        public monCard1Data: MonthCard = new MonthCard(),
        public monCard2Data: MonthCard = new MonthCard(),
        public totalVideoCount: number = 0, // 累计看视频次数
    ) { }
}
export class MakeVideoData {
    constructor(
        public makeId: number = 0,
        public time: number = 0,
        public maxCount: number = 0,
        public finalCount: number = 0,
        public foodData: any[] = [],
        public oneTime: number = 0,
        public freeRadom: number = 0,
        public autoUpdateShowNow: number = 0,
    ) { }
}

/** 月卡计算类 */
export class MonthCard {
    constructor(
        public begin: number[] = [], // 每次购买月卡的时间
        public hasGet: number = 0, // 已经领取的月卡邮件数量
    ) { }

    // 使用静态方法，可以避免json.parse缺少原型链的麻烦

    /** 获取月卡结束时间 */
    static endTime(data: MonthCard) {
        if (data.begin.length === 0) return -1
        let curEndTime = data.begin[0] + DateTool.OneDay * 30
        for (let i = 1; i < data.begin.length; i++) {
            if (data.begin[i] > curEndTime) {
                curEndTime = data.begin[i] + DateTool.OneDay * 30
            } else {
                curEndTime += DateTool.OneDay * 30
            }
        }
        return curEndTime
    }

    /** 剩余多少天 */
    static remainDay(data: MonthCard) {
        const now = GameDataManager.s_instance.getDateNow();
        const endTime = MonthCard.endTime(data)
        if (endTime - now <= 0) return 0
        return Math.ceil((endTime - now) / DateTool.OneDay)
    }

    /** 获取当前可领取邮件数 */
    static canGetReward(data: MonthCard) {
        if (data.begin.length === 0) return 0
        if (data.hasGet >= data.begin.length * 30) return 0
        const now = GameDataManager.s_instance.getDateNow();
        let withoutMonthCardDay = 0 // 空档期
        let curEndTime = data.begin[0] + DateTool.OneDay * 30
        for (let i = 1; i < data.begin.length; i++) {
            if (data.begin[i] > curEndTime) {
                // 有空档期，累加
                withoutMonthCardDay += Math.round((data.begin[i] - curEndTime) / DateTool.OneDay)
                curEndTime = data.begin[i] + DateTool.OneDay * 30
            } else {
                // 没有空档期
                curEndTime += DateTool.OneDay * 30
            }
        }
        // console.log("空档期", withoutMonthCardDay)
        // 可领取天数为现在减去第一次买月卡时间再减中间的月卡空档期
        const totalCanGet = Math.min(Math.ceil((now - data.begin[0]) / DateTool.OneDay) - withoutMonthCardDay, data.begin.length * 30)
        // console.log("可得数量", totalCanGet)
        const curCanGet = totalCanGet - data.hasGet
        return curCanGet > 0 ? curCanGet : 0
    }

}
