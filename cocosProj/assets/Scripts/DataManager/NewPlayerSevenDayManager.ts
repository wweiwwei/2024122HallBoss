import { ActivityObtainState } from "../Window/AncientTree/AncientStarRewardItem";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import NewPlayerSevenDayConfigHelper from "../Helper/ConfigHelper/NewPlayerSevenDayConfigHelper";
import DataHelper from "../Helper/DataHelper";
import TodoList, { TodoKeys } from "../Helper/TodoList";
import WindowHelper from "../Helper/WindowHelper";
import { NewPlayerSevenDayConfigTbl } from "../tblDataManager/NewPlayerSevenDayConfigTbl";
import { NewPlayerSevenDayMissionTbl } from "../tblDataManager/NewPlayerSevenDayMissionTbl";
import { NewPlayerSevenDayRewardTbl } from "../tblDataManager/NewPlayerSevenDayRewardTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool, { GameDate } from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import { LvMissionData, LvMissionDataHelper, FixMissionList, TargetMissionList, MissionState } from "./MissionManager";
import { ItemDataHelper } from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";

const fixActivityCode = 1001

export default class NewPlayerSevenDayManager extends BaseMgr {
    protected id: string = "NewPlayerSevenDayManager";
    protected localDataKey = GameDef.NewPlayerSevenDayData;
    private static _instance: NewPlayerSevenDayManager;

    public static get s_instance(): NewPlayerSevenDayManager {
        if (!NewPlayerSevenDayManager._instance) {
            NewPlayerSevenDayManager._instance = new NewPlayerSevenDayManager();
        }
        return NewPlayerSevenDayManager._instance;
    }

    private _data: NewPlayerSevenDayData;

    constructor() {
        super();
        this._data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    initData() {
        if (!this._data) {
            this._data = new NewPlayerSevenDayData();
        }
    }

    getData() {
        return this._data;
    }

    getMissionTblByDay(day: number): NewPlayerSevenDayMissionTbl[] {
        const code = this.getActivityCode();
        if (!code) { return [] }
        return NewPlayerSevenDayConfigHelper.s_instance.getMissionTblByCodeAndDay(code, day);
    }

    private codeCache: number = null;

    private _refreshActivityCode(): number | null {
        const now = GameDataManager.s_instance.getDateNow();
        // this.checkNewPlayerMissionUnlock();
        if (this._data.newPlayerSevenDayMissionBeginStamp > 0
            && now < this._data.newPlayerSevenDayMissionBeginStamp + DateTool.OneDay * 7) {
            const newPlayConfig = NewPlayerSevenDayConfigHelper.s_instance.getNewPlayerConfigTbl();
            const code = newPlayConfig.activityCode;
            this.missionInit(code);
            this.codeCache = code;
            return code;
        }
        if (PlayerManager.s_instance.getLevel() < 5) return null;
        // 限时活动判断
        const current = NewPlayerSevenDayConfigHelper.s_instance.getCurrentTimeConfigTbl();
        if (current) {
            const code = current.activityCode;
            this.missionInit(code);
            this.codeCache = code;
            return code;
        }
        // 固定活动判定
        const day = (new GameDate()).getDate()
        if (day >= 11 && day <= 17) {
            if (this.checkNeedRefreshFix()) {
                delete this._data.datas[fixActivityCode]
                const date = new GameDate()
                this._data.lastFixRefresh = [date.getFullYear(), date.getMonth() + 1]
            }
            this.codeCache = fixActivityCode
            this.missionInit(fixActivityCode)
            return fixActivityCode
        }
        return null;
    }

    private checkNewPlayerMissionUnlock() {
        const newPlayConfig = NewPlayerSevenDayConfigHelper.s_instance.getNewPlayerConfigTbl();
        if (!newPlayConfig) return;
        if (this._data.newPlayerSevenDayMissionBeginStamp === -1 &&
            PropertyManager.s_instance.get("dailyLogin").day <= 14 &&
            PlayerManager.s_instance.getLevel() >= 1) {
            const now = GameDataManager.s_instance.getDateNow();
            this._data.newPlayerSevenDayMissionBeginStamp = now - DateTool.getDayTime(now);
        }
    }

    // 非常高频调用，缓存结果作为优化，调用isShow的时候会刷新code
    private getActivityCode(): number | null {
        return this.codeCache;
    }

    // 固定活动是否需要刷新了
    private checkNeedRefreshFix() {
        if (!this._data.lastFixRefresh) return true
        const date = new GameDate()
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        return year > this._data.lastFixRefresh[0] || month > this._data.lastFixRefresh[1]
    }

    // 如果任务没有初始化则初始化
    private missionInit(code: number) {
        if (!this._data.datas[code]) {
            const missionTbls = NewPlayerSevenDayConfigHelper.s_instance.getMissionTblByCode(code);
            const missions: { [id: number]: LvMissionData } = {};
            missionTbls.forEach(tbl => {
                // 如果是礼包购买型，则不初始化为任务，因为打表工具的特性，这里改成<=结果可能会有问题
                if (!(tbl.packageId > 0)) {
                    const m = new LvMissionData(tbl.id, LvMissionDataHelper.getMissionInitProgress(tbl), tbl.Require ? tbl.Require : 0);
                    missions[m.id] = m;
                }
            });
            this._data.datas[code] = {
                mission: missions,
                hasCompletePackage: [],
                hasGetPointReward: [],
            }
        }
    }

    getRemainTime() {
        const code = this.getActivityCode();
        if (!code) { return -1 }
        const configTbl = NewPlayerSevenDayConfigHelper.s_instance.getConfigTblByCode(code);
        const now = GameDataManager.s_instance.getDateNow();
        if (configTbl.type === "newPlayer") {
            return this._data.newPlayerSevenDayMissionBeginStamp + DateTool.OneDay * 7 - now;
        } else if (configTbl.type === "time") {
            return Number(configTbl.fundTime[1]) - now;
        } else {
            // const date = new GameDate()
            // const day = date.getDate()
            // const remainDay = 17 - day
            // return date.todayRemainMillisecond() + remainDay * DateTool.OneDay
            //2023/7/19
            return 1689695999000 - GameDataManager.s_instance.getPerformTime()
        }
    }

    isShow() {
        if (!HandsomeMiniGameSDK.isShowPay) return false;
        this._refreshActivityCode();
        return this.getRemainTime() > 0;
    }

    updateProgress(type: number, targetId: number, count: number, extraParam?: any) {
        const code = this.getActivityCode();
        if (!code) return;
        const dataList: LvMissionData[] = ArrayTool.ObjectToArray(this._data.datas[code].mission);
        dataList.forEach(data => {
            const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(data.id);
            if (tbl && tbl.DemandType === type) {
                if (FixMissionList.indexOf(tbl.DemandType) > -1) {
                    data.progress = LvMissionDataHelper.getMissionInitProgress(tbl);
                } else if (TargetMissionList.indexOf(tbl.DemandType) > -1) {
                    if (tbl.TargetId === targetId) {
                        data.progress += count;
                    }
                } else {
                    data.progress += count;
                }
            }
        })
        Dispatcher.dispatchEvent(EventName.refNewPlayerSevenDayMission);
    }

    buyPackage(pakageId: number) {
        const code = this.getActivityCode();
        if (!code) return;
        // 需要如此设计数据的原因在于服务器返回的只是购买了哪个礼包，而没有精确到是针对哪个任务购买礼包
        const hasBuyCount = this._data.datas[code].hasCompletePackage.filter(id => id === pakageId).length;
        const missionId = NewPlayerSevenDayConfigHelper.s_instance.getPackageMissionMapByCode(code)[pakageId][hasBuyCount];
        this._data.datas[code].hasCompletePackage.push(pakageId);
        if (missionId) {
            const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(missionId);
            const item = ItemDataHelper.formatItemsFromList(tbl.Reward);
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                TodoList.s_instance.Next(TodoKeys.CHARGE);
            }, [{ reward: item }]);
            Dispatcher.dispatchEvent(EventName.refNewPlayerSevenDayMission);
        }
    }

    obtainMissionReward(missionId: number) {
        const code = this.getActivityCode();
        if (!code) return;
        const data = this._data.datas[code].mission[missionId];
        if (LvMissionDataHelper.getState(data) === MissionState.FINISH) {
            data.isGet = true;
            const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(missionId);
            const item = ItemDataHelper.formatItemsFromList(tbl.Reward);
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: item }]);
            Dispatcher.dispatchEvent(EventName.refNewPlayerSevenDayMission);
        }
    }

    // 礼包是否已经买过了
    isPackageHasBuy(missionId: number) {
        const code = this.getActivityCode();
        if (!code) return true;
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(missionId);
        const pakageId = tbl.packageId;
        const hasBuyCount = this._data.datas[code].hasCompletePackage.filter(id => id === pakageId).length;
        const index = NewPlayerSevenDayConfigHelper.s_instance.getPackageMissionMapByCode(code)[pakageId].indexOf(missionId);
        return hasBuyCount > index;
    }


    getCurrentDay() {
        const code = this.getActivityCode();
        if (!code) return 1;
        const now = GameDataManager.s_instance.getDateNow();
        const configTbl = NewPlayerSevenDayConfigHelper.s_instance.getConfigTblByCode(code);
        if (configTbl.type === "newPlayer") {
            return Math.ceil((now - this._data.newPlayerSevenDayMissionBeginStamp) / DateTool.OneDay);
        } else if (configTbl.type === "time") {
            return Math.ceil((now - Number(configTbl.fundTime[0])) / DateTool.OneDay);
        } else {
            const date = new GameDate()
            const day = date.getDate()
            return day - 10
        }
    }

    getMissionDataById(id: number) {
        const code = this.getActivityCode();
        if (!code) return null;
        return this._data.datas[code].mission[id];
    }

    obtainPointReward(id: number) {
        const code = this.getActivityCode();
        if (!code) return;
        if (this._data.datas[code].hasGetPointReward.includes(id)) return;
        this._data.datas[code].hasGetPointReward.push(id);
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayRewardTblById(id);
        const items = ItemDataHelper.formatItemsFromList(tbl.Reward);
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: items }]);
        Dispatcher.dispatchEvent(EventName.refNewPlayerSevenDayMissionReward);
    }

    getRewardState(id: number): ActivityObtainState {
        const code = this.getActivityCode();
        if (!code) return ActivityObtainState.canNotObtain;
        if (this._data.datas[code].hasGetPointReward.includes(id)) {
            return ActivityObtainState.hasObtain;
        }
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayRewardTblById(id);
        const pointId = NewPlayerSevenDayConfigHelper.s_instance.getConfigTblByCode(code).pointItem
        const point = KnapsackManager.s_instance.getGoodsById(pointId);
        if (point >= tbl.PointRequire) return ActivityObtainState.canObtain;
        return ActivityObtainState.canNotObtain;
    }

    isShowRedDotByDay(day: number) {
        const tbls = this.getMissionTblByDay(day);
        return tbls.some(tbl => {
            const data = this.getMissionDataById(tbl.id);
            return data && LvMissionDataHelper.getState(data) === MissionState.FINISH;
        })
    }

    isShowRedDot() {
        const code = this.getActivityCode();
        if (!code) return false;
        const currentDay = this.getCurrentDay();
        const datas: LvMissionData[] = ArrayTool.ObjectToArray(this._data.datas[code].mission);
        const hasMissionReward = datas.some(data => {
            const finish = LvMissionDataHelper.getState(data) === MissionState.FINISH;
            const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(data.id);
            if (tbl) {
                const isShowDay = currentDay >= tbl.day;
                return finish && isShowDay;
            }
        });
        // const hasPointReward = Object.keys(GameDataManager.s_instance.getConfigPool().getAllNewPlayerSevenDayRewardTbl()).some(key => {
        //     const id = Number(key);
        //     return this.getRewardState(id) === ActivityObtainState.canObtain;
        // })
        return hasMissionReward;
    }

    getPointRewardTbls(): NewPlayerSevenDayRewardTbl[] {
        const code = this.getActivityCode();
        if (!code) return [];
        return NewPlayerSevenDayConfigHelper.s_instance.getRewardTblByCode(code);
    }

    getConfigTbl(): NewPlayerSevenDayConfigTbl {
        const code = this.getActivityCode();
        if (!code) return null;
        return NewPlayerSevenDayConfigHelper.s_instance.getConfigTblByCode(code);
    }

}

class NewPlayerSevenDayData {
    public datas: {
        [activityCode: number]: {
            mission: { [id: number]: LvMissionData }, // 非礼包购买型任务记录
            hasCompletePackage: number[], // 已经购买的礼包记录
            hasGetPointReward: number[], // 已经领取的积分奖励记录
        }
    } = {};
    public newPlayerSevenDayMissionBeginStamp: number = -1; // 新手七天乐开启的时间，如果未开启则为-1
    public lastFixRefresh: number[] = null; // 记录了上一次固定任务刷新的年和月
}