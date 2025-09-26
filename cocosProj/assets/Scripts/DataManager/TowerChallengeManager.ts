import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import WindowHelper from "../Helper/WindowHelper";
import { TowerChallengeTbl } from "../tblDataManager/TowerChallengeTbl";
import { TowerMonsterTbl } from "../tblDataManager/TowerMonsterTbl";
import ArrayTool from "../Utils/ArrayTool";
import GameDataManager from "./GameDataManager";
import { ItemData, ItemDataHelper } from "./NewBossOrderManager";


export default class TowerChallengeManager extends BaseMgr {
    protected id: string = "TowerChallengeManager";
    protected localDataKey = GameDef.TowerChallengeManager;
    private static _instance: TowerChallengeManager;
    public static get s_instance(): TowerChallengeManager {
        if (!TowerChallengeManager._instance) {
            TowerChallengeManager._instance = new TowerChallengeManager();
        }
        return TowerChallengeManager._instance;
    }
    private data: TowerChallengeData;
    towerChallengeTbls: TowerChallengeTbl[] = null;
    towerMonsterTbls: TowerMonsterTbl[] = null;
    readonly MaxTime: number = 24 * 60;//分钟
    readonly IntervalTime: number = 5;
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (!this.data || !this.data.reset) {
            this.data = new TowerChallengeData()
            this.data.reset = true
        }
        this.towerChallengeTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllTowerChallengeTbl());
        this.towerMonsterTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllTowerMonsterTbl());
    }
    static release() {
        this._instance = null;
    }
    getData() {
        return this.data;
    }
    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }
    addTodayUsed() {
    }
    getCurPassLv() {
        return this.data.curLv
    }
    setPassLv(lv: number) {
        if (lv === this.data.curLv + 1) {
            this.data.curLv = lv
        }
    }
    receieveChallengeReward(lv: number) {
        if (lv <= this.data.curLv && !this.data.recievedChallengeReward.includes(lv)) {
            let tbl = this.towerChallengeTbls[lv - 1]
            let items: ItemData[] = ItemDataHelper.formatItemsFromList(tbl.Item);
            this.data.recievedChallengeReward.push(lv)
            WindowHelper.s_instance.openWnd("Congratulation", () => {
            }, [{ reward: items }])
        }
    }
    getRemainChallengeRewardInfo() {
        let unRecv = new Set<number>();
        for (let i = 1; i <= this.data.curLv; i++) {
            if (!this.data.recievedChallengeReward.includes(i)) {
                unRecv.add(i)
            }
        }
        let reward: { [id: number]: number } = {};
        unRecv.forEach(lv => {
            let tbl = this.towerChallengeTbls[lv - 1];
            for (let i = 0; i < tbl.Item.length; i += 2) {
                if (!isNaN(tbl.Item[i]) && !isNaN(tbl.Item[i + 1])) {
                    if (reward[tbl.Item[i]] === undefined) {
                        reward[tbl.Item[i]] = 0;
                    }
                    reward[tbl.Item[i]] += tbl.Item[i + 1];
                }
            }
        })
        let items: ItemData[] = []
        Object.keys(reward).forEach((key) => {
            items.push({ id: Number(key), count: reward[key] })
        })
        return { unRecvLv: unRecv, items: items }
    }
    receieveRemainChallengeReward() {
        // let { unRecvLv: unRecv, items: items } = this.getRemainChallengeRewardInfo()
        // unRecv.forEach(lv => {
        //     this.data.recievedChallengeReward.push(lv)
        // })
        // WindowHelper.s_instance.openWnd("Congratulation", () => {
        // }, [items])
    }

    getHangupReward() {
        this.updateHangupReward()
        let rwd: { [id: number]: number } = {}
        Object.keys(this.data.hangupReward.fixedReawrdList).forEach(val => {
            let lv = Number(val)
            let count = this.data.hangupReward.fixedReawrdList[lv]
            let tbl = this.towerChallengeTbls[lv - 1]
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
            let tbl = GameDataManager.s_instance.getConfigPool().getTowerChallengeTblById(Number(id))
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
        let hangupReward = new HangupReward(this.data.curLv, now, now, now)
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
                    let tbl = this.towerChallengeTbls[this.data.hangupReward.settlementLv - 1]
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
            let hangupReward = new HangupReward(this.data.curLv, now, now, now)
            this.data.hangupReward = hangupReward
        }
        this.data.hangupReward.settlementLv = this.data.curLv
    }
    getRecievedAward() {
        return this.data.recievedChallengeReward
    }
    getHangupData() {
        return this.data.hangupReward
    }
}
class TowerChallengeData {
    constructor(
        public curLv = 0,
        public recievedChallengeReward: number[] = [],
        public hangupReward: HangupReward = new HangupReward(),
        public reset: boolean = true,
    ) {
    }
}
export class HangupReward {
    constructor(
        public settlementLv = 0,//计算奖励时的等级
        public startTime: number = 0,
        public fixRewardTime: number = 0,
        public randomRewardTime: number = 0,
        public fixedReawrdList: { [lv: number]: number } = {},//区分不同等级下的挂机奖励
        public randomRewardListEx: { [id: number]: { [idx: number]: number } } = {},//随机奖励的索引值
    ) {
    }
}