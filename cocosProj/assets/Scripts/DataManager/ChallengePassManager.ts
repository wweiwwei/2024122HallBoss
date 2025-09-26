import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import WindowHelper from "../Helper/WindowHelper";
import { ChallengeHangupTbl } from "../tblDataManager/ChallengeHangupTbl";
import { ChallengePassInfoTbl } from "../tblDataManager/ChallengePassInfoTbl";
import { ChallengePassMapTbl } from "../tblDataManager/ChallengePassMapTbl";
import ArrayTool from "../Utils/ArrayTool";
import GameDataManager from "./GameDataManager";
import MissionManager, { MissionType } from "./MissionManager";
import { ItemData } from "./NewBossOrderManager";
import SDKManager from "./SDKManager";
import { HangupReward } from "./TowerChallengeManager";

export default class ChallengePassManager extends BaseMgr {
    protected id: string = "ChallengePassManager";
    protected localDataKey = GameDef.ChallengePassManager;

    private static _instance: ChallengePassManager;

    public static get s_instance(): ChallengePassManager {
        if (!ChallengePassManager._instance) {
            ChallengePassManager._instance = new ChallengePassManager();
        }
        return ChallengePassManager._instance;
    }

    private battleMapList: Array<ChallengePassInfoTbl>;
    private roadMap: Array<Array<ChallengePassMapTbl>>;

    private data: ChallengePassData;
    ChallengeHangupTbls: ChallengeHangupTbl[] = null;
    readonly MaxTime: number = 24 * 60;//分钟
    readonly IntervalTime: number = 5;
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

        if (!this.data) {
            this.data = new ChallengePassData();
        }
        if (typeof (this.data) === 'number') {
            let lv = this.data
            this.data = new ChallengePassData();
            this.data.curLv = lv
        }
        this.ChallengeHangupTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChallengeHangupTbl());

        let tbls = GameDataManager.s_instance.getConfigPool().getAllChallengePassInfoTbl();
        let keys = Object.keys(tbls);

        this.battleMapList = new Array<ChallengePassInfoTbl>();
        for (var i = 0; i < keys.length; ++i) {
            this.battleMapList.push(tbls[keys[i]]);
        }

        let tbl = new ChallengePassInfoTbl();
        let lastTbl = tbls[keys[keys.length - 1]];
        let lastKeys = Object.keys(lastTbl);
        for (let i = 0; i < lastKeys.length; ++i) {
            tbl[lastKeys[i]] = lastTbl[lastKeys[i]];
        }
        tbl.id += 1;
        this.battleMapList.push(tbl);

        let roadTbls = GameDataManager.s_instance.getConfigPool().getAllChallengePassMapTbl();
        let roadKeys = Object.keys(roadTbls);
        this.roadMap = new Array<Array<ChallengePassMapTbl>>();
        this.roadMap[0] = [];
        for (let i = 0; i < roadKeys.length; ++i) {
            if (this.roadMap[roadTbls[roadKeys[i]].Chapter] == null) {
                this.roadMap[roadTbls[roadKeys[i]].Chapter] = [];
            }
            this.roadMap[roadTbls[roadKeys[i]].Chapter].push(roadTbls[roadKeys[i]]);
        }

        for (let i = 0; i < this.roadMap.length; ++i) {
            this.roadMap[i].sort((a, b) => b.id - a.id);
        }

        if (this.data.isResettingLevel == null)
            this.data.isResettingLevel = false
    }

    static release() {
        this._instance = null;
    }

    getEnemyData(id: number): ChallengePassInfoTbl {
        return this.battleMapList.find(map => map && map.id == id);
    }

    getBattleMap(lv: number): ChallengePassInfoTbl {
        return this.battleMapList[lv - 1];
    }

    getBattleMapLvById(id: number): number {
        return this.battleMapList.findIndex(map => map.id == id);
    }

    getRoadMap(): Array<Array<ChallengePassMapTbl>> {
        return this.roadMap;
    }
    setCurLv(lv: number) {
        this.data.curLv = Math.max(lv, 1)
    }
    getCurLv() {
        return this.data.curLv
    }
    getCurBattleMap(): ChallengePassInfoTbl {
        let lv = this.data.curLv;
        return this.battleMapList[lv - 1];
    }

    updateBattleLevel() {
        let curTbl = this.getBattleMap(this.data.curLv);
        // console.log(curTbl.Name);
        SDKManager.s_instance.onEvent("challengePassBattle", { fight_id: curTbl.Name })
        this.data.curLv += 1;
        //记录挑战次数
        MissionManager.s_instance.updateMissionProgress(MissionType.ChALLENGE_PASS_LV, 0, 1);
        this.saveData();
        Dispatcher.dispatchEvent(EventName.ChallengeBattleWin);
        GameDataManager.s_instance.saveToServer();
    }

    getData() {
        if (!this.data.isResettingLevel) {
            this.data.isResettingLevel = true
            this.data.curLv = 1
        }
        return this.data;
    }

    // saveData() {
    //     DataHelper.s_instance.saveData(this.localDataKey, this.data);
    // }


    getHangupData() {
        return this.data.hangupReward
    }

    getHangupReward() {
        this.updateHangupReward()
        let rwd: { [id: number]: number } = {}
        Object.keys(this.data.hangupReward.fixedReawrdList).forEach(val => {
            let lv = Number(val)
            let count = this.data.hangupReward.fixedReawrdList[lv]
            let tbl = this.ChallengeHangupTbls[lv - 1]
            for (let i = 0; i < tbl.RandomReward.length; i += 2) {
                if (!isNaN(tbl.HangupReward[i]) && !isNaN(tbl.HangupReward[i + 1])) {
                    if (rwd[tbl.HangupReward[i]] === undefined) {
                        rwd[tbl.HangupReward[i]] = 0
                    }
                    rwd[tbl.HangupReward[i]] += tbl.HangupReward[i + 1] * count
                }
            }
        })
        Object.keys(this.data.hangupReward.randomRewardListEx).forEach(id => {
            let group: { [idx: number]: number } = this.data.hangupReward.randomRewardListEx[id]
            let tbl = GameDataManager.s_instance.getConfigPool().getChallengeHangupTblById(Number(id))
            Object.keys(group).forEach(idx => {
                let itemId = tbl.RandomReward[Number(idx)]
                let itemCount = tbl.RandomReward[Number(idx) + 1]
                let times = group[Number(idx)]
                if (rwd[itemId] === undefined) {
                    rwd[itemId] = 0
                }
                rwd[itemId] += itemCount * times
            })
        })

        let items: ItemData[] = []
        Object.keys(rwd).forEach((key) => {
            items.push({ id: Number(key), count: rwd[key] })
        })
        return items
    }
    receieveHangupReward() {
        let items = this.getHangupReward()
        let now = GameDataManager.s_instance.getPerformTime()
        let hangupReward = new HangupReward(this.getCurBattleMap().Chapter, now, now, now)
        this.data.hangupReward = hangupReward

        WindowHelper.s_instance.openWnd("Congratulation", () => {
        }, [{ reward: items }])
    }
    updateHangupReward() {
        if (this.data.hangupReward.settlementLv > 0) {
            let now = GameDataManager.s_instance.getPerformTime()
            let fixRewardInterval = 5 * GameDef.OneMinute
            let fixrecvCount = Math.floor((this.data.hangupReward.fixRewardTime - this.data.hangupReward.startTime) / fixRewardInterval)
            let fixsumCount = Math.min(Math.floor((now - this.data.hangupReward.startTime) / fixRewardInterval), this.MaxTime / this.IntervalTime)
            let fixRewardCount = fixsumCount - fixrecvCount
            if (fixRewardCount > 0) {
                if (this.data.hangupReward.fixedReawrdList[this.data.hangupReward.settlementLv] === undefined) {
                    this.data.hangupReward.fixedReawrdList[this.data.hangupReward.settlementLv] = 0
                }
                this.data.hangupReward.fixedReawrdList[this.data.hangupReward.settlementLv] += fixRewardCount
                this.data.hangupReward.fixRewardTime += fixRewardCount * fixRewardInterval
            }

            let randomRewardInterval = 5 * GameDef.OneMinute
            let randomrecvCount = Math.floor((this.data.hangupReward.randomRewardTime - this.data.hangupReward.startTime) / randomRewardInterval)
            let randomsumCount = Math.min(Math.floor((now - this.data.hangupReward.startTime) / randomRewardInterval), this.MaxTime / this.IntervalTime)
            let randomRewardCount = randomsumCount - randomrecvCount
            if (randomRewardCount > 0) {
                for (let i = 0; i < randomRewardCount; i++) {
                    let tbl = this.ChallengeHangupTbls[this.data.hangupReward.settlementLv - 1]
                    for (let i = 0; i < tbl.RandomReward.length; i += 2) {
                        if (!isNaN(tbl.RandomReward[i]) && !isNaN(tbl.RandomReward[i + 1])) {
                            let random = tbl.RandomProbability[Math.floor(i / 2)]
                            if (random >= Math.random() * 10000) {
                                if (!this.data.hangupReward.randomRewardListEx[tbl.id]) {
                                    this.data.hangupReward.randomRewardListEx[tbl.id] = {}
                                }
                                if (!this.data.hangupReward.randomRewardListEx[tbl.id][i]) {
                                    this.data.hangupReward.randomRewardListEx[tbl.id][i] = 0;
                                }
                                this.data.hangupReward.randomRewardListEx[tbl.id][i]++;
                            }
                        }
                    }
                }
                this.data.hangupReward.randomRewardTime += fixRewardCount * randomRewardInterval
            }
        }
        else {
            //兼容首次0级不挂机的情况
            let now = GameDataManager.s_instance.getPerformTime()
            let hangupReward = new HangupReward(this.getCurBattleMap().Chapter, now, now, now)
            this.data.hangupReward = hangupReward
        }
        this.data.hangupReward.settlementLv = this.getCurBattleMap().Chapter
    }

}


class ChallengePassData {
    constructor(
        public curLv = 1,
        public hangupReward: HangupReward = new HangupReward(),
        public isResettingLevel: boolean = false
    ) {
    }
}
