
import GameDef from "../../Config/GameDef";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import { BattleObjectInfo } from "../../Helper/BattleNetWorkHelper";
import DataHelper from "../../Helper/DataHelper";
import DateTool from "../../Utils/DateTool";
import GameDataManager from "../GameDataManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import NewRadarConfigHelper from "./NewRadarConfigHelper";
import { RadarMonsterTbl } from "../../tblDataManager/RadarMonsterTbl";
import KnapsackManager from "../KnapsackManager";
import { RadarTechBuffTbl } from "../../tblDataManager/RadarTechBuffTbl";
import ArrayTool from "../../Utils/ArrayTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import EventName from "../../Config/EventName";
import NetworkManager from "../NetworkManager";
import { RadarBossTbl } from "../../tblDataManager/RadarBossTbl";
import ToastHelper from "../../Helper/ToastHelper";
import { Item } from "../../Entity/Item";

export default class NewRadarManager extends BaseMgr {
    protected id: string = "NewRadar";
    protected localDataKey = GameDef.RadarData;
    private static _instance: NewRadarManager;

    public power: number = 0
    public isGetRes: boolean = false

    public static get s_instance(): NewRadarManager {
        if (!NewRadarManager._instance) {
            NewRadarManager._instance = new NewRadarManager();
        }
        return NewRadarManager._instance;
    }

    private _data: RadarData;

    constructor() {
        super();
        this._data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (this._data == null) {
            this._data = new RadarData();
        }

        this.ckeckClerk()
    }

    ckeckClerk() {
        let arr = []
        if (this._data.switchClerk == null)
            this._data.switchClerk = []
        this._data.switchClerk.forEach(element => {
            if (GameDataManager.s_instance.getPerformTime() < element.duration) {
                arr.push(element)
            }
        });
        this._data.switchClerk = arr
        this.saveData()
    }

    addSwitchClerk(data: { uniqueId: number, startTime: number, duration: number }[]) {//duration
        let arr = []
        this._data.switchClerk.forEach((data) => {
            arr.push(data)
        })
        data.forEach(element => {
            arr.push(element)
        });
        this._data.switchClerk = arr
        this.saveData()
    }

    ckeckRepeat(uniqueId: number) {
        for (let index = 0; index < this._data.switchClerk.length; index++) {
            const element = this._data.switchClerk[index];
            if (uniqueId == element.uniqueId && (element.startTime + element.duration) > GameDataManager.s_instance.getDateNow())
                return true
        }
        return false
    }

    //撤回
    recallSwitchClerk(data: { uniqueId: number, id: number }[]) {
        let arr = []
        let map: Map<number, any> = new Map()
        data.forEach((info) => {
            map.set(info.uniqueId, info)
        })

        this._data.switchClerk.forEach(element => {
            if (!map.get(element.uniqueId)) {
                arr.push(element)
            }
        });

        this._data.switchClerk = arr
        this.saveData()
    }

    saveData(): void {
        DataHelper.s_instance.saveData(this.localDataKey, this._data);
    }

    getData() {
        return this._data;
    }

    initMission(isRefresh: boolean = false) {
        if (this.getMonsterMission().events.length === 0 || isRefresh) {
            const eventList = NewRadarConfigHelper.s_instance.generateEventList();
            this.getMonsterMission().events = eventList;
            eventList.forEach((v, index) => {
                this.getMonsterMission().isChallengeWinList[index] = false
            });
            this.saveData()
        }
    }

    // initBossMission(isRefresh: boolean = false) {
    //     // NetworkManager.request("radar/generateBoss", {}).then(res => {
    //     let bossId = 11021
    //     let miniLife = 0
    //     let maxLife = 10000
    //     let mapId = 101092
    //     if (this.getMonsterBossMission().events.length === 0 || isRefresh) {
    //         let tbls: RadarBossTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBossTbl())
    //         let tbl = tbls.find(tbl => { return tbl.id == bossId })
    //         const eventList = NewRadarConfigHelper.s_instance.getBossGenerateEventList(bossId, maxLife, mapId);
    //         this.getMonsterBossMission().events = eventList;
    //         this.getMonsterBossMission().bossType = "maxBoss"
    //         this.getMonsterBossMission().reward = ItemDataHelper.formatItemsFromList(tbl.reward)
    //         this.getMonsterBossMission().miniLife = miniLife
    //         this.getMonsterBossMission().maxLife = maxLife
    //         eventList.forEach((v, index) => {
    //             this.getMonsterBossMission().isChallengeWinList[index] = false
    //         });
    //         // this.getMonsterBossMission().isChallengeWinList[0] = false
    //         this.saveData()
    //     }
    //     // })
    // }

    // initRadarResMission(resArr, isRefresh: boolean = false) {
    //     if (this.getResMission().events.length === 0 || isRefresh) {
    //         const eventList = NewRadarConfigHelper.s_instance.getResEventList(resArr);
    //         this.getResMission().events = eventList;
    //         eventList.forEach(() => {
    //             this.getResMission().isChallengeWinList.push(false)
    //         });
    //         this.saveData()
    //     }
    // }

    completeEvent() {
        Dispatcher.dispatchEvent(EventName.RefreshRadarMapItem)
    }

    // initBossMission() {
    //     if (this.getMonsterBossMission().events.length > 0) {
    //         return
    //     }
    //     const eventList = NewRadarConfigHelper.s_instance.getBossGenerateEventList();
    //     this.getMonsterBossMission().events = eventList

    //     eventList.forEach(element => {
    //         this.getMonsterBossMission().isChallengeWinList.push(false)
    //         let tbl: RadarMonsterTbl = GameDataManager.s_instance.getConfigPool().getRadarMonsterTblById(element.id)
    //         this.getMonsterBossMission().bossLife.push(tbl.lifeRate)
    //     });

    //     this.saveData()
    // }

    isMissionLimit() {
        this.isNextDay();
    }

    isShowRedot() {
        if (this.power / GConfig.radar.dailyPower > 0.5)
            return true
        return this.isGetRes
    }

    getMonsterMission() {
        if (!this._data.radarMission[0]) {
            this._data.radarMission[0] = new RadarMissionData()
        }
        return this._data.radarMission[0]
    }


    getResMission() {
        if (!this._data.radarMission[2]) {
            this._data.radarMission[2] = new RadarMissionData()
        }
        return this._data.radarMission[2]
    }

    getMonsterBossMission() {
        if (!this._data.radarMission[1]) {
            this._data.radarMission[1] = new RadarMissionData()
            this._data.radarMission[1].bossType == "maxBoss"
        }
        return this._data.radarMission[1]
    }

    getMaybeReward() {
        const data = this.getMonsterMission().events//.filter(m => m.uid === uid)[0];
        let res: ItemData[] = [];
        data.forEach(e => {
            if (e.type === RadarEventType.Order) {
            } else if (e.type === RadarEventType.Battle) {
                const tbl: RadarMonsterTbl = GameDataManager.s_instance.getConfigPool().getRadarMonsterTblById(e.id);
                res = res.concat(ItemDataHelper.formatItemsFromList(tbl.rewards));
            } else if (e.type === RadarEventType.Dialogue) {
            }
        })
        return ItemDataHelper.combineReward(res);
    }

    public isNextDay() {
        if (DateTool.IsNextDay(this._data.dailyStamp, GameDataManager.s_instance.getPerformTime())) {
            this._data.dailyStamp = GameDataManager.s_instance.getPerformTime();
            this.initMission(true)
            // this.initBossMission(true)
        }
    }

    isAttackBoss() {
        let progress = 0
        this.getMonsterMission().isChallengeWinList.forEach(element => {
            if (element == true)
                progress++
        });
        if (progress >= this.getMonsterMission().events.length) {
            return true
        }
        else return false
    }

    updateTechLv(index: number) {
        this._data.techLv[index] += 1
        this.saveData()
    }

    getSignalLevel() {
        // if (this._data.signal == 6) {
        //     this._data.signal = 1
        //     Dispatcher.dispatchEvent(EventName.refRadarSignal)
        // }
        return this._data.signal
    }

    addSignalLevel(num: number) {
        this._data.signal += num
        if (this._data.signal > 5) {
            this._data.signal = 1
        }
        Dispatcher.dispatchEvent(EventName.refRadarSignal)
    }

    getCurrentPower() {
        return GConfig.radar.dailyPower
    }
}

export class RadarData {
    constructor(
        /**日常时间戳 */
        public dailyStamp: number = 0,

        public radarMission: RadarMissionData[] = [],
        /** 雷达科技等级*/
        public techLv: number[] = [0, 0, 0, 0, 0, 0],
        /**信号 */
        public signal: number = 1,

        //选择派遣职员
        public switchClerk: { uniqueId: number, startTime: number, duration: number }[] = []
    ) { }
}

export class RadarMissionData {
    constructor(
        public events: RadarEvent[] = [],
        public isChallengeWinList: boolean[] = [],
        public bossType: "maxBoss" | "miniBoss" = "miniBoss",
        public maxLife: number = 0,
        public miniLife: number = 0,
        public reward: { id: number, count: number }[] = []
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