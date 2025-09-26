import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ToastHelper from "../Helper/ToastHelper";
import { AchievementMissionTbl } from "../tblDataManager/AchievementMissionTbl";
import { DailyMissionTbl } from "../tblDataManager/DailyMissionTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import GuidanceManager from "./GuidanceManager";
import MissionManager, { FixMissionList, LvMissionData, LvMissionDataHelper, MissionState, MissionType, TargetMissionList } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import SDKManager from "./SDKManager";
import TreasureChestManager from "./TreasureChestManager";
import DataHelper from "../Helper/DataHelper";
import { SubAchievementMissionTbl } from "../tblDataManager/SubAchievementMissionTbl";
import GetRewardHelper from "../Helper/GetRewardHelper";

export default class MissionManualManager extends BaseMgr {
    protected id: string = "MissionManual";
    protected localDataKey = GameDef.MissionManualData;
    private static _instance: MissionManualManager;

    public static get s_instance(): MissionManualManager {
        if (!MissionManualManager._instance) {
            MissionManualManager._instance = new MissionManualManager();
        }
        return MissionManualManager._instance;
    }

    private missionManualData: MissionManualData;
    private achievementMissionTbls: AchievementMissionTbl[];
    private dailyMissionTbls: DailyMissionTbl[];
    private subInserts: { [id: number]: SubAchievementMissionTbl };
    private specialAchievementMissionIndex: { [event: string]: number } = {};

    private allAchievementMissionIdList: number[] = []; // 所有主线和插入主线的排序

    constructor() {
        super();
        this.missionManualData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    static release() {
        this._instance = null;
    }

    initData() {
        this.achievementMissionTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllAchievementMissionTbl());
        this.dailyMissionTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllDailyMissionTbl());
        this.achievementMissionTbls.forEach((tbl, index) => {
            if (tbl.SpecialEvent.length > 0) {
                this.specialAchievementMissionIndex[tbl.SpecialEvent] = index;
            }
        })
        this.subInserts = {};
        const SubAchievementMissionTbls: SubAchievementMissionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSubAchievementMissionTbl());
        SubAchievementMissionTbls.forEach(tbl => {
            this.subInserts[tbl.InsertAfter] = tbl;
        })
        const mainIds = this.achievementMissionTbls.map(tbl => tbl.id);
        const insert = (id: number) => {
            this.allAchievementMissionIdList.push(id);
            const tbl = this.subInserts[id];
            if (tbl) insert(tbl.id);
        }
        mainIds.forEach(id => insert(id));
    }

    checkInitData() {
        if (!this.missionManualData) {
            this.missionManualData = new MissionManualData(0, null, GameDataManager.s_instance.getDateNow(), []);
            this.setAchievementMission();
            this.refDailyMission();
        }
        if (!this.missionManualData.subAchievement) {
            this.missionManualData.subAchievement = {
                isInsert: false,
                current: 0
            };
        }

        if (!this.missionManualData.achievementMission) {
            this.setAchievementMission();
        }
        if (this.missionManualData.achievementMission) {
            const id = this.missionManualData.achievementMission.id;
            const tbl = GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(id) || GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(id);
            if (!tbl) {
                this.missionManualData.subAchievement = {
                    isInsert: false,
                    current: 0
                }
                this.setAchievementMission();
            }
        }
    }

    // 修改配置表的时候修复任务数据
    // AchievementDemandFix() {
    //     const tbl = this.achievementMissionTbls[this.missionManualData.achievementMissionIndex];
    //     if (!tbl) return;
    //     if (tbl.Require !== this.missionManualData.achievementMission.demand) {
    //         this.missionManualData.achievementMission.demand = tbl.Require;
    //         this.missionManualData.achievementMission.progress = LvMissionDataHelper.getMissionInitProgress(tbl);
    //         this.saveData();
    //     }
    // }

    getData() {
        return this.missionManualData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.missionManualData);
    }

    setAchievementMission() {
        if (this.missionManualData.subAchievement.isInsert) {
            const tbl = GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(this.missionManualData.subAchievement.current);
            const mission = new LvMissionData(tbl.id, LvMissionDataHelper.getMissionInitProgress(tbl), tbl.Require);
            this.missionManualData.achievementMission = mission;
            this.saveData();
        } else {
            const tbl = this.achievementMissionTbls[this.missionManualData.achievementMissionIndex];
            if (tbl) {
                const mission = new LvMissionData(tbl.id, LvMissionDataHelper.getMissionInitProgress(tbl), tbl.Require);
                this.missionManualData.achievementMission = mission;
            } else {
                this.missionManualData.achievementMission = null;
            }
            this.saveData();
        }
    }

    refDailyMission() {
        this.missionManualData.dailyMissionTime = GameDataManager.s_instance.getDateNow();
        this.missionManualData.dailyMission = [];
        this.dailyMissionTbls.forEach(tbl => {
            const mission = new LvMissionData(tbl.id, 0, tbl.Require);
            this.missionManualData.dailyMission.push(mission);
        })
        this.saveData();
    }

    getMissionManualData() {
        this.isNextDay();
        return this.missionManualData;
    }

    isNextDay() {
        if (DateTool.IsNextDay(this.missionManualData.dailyMissionTime, GameDataManager.s_instance.getDateNow())) {
            this.refDailyMission();
        }
    }

    obtainAchievementMissionReward() {
        if (this.missionManualData.subAchievement.isInsert) {
            SDKManager.s_instance.onEvent("SubMainThread", { index: this.missionManualData.subAchievement.current.toString() });
            const id = this.missionManualData.subAchievement.current;
            const tbl = GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(id);
            PlayerManager.s_instance.addMoney(tbl.RewardCount[0]);
            ToastHelper.showGoodsReward(0, tbl.RewardCount[0]);
            PlayerManager.s_instance.addTrophy(tbl.RewardCount[1]);
            ToastHelper.showGoodsReward(2, tbl.RewardCount[1]);
            if (this.subInserts[this.missionManualData.subAchievement.current]) {
                this.missionManualData.subAchievement.current = this.subInserts[this.missionManualData.subAchievement.current].id;
            } else {
                this.missionManualData.subAchievement.isInsert = false;
                this.missionManualData.subAchievement.current = 0;
                this.missionManualData.achievementMissionIndex++;
            }
            if (tbl.RewardFacility[0]) {
                tbl.RewardFacility.forEach(FacilityId => {
                    FacilityManager.s_instance.addFacilityToStock(FacilityId);
                })
            }
            this.setAchievementMission();
            this.onAchievementMissionComplete(id);
            MissionManager.s_instance.systemUnlockCheck(id);
            this.saveData();
        } else {
            SDKManager.s_instance.onEvent("MainThread", { index: this.missionManualData.achievementMissionIndex.toString() });
            const id = this.missionManualData.achievementMission.id;
            const tbl = GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(id);
            PlayerManager.s_instance.addMoney(tbl.RewardCount[0]);
            ToastHelper.showGoodsReward(0, tbl.RewardCount[0]);
            PlayerManager.s_instance.addTrophy(tbl.RewardCount[1]);
            ToastHelper.showGoodsReward(2, tbl.RewardCount[1]);
            if (this.subInserts[id]) {
                this.missionManualData.subAchievement.isInsert = true;
                this.missionManualData.subAchievement.current = this.subInserts[id].id;
            } else {
                this.missionManualData.achievementMissionIndex++;
            }
            if (tbl.RewardFacility[0]) {
                tbl.RewardFacility.forEach(FacilityId => {
                    FacilityManager.s_instance.addFacilityToStock(FacilityId);
                })
            }
            this.setAchievementMission();
            this.onAchievementMissionComplete(id);
            MissionManager.s_instance.systemUnlockCheck(id);
            this.saveData();
        }
    }

    checkLvMissionUnlock() {
        const unlockIndex = this.achievementMissionTbls.findIndex(tbl => tbl.SpecialEvent === "UnlockLvMission");
        if (this.missionManualData.achievementMissionIndex > unlockIndex) {
            return true;
        } else {
            return false;
        }
    }

    obtainDailyMissionReward(id: number) {
        this.isNextDay();
        this.missionManualData.dailyMission.forEach(data => {
            if (data.id === id) {
                data.isGet = true;
                const tbl = GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(id);
                if (tbl.RewardCount[0]) {
                    PlayerManager.s_instance.addMoney(LvMissionDataHelper.getDynamicMoneyReward(tbl.RewardCount[0]));
                    ToastHelper.showGoodsReward(0, LvMissionDataHelper.getDynamicMoneyReward(tbl.RewardCount[0]));
                }
                if (tbl.RewardCount[1]) {
                    PlayerManager.s_instance.addDiamond(tbl.RewardCount[1]);
                    ToastHelper.showGoodsReward(1, tbl.RewardCount[1]);
                }
                if (tbl.RewardCount[2]) {
                    GetRewardHelper.getItemReward(tbl.RewardCount[2], 1)
                }
            }
        })
        this.onDailyMissionComplete(id);
        this.saveData();
    }

    updateAchievementMissionProgress(type: number, targetId: number, count: number, extraParam?: any) {
        const data = this.missionManualData.achievementMission;
        if (!data) return;
        const tbl = GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(data.id)
            || GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(data.id);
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
        Dispatcher.dispatchEvent(EventName.refAchevementMission);
        this.saveData();
    }

    updateDailyMissionProgress(type: number, targetId: number, count: number, extraParam?: any) {
        this.isNextDay();
        this.missionManualData.dailyMission.forEach(data => {
            const tbl = GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(data.id);
            if (tbl && tbl.DemandType === type) {
                data.progress += count;
            }
        })
        Dispatcher.dispatchEvent(EventName.refDailyMission);
        this.saveData();
    }

    isShowRedDot() {
        let res = false;
        if (this.missionManualData.achievementMission) {
            res = res || LvMissionDataHelper.getState(this.missionManualData.achievementMission) === MissionState.FINISH;
        }
        if (GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.dailyMission)) {
            this.missionManualData.dailyMission.forEach(data => {
                res = res || LvMissionDataHelper.getState(data) === MissionState.FINISH;
            })
        }
        return res;
    }

    isAchieveMissionComplete(id: number) {
        if (!this.missionManualData) return false;
        const targetIdIndex = this.allAchievementMissionIdList.indexOf(id);
        if (id === -1) {
            console.error(`mission id ${id} not exist`);
            return;
        }
        if (!this.missionManualData.achievementMission) return true;
        let currentId: number;
        if (this.missionManualData.subAchievement.isInsert) {
            currentId = this.missionManualData.subAchievement.current;
        } else {
            currentId = this.missionManualData.achievementMission.id;
        }
        const currentIndex = this.allAchievementMissionIdList.indexOf(currentId);
        return currentIndex > targetIdIndex;

        // if (GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(id)) {
        //     if (!this.missionManualData) return false;
        //     const index = this.achievementMissionTbls.findIndex(tbl => tbl.id === id);
        //     const over = this.missionManualData.achievementMissionIndex > index;
        //     let currentPass = false;
        //     if (this.missionManualData.achievementMissionIndex == index) {
        //         currentPass = this.missionManualData.subAchievement.isInsert;
        //     }
        //     return over || currentPass;
        // } else if (GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(id)) {

        // } else {
        //     console.error(`mission id ${id} not exist`);
        // }
    }

    checkSpecialEventUnlock(eventName: string) {
        const index = this.specialAchievementMissionIndex[eventName];
        if (index != null) {
            return this.missionManualData.achievementMissionIndex > index;
        } else {
            return false;
        }
    }

    IsDuringSpecialEvent(eventName: string) {
        const tbl = this.achievementMissionTbls[this.missionManualData.achievementMissionIndex];
        if (tbl) {
            return tbl.SpecialEvent === eventName;
        } else {
            return false;
        }
    }

    //#region callback

    private onDailyMissionComplete(dailyMissionId: number) {
        Dispatcher.dispatchEvent(EventName.refDailyMission);
        MissionManager.s_instance.updateMissionProgress(MissionType.DAILY_MISSION, dailyMissionId, 1);
    }

    private onAchievementMissionComplete(AchievementMissionId: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(AchievementMissionId)
            || GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(AchievementMissionId);
        Dispatcher.dispatchEvent(EventName.refAchevementMission);
        GuidanceManager.s_instance.finishGuidance(tbl.id);
    }

    //#endregion
}

class MissionManualData {
    constructor(
        public achievementMissionIndex: number = 0,
        public achievementMission: LvMissionData = null,
        public dailyMissionTime: number = GameDataManager.s_instance.getDateNow(),
        public dailyMission: LvMissionData[] = [],
        public subAchievement = {
            isInsert: false,
            current: 0
        }
    ) { }
}
