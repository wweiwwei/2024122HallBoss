import WindowName from "../../Window/WindowName";
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import ActivityHelper from "../../Helper/Activitys/ActivityHelper";
import { BattleObjectInfo } from "../../Helper/BattleNetWorkHelper";
import DataHelper from "../../Helper/DataHelper";
import WindowHelper from "../../Helper/WindowHelper";
import DateTool from "../../Utils/DateTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import GameDataManager from "../GameDataManager";
import KnapsackManager from "../KnapsackManager";
import MissionManager, { MissionType } from "../MissionManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import RadarConfigHelper from "./RadarConfigHelper";
import NetworkManager from "../NetworkManager";

export default class RadarManager extends BaseMgr {
    protected id: string = "radar";
    protected localDataKey = GameDef.RadarData;
    private static _instance: RadarManager;

    public static get s_instance(): RadarManager {
        if (!RadarManager._instance) {
            RadarManager._instance = new RadarManager();
        }
        return RadarManager._instance;
    }

    private _data: RadarData;

    constructor() {
        super();
        this._data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (this._data == null) {
            this._data = new RadarData();
        }
    }

    getData() {
        return this._data;
    }

    private isNextDay() {
        if (DateTool.IsNextDay(this._data.dailyStamp, GameDataManager.s_instance.getPerformTime())) {
            this._data.dailyStamp = GameDataManager.s_instance.getPerformTime();
            this._data.todayComplete = 0;
            this._data.diamondPowerRecover = 0;
        }
    }

    refreshPower() {
        const now = GameDataManager.s_instance.getPerformTime();
        if (now - this._data.lastRefreshTime >= GConfig.radar.powerRecoverInterval * 1000) {
            const recovers = Math.floor((now - this._data.lastRefreshTime) / (GConfig.radar.powerRecoverInterval * 1000));
            this._data.lastRefreshTime += recovers * GConfig.radar.powerRecoverInterval * 1000;
            // 体力已满时无视恢复
            if (this._data.currentPower < GConfig.radar.maxPower) {
                this._data.currentPower += recovers;
                if (this._data.currentPower > GConfig.radar.maxPower) {
                    this._data.currentPower = GConfig.radar.maxPower;
                }
            }
            Dispatcher.dispatchEvent(EventName.refRadarPower);
        }
    }

    getMissions() {
        this.isNextDay();
        this.refreshPower();
        while (this._data.missions.length < GConfig.radar.missionLimit) {
            this._data.missions.push(this.createMission());
        }
        return this._data.missions;
    }

    initMission(uid: number) {
        const data = this._data.missions.filter(m => m.uid === uid)[0];
        if (data.events.length === 0) {
            const eventList = RadarConfigHelper.s_instance.generateEventList(data.star);
            data.events = eventList;
        }
    }

    beginMission(uid: number) {
        const cost = GConfig.radar.missionPowerCost;
        if (this._data.currentPower >= cost) {
            this._data.currentPower -= cost;
            const data = this._data.missions.filter(m => m.uid === uid)[0];
            data.entered = true;
            Dispatcher.dispatchEvent(EventName.refRadarPower);
            Dispatcher.dispatchEvent(EventName.refRadarMission);
            return true;
        } else {
            return false;
        }
    }

    giveUpMission(uid: number) {
        const cost = GConfig.radar.missionPowerCost;
        this._data.currentPower += cost;
        this._data.missions = this._data.missions.filter(m => m.uid !== uid);
        this._data.missions.push(this.createMission(false, undefined, 1));
        Dispatcher.dispatchEvent(EventName.refRadarPower);
        Dispatcher.dispatchEvent(EventName.refRadarMission);
    }

    checkCompleteMission(): boolean {
        const data = this._data.missions.filter(m => m.entered)[0];
        if (data) {
            if (data.progress >= data.events.length) {
                this.completeMission(data.uid);
                return true;
            }
        }
        return false;
    }

    getCurrentReward(uid: number) {
        const data = this._data.missions.filter(m => m.uid === uid)[0];
        let res: ItemData[] = [];
        data.events.forEach((e, i) => {
            if (i < data.progress) {
                if (e.type === RadarEventType.Order) {
                    const tbl = GameDataManager.s_instance.getConfigPool().getRadarOrderTblById(e.id);
                    res = res.concat(RadarConfigHelper.s_instance.getOrderReward(tbl, data.star));
                } else if (e.type === RadarEventType.Battle) {
                    const tbl = GameDataManager.s_instance.getConfigPool().getRadarBattleTblById(e.id);
                    res = res.concat(ItemDataHelper.formatItemsFromList(tbl.rewards));
                } else if (e.type === RadarEventType.Dialogue) {

                }
            }
        })
        return ItemDataHelper.combineReward(res);
    }

    getMaybeReward(uid: number) {
        const data = this._data.missions.filter(m => m.uid === uid)[0];
        let res: ItemData[] = [];
        data.events.forEach(e => {
            if (e.type === RadarEventType.Order) {
                const tbl = GameDataManager.s_instance.getConfigPool().getRadarOrderTblById(e.id);
                res = res.concat(RadarConfigHelper.s_instance.getOrderReward(tbl, data.star));
            } else if (e.type === RadarEventType.Battle) {
                const tbl = GameDataManager.s_instance.getConfigPool().getRadarBattleTblById(e.id);
                res = res.concat(ItemDataHelper.formatItemsFromList(tbl.rewards));
            } else if (e.type === RadarEventType.Dialogue) {

            }
        })
        return ItemDataHelper.combineReward(res);
    }

    getCurrentEnteredMission() {
        const data = this._data.missions.filter(m => m.entered)[0];
        return data;
    }

    private completeMission(uid: number) {
        const data = this._data.missions.filter(m => m.uid === uid)[0];
        if (data) {
            const rewards = this.getCurrentReward(uid);
            this._data.todayComplete++;
            this._data.signalExp += GConfig.radar.missionExp[data.star - 1];
            WindowHelper.s_instance.closeWnd(WindowName.RadarMap, () => {
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewards }]);
                this._data.missions = this._data.missions.filter(m => m.uid !== uid);
                MissionManager.s_instance.updateMissionProgress(MissionType.RADAR, 0, 1);
            })
            // 活动道具
            let activity = ActivityHelper.s_instance.activityDailyGatherCount(9);
            if (activity) {
                activity.forEach((m) => {
                    if (m.count > 0) {
                        KnapsackManager.s_instance.addGoods(m.id, m.count);
                        ActivityHelper.s_instance.saveActivityDailyGather(m.count, m.ActivityEnum);
                    }
                })
            }
            Dispatcher.dispatchEvent(EventName.refRadarSignal);
            Dispatcher.dispatchEvent(EventName.refRadarMission);
        }
    }

    completeEvent() {
        const data = this._data.missions.filter(m => m.entered)[0];
        data.progress++;
        Dispatcher.dispatchEvent(EventName.refRadarEvent)
    }

    private createMission(isRefresh = false, pos?: number, star?: number) {
        if (!star) {
            const signLv = this.getSignalLevel();
            const baseWeight = GConfig.radar.missionQualityWeight.map((v, i) => signLv > i ? v : 0);
            if (isRefresh) {
                const addWeight = GConfig.radar.refreshQualityWeightAdd;
                const weight = baseWeight.map((v, i) => v + addWeight[i]);
                star = ProbabilityTool.getHappendIndexWitWeight(weight) + 1;
            } else {
                star = ProbabilityTool.getHappendIndexWitWeight(baseWeight) + 1;
            }
            if (signLv === 5) {
                star = 5;
            }
        }
        if (!pos) {
            pos = this.generatePos();
        }
        const mission = new RadarMission(this._data.missionUid, star, pos);
        this._data.missionUid++;
        if (star === 5) {
            this._data.signalExp = 0;
            Dispatcher.dispatchEvent(EventName.refRadarSignal);
        }
        return mission;
    }

    private generatePos() {
        const getPos = () => {
            const x = ProbabilityTool.getRandomInt(-99, 99) * 100;
            const y = ProbabilityTool.getRandomInt(-99, 99);
            return x + y;
        }
        const posCheck = (p: number) => {
            const x = Math.floor(p / 100);
            const y = p % 100;
            if (x * x + y * y > 10000) return true;
            return this._data.missions.some(m => {
                const mx = Math.floor(m.pos / 100);
                const my = m.pos % 100;
                return (x - mx) ** 2 + (y - my) ** 2 < 3600;
            })
        }
        let retryCount = 0;
        let pos = getPos();
        while (posCheck(pos) && retryCount < 500) {
            pos = getPos();
            retryCount++;
        }
        return pos;
    }

    getSignalLevel() {
        const expRequire = GConfig.radar.signalExpRequire;
        let lv = 0;
        expRequire.forEach((exp, index) => {
            if (this._data.signalExp >= exp) lv = index + 1;
        })
        return lv;
    }

    getTodayMissionComplete() {
        this.isNextDay();
        return this._data.todayComplete;
    }

    getCurrentPower() {
        this.refreshPower();
        return this._data.currentPower;
    }

    getPowerRecoverRemainTime() {
        this.refreshPower();
        const interval = GConfig.radar.powerRecoverInterval;
        return this._data.lastRefreshTime + interval * 1000 - GameDataManager.s_instance.getPerformTime();
    }

    addPower(count: number) {
        this._data.currentPower += count;
        this._data.diamondPowerRecover += count;
        Dispatcher.dispatchEvent(EventName.refRadarPower);
    }

    getPowerAddLimit() {
        this.refreshPower();
        // const maxPower = GConfig.radar.maxPower;
        const maxPowerBuy = GConfig.radar.diamondPowerRecoverDailyLimit;
        const limit = maxPowerBuy - this._data.diamondPowerRecover;
        return limit < 0 ? 0 : limit;
    }

    refreshMission(uid: number) {
        const index = this._data.missions.findIndex(m => m.uid === uid);
        const m = this._data.missions[index];
        this._data.missions[index] = this.createMission(true, m.pos);
        Dispatcher.dispatchEvent(EventName.changeRadarMission, [this._data.missions[index]]);
        Dispatcher.dispatchEvent(EventName.refRadarMission);
    }


    upgradeSign() {
        const signalLv = this.getSignalLevel();
        if (signalLv !== 5) {
            const next = GConfig.radar.signalExpRequire[signalLv];
            const prev = GConfig.radar.signalExpRequire[signalLv - 1];
            this._data.signalExp += next - prev;
            Dispatcher.dispatchEvent(EventName.refRadarSignal);
            if (this.getSignalLevel() === 5) {
                const index = ProbabilityTool.getRandomInt(0, this._data.missions.length - 1);
                this._data.missions = this._data.missions.filter((m, i) => i !== index);
                this._data.missions.push(this.createMission(false, null, 5));
                Dispatcher.dispatchEvent(EventName.refRadarMission);
            };
        }
    }

    isOtherEntered(uid: number) {
        return this._data.missions.filter(m => m.uid !== uid).some(m => m.entered);
    }

    isMissionLimit() {
        this.isNextDay();
        return this._data.todayComplete >= GConfig.radar.dailyMaxMission
    }

    isShowRedot() {
        const powerEnough = this._data.currentPower >= GConfig.radar.missionPowerCost;
        return powerEnough && !this.isMissionLimit();
    }

    getOrderRequireById(id: number) {
        const data = this._data.missions.filter(data => data.entered)[0];
        let res = 0;
        if (data) {
            data.events.forEach((e, i) => {
                if (i >= data.progress) {
                    if (e.type === RadarEventType.Order) {
                        const event = e as RadarOrderEvent;
                        event.require.forEach(item => {
                            if (item.id === id) res += item.count;
                        })
                    }
                }
            })
            return res;
        } else {
            return 0;
        }
    }

}

class RadarData {
    constructor(
        public dailyStamp: number = 0, //日常时间戳
        public currentPower: number = 0, //当前体力
        public lastRefreshTime: number = 0, //最后体力刷新时间
        public diamondPowerRecover: number = 0, //今日已经购买的体力
        public signalExp: number = 0, //信号经验值
        public todayComplete: number = 0, //今日完成的任务数
        public missions: RadarMission[] = [], //雷达任务
        public missions2: RadarMission[] = [], //雷达任务
        public missionUid: number = 0, // 任务唯一id序号
        public totalComplete: {
            [quality: number]: number
        } = {}, // 完成的任务数量，品质：数量
    ) { }
}

export class RadarMission {
    constructor(
        public uid: number,
        public star: number,
        public pos: number,
        public events: RadarEvent[] = [],
        public progress: number = 0,
        public entered: boolean = false,
    ) { }
}

export type RadarEvent = RadarOrderEvent | RadarBattleEvent | RadarDialogueEvent

export class RadarOrderEvent {
    constructor(
        public id: number,
        public pos: number,
        public textId: number,
        public require: ItemData[],
        public readonly type = RadarEventType.Order,
    ) { }
}

export class RadarBattleEvent {
    constructor(
        public id: number,
        public pos: number,
        public team: BattleObjectInfo[],
        public readonly type = RadarEventType.Battle,
    ) { }
}

export class RadarDialogueEvent {
    constructor(
        public id: number,
        public pos: number,
        public history: number[],
        public readonly type = RadarEventType.Dialogue,
    ) { }
}

export enum RadarEventType {
    Battle = 0,
    Order = 1,
    Dialogue = 2,
}