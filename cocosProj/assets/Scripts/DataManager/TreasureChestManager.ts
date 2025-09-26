import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import WindowHelper from "../Helper/WindowHelper";
import { CollectionTbl } from "../tblDataManager/CollectionTbl";
import { TreasureChestPointTbl } from "../tblDataManager/TreasureChestPointTbl";
import ArrayTool from "../Utils/ArrayTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import FormulaManager from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import MissionManager, { MissionType } from "./MissionManager";
import { ItemData, ItemDataHelper } from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";


export default class TreasureChestManager extends BaseMgr {
    private static _instance: TreasureChestManager;
    protected id = "TreasureChest";
    protected localDataKey = GameDef.TreasureChestData;

    public static get s_instance(): TreasureChestManager {
        if (!TreasureChestManager._instance) {
            TreasureChestManager._instance = new TreasureChestManager();
        }
        return TreasureChestManager._instance;
    }

    constructor() {
        super();
        this.treasureChestData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    static release() {
        this._instance = null;
    }
    private treasureChestData: TreasureChestData;
    CollectionWeight: { [ChestId: number]: { CollectionId: number, Weight: number }[] } = {};

    initData() {
        const CollectionTbls: CollectionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCollectionTbl());
        CollectionTbls.forEach(tbl => {
            tbl.TreasureChest.forEach((chestId, index) => {
                if (!this.CollectionWeight[chestId]) {
                    this.CollectionWeight[chestId] = [];
                }
                this.CollectionWeight[chestId].push({ CollectionId: tbl.id, Weight: tbl.Weight[index] });
            })
        })
        if (!this.treasureChestData) {
            this.treasureChestData = new TreasureChestData();
        }
        if (!this.treasureChestData.chestPoint) this.treasureChestData.chestPoint = 0;
        if (!this.treasureChestData.hasGetPointReward) this.treasureChestData.hasGetPointReward = [];
        if (!this.treasureChestData.hasGetPointRewardEx) this.treasureChestData.hasGetPointRewardEx = this.treasureChestData.hasGetPointReward.length;
        this.treasureChestData.hasGetPointReward.length = 0;

    }

    getData() {
        return this.treasureChestData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.treasureChestData);
    }

    getChestStorage() {
        return this.treasureChestData.storage;
    }

    addChest(id: number, count = 1) {
        if (!this.treasureChestData.storage[id]) {
            this.treasureChestData.storage[id] = count;
        } else {
            this.treasureChestData.storage[id] += count;
        }
        Dispatcher.dispatchEvent(EventName.refChest);
        this.saveData();
    }

    private getCompleteOpenReward(id: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(id);
        const rewardList: { id: number, count: number }[] = [];
        if (ProbabilityTool.isHappend(tbl.Coin[0] / 10000)) {
            const count = ProbabilityTool.getRandomInt(tbl.Coin[1], tbl.Coin[2]);
            const money = Math.round(FormulaManager.s_instance.getMostExpensivePrice() * count / 10000);
            rewardList.push({ id: 0, count: money })
        }
        if (ProbabilityTool.isHappend(tbl.Diamond[0] / 10000)) {
            const diamond = ProbabilityTool.getRandomInt(tbl.Diamond[1], tbl.Diamond[2]);
            rewardList.push({ id: 1, count: diamond })
        }
        if (ProbabilityTool.isHappend(tbl.Collection[0] / 10000)) {
            const weights = this.CollectionWeight[id].map(data => data.Weight);
            const collectionIds = this.CollectionWeight[id].map(data => data.CollectionId);
            const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
            const cId = collectionIds[rdIndex];
            const count = ProbabilityTool.getRandomInt(tbl.Collection[1], tbl.Collection[2]);
            rewardList.push({ id: cId, count: count });
        }
        tbl.MaterialProbability.forEach((p, i) => {
            if (ProbabilityTool.isHappend(p / 10000)) {
                const count = ProbabilityTool.getRandomInt(tbl.MaterialMin[i], tbl.MaterialMax[i]);
                if (rewardList.length <= 6) {
                    rewardList.push({ id: tbl.MaterialId[i], count: count });
                }
            }
        })
        return rewardList;
    }

    openChest(id: number) {
        const count = this.treasureChestData.storage[id];
        const toOpenCount = count > 10 ? 10 : count;
        if (toOpenCount <= 0) return;
        MissionManager.s_instance.updateMissionProgress(MissionType.OPEN_CHEST_WITH_TARGET_TYPE, id, toOpenCount);
        this.treasureChestData.storage[id] -= toOpenCount;
        const tbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(id);
        this.treasureChestData.chestPoint += tbl.Point * toOpenCount;
        let rewardList: ItemData[] = [];
        for (let i = 0; i < toOpenCount; i++) {
            rewardList = rewardList.concat(this.getCompleteOpenReward(id));
        }
        rewardList = ItemDataHelper.combineReward(rewardList);
        WindowHelper.s_instance.openWnd("ChestGetReward", null, [rewardList, id]);
        GetRewardHelper.getItemRewardByList(rewardList);
        Dispatcher.dispatchEvent(EventName.refChest);
        Dispatcher.dispatchEvent(EventName.refChestPoint);
    }

    isShowRedDot() {
        const haveStorage = Object.keys(this.treasureChestData.storage).some(id => this.treasureChestData.storage[id] > 0);
        return haveStorage;
    }
    addOpenCount() {
        this.treasureChestData.openedCount++;
    }

    isChestGuide() {
        return this.treasureChestData.openedCount === 0;
    }

    getChestPoint() {
        return this.treasureChestData.chestPoint;
    }

    obtainChestPointReward() {
        let tbl = this.getCurChestPointTbl()
        if (tbl.point > this.treasureChestData.chestPoint) return;
        this.treasureChestData.hasGetPointRewardEx++;
        // 奖励金币需要加上等级系数
        const item = ItemDataHelper.formatItemsFromList(tbl.reward).map(i => {
            if (i.id === 0) {
                return { id: 0, count: i.count * PlayerManager.s_instance.getLevel() };
            } else {
                return i;
            }
        });
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: item }]);
        Dispatcher.dispatchEvent(EventName.refChestPointReward);
    }
    public getCurChestPointTbl(): TreasureChestPointTbl {
        const tbls: TreasureChestPointTbl[] = ArrayTool.ObjectToArray(GTable.getAllTreasureChestPointTbl());
        if (GameDef.SystemInclude.serverSettlement) {
            tbls.sort((a, b) => a.point - b.point)
            const hasGetData = GModel.treasureChest.data.hasGetPointReward;
            let curTbl: TreasureChestPointTbl;
            if (tbls[tbls.length - 1].id === hasGetData) {
                curTbl = tbls[tbls.length - 1];
            } else if (hasGetData === 0) {
                curTbl = tbls[0];
            } else {
                curTbl = tbls[tbls.map(x => x.id).indexOf(hasGetData) + 1];
            }
            return curTbl;
        } else {
            let idx = this.treasureChestData.hasGetPointRewardEx
            if (idx >= 700) {
                let _idx = (idx - 700) % 10 + 700
                let count = Math.floor((idx - 700) / 10)
                let tbl = tbls[_idx]
                let _tbl = JSON.parse(JSON.stringify(tbl)) as TreasureChestPointTbl
                _tbl.point += count * 5000
                return _tbl
            } else {
                return tbls[idx]
            }
        }
    }
}

class TreasureChestData {
    constructor(
        public storage: { [id: number]: number } = {},
        public openedCount: number = 0,
        public chestPoint: number = 0,
        public hasGetPointReward: number[] = [],
        public hasGetPointRewardEx: number = 0,//当前已经领了多少个
    ) { };
}