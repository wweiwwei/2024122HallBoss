import { RewardData } from "../Window/CongratulationWindow";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import ActivityHelper from "../Helper/Activitys/ActivityHelper";
import BuffHelper from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { MineBattleMapTbl } from "../tblDataManager/MineBattleMapTbl";
import { MineMapAreaTbl } from "../tblDataManager/MineMapAreaTbl";
import { MineRewardTbl } from "../tblDataManager/MineRewardTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import Global from "../Utils/Global";
import ProbabilityTool from "../Utils/ProbabilityTool";
import FormulaManager from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";
import StatisticsManager, { StaticsKey } from "./StatisticsManager";
import EmployeeManager from "./EmployeeManager";
import BattleInfoBuilder from "../Helper/BattleInfoBuilder";
import { BattleProcessor, BattleResult } from "../Helper/Battle/BattleProcessor";
import WindowName from "../Window/WindowName";

export default class MineManager extends BaseMgr {
    protected id: string = "Mine";
    protected localDataKey = GameDef.MineData;
    private static _instance: MineManager;

    public static get s_instance(): MineManager {
        if (!MineManager._instance) {
            MineManager._instance = new MineManager();
        }
        return MineManager._instance;
    }

    private mineData: MineData;
    private mineRewardTbl: MineRewardTbl[];
    // private mineRewardWeight: number[] = [];
    private mineMapAreaTbl: { [areaId: number]: MineMapAreaTbl[] } = {};

    private mineRewardList: RewardData[] = [];

    private currentBattleInfo: { isBlock: boolean, pos: number[] };

    private randomBattleMapTbls: MineBattleMapTbl[] = [];
    private blockBattleMapTbls: { [floor: number]: MineBattleMapTbl } = {};

    constructor() {
        super();
        this.mineData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        const MineBattleMapTbls: MineBattleMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMineBattleMapTbl());
        MineBattleMapTbls.forEach(tbl => {
            if (tbl.Guard > 0) {
                this.blockBattleMapTbls[tbl.Guard] = tbl;
            } else {
                this.randomBattleMapTbls.push(tbl);
            }
        })
        this.mineRewardTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMineRewardTbl());

        const areaTbls: MineMapAreaTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMineMapAreaTbl());
        areaTbls.forEach(tbl => {
            if (!this.mineMapAreaTbl[tbl.AreaID]) {
                this.mineMapAreaTbl[tbl.AreaID] = [];
            }
            this.mineMapAreaTbl[tbl.AreaID].push(tbl);
        })

        if (this.mineData == null) {
            this.mineData = new MineData(
                [],
                0,
                0);
            this.mineData.currentMap = [this.getNextMapRow(), this.getNextMapRow(), this.getNextMapRow()];
            this.saveData();
        }
        if (!this.mineData.BossConquer) {
            this.mineData.BossConquer = [];
            this.saveData();
        }
    }

    getData() {
        return this.mineData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.mineData);
    }

    getMineData() {
        this.updateMinePower();
        this.IsNextDay();
        return this.mineData;
    }

    resetFloor() {
        this.mineData.currentFloor = Math.max(1, this.mineData.currentFloor - 5000);
        this.mineData.Block = false;
        if (this.blockBattleMapTbls[this.mineData.currentFloor]) {
            this.mineData.Block = true;
            Dispatcher.dispatchEvent(EventName.refMineBlock);
        }
        this.saveData();
        Dispatcher.dispatchEvent(EventName.refMineFloor);
        Dispatcher.dispatchEvent(EventName.refMineBlock);
        Dispatcher.dispatchEvent(EventName.MineFloorChange);
    }

    IsNextDay() {
        if (DateTool.IsNextDay(this.mineData.dayTime, GameDataManager.s_instance.getDateNow())) {
            this.mineData.dayTime = GameDataManager.s_instance.getDateNow();
            this.mineData.isAuto = false;
            this.mineData.VideoRecoverRemain = GameDef.MinePowerVideoTime;
            this.mineData.VideoItemRemain = GameDef.MineItemVideoTime;
            this.saveData();
        }
    }

    //#region Power

    subPowerVideoRemain() {
        if (this.mineData.VideoRecoverRemain == 0) {
            return;
        }
        if (this.mineData.VideoRecoverRemain === undefined) {
            this.mineData.VideoRecoverRemain = GameDef.MinePowerVideoTime;
        }
        this.IsNextDay();
        this.mineData.VideoRecoverRemain--;
    }

    getPowerVideoRemain() {
        if (this.mineData.VideoRecoverRemain === undefined) {
            this.mineData.VideoRecoverRemain = GameDef.MinePowerVideoTime;
        }
        this.IsNextDay();
        return GameDef.Debug.btVersion ? 1000 : this.mineData.VideoRecoverRemain;
    }

    updateMinePower() {
        const maxPower = GameDef.MineMaxPower;
        const recover = Math.floor((GameDataManager.s_instance.getDateNow() - this.mineData.lastPowerRefreshTime) / GameDef.MinePowerRecoverInterval);
        this.mineData.lastPowerRefreshTime += recover * GameDef.MinePowerRecoverInterval;
        if (this.mineData.currentPower + recover > maxPower) {
            this.mineData.currentPower = maxPower;
        } else {
            this.mineData.currentPower += recover;
        }
        if (recover >= 1) {
            Dispatcher.dispatchEvent(EventName.refMinePower);
            Dispatcher.dispatchEvent(EventName.tryBeginAutoMine);
        }
        this.saveData();
    }

    subPower(n: number) {
        if (this.mineData.currentPower >= n) {
            this.mineData.currentPower -= n;
            MissionManager.s_instance.updateMissionProgress(MissionType.MINE, 0, n);
            MissionManager.s_instance.updateMissionProgress(MissionType.MINE_MAX_FLOOR, 0, n);
            Dispatcher.dispatchEvent(EventName.refMinePower);
            KnapsackManager.s_instance.addGoods(GameDef.mineCointId, n);
            Dispatcher.dispatchEvent(EventName.refMinePoint);
            this.saveData();
            return true;
        } else {
            return false;
        }
    }

    addPower(n: number) {
        this.mineData.currentPower += n;
        if (this.mineData.currentPower > GameDef.MineMaxItemPower) {
            this.mineData.currentPower = GameDef.MineMaxItemPower;
        }
        Dispatcher.dispatchEvent(EventName.refMinePower);
        Dispatcher.dispatchEvent(EventName.tryBeginAutoMine);
        this.saveData();
    }

    //#endregion

    //#region set Map
    nextFloor() {
        if (this.mineData.currentMap.length === 6) {
            this.mineData.currentMap.shift();
            this.mineData.currentMap.push(this.getNextMapRow());
            this.mineData.currentFloor++;
            StatisticsManager.s_instance.addStatics(StaticsKey.MINE_FLOOR, 1);
            const maxFloor = PropertyManager.s_instance.get("mineMaxFloor");
            if (this.mineData.currentFloor > maxFloor) {
                PropertyManager.s_instance.set("mineMaxFloor", this.mineData.currentFloor);
            }
            if (this.blockBattleMapTbls[this.mineData.currentFloor]) {
                this.mineData.Block = true;
                Dispatcher.dispatchEvent(EventName.refMineBlock);
            }
            this.saveData();
            Dispatcher.dispatchEvent(EventName.MineFloorChange);
            return true;
        } else {
            this.mineData.currentMap.push(this.getNextMapRow());
            this.mineData.currentFloor++;
            const maxFloor = PropertyManager.s_instance.get("mineMaxFloor");
            if (this.mineData.currentFloor > maxFloor) {
                PropertyManager.s_instance.set("mineMaxFloor", this.mineData.currentFloor);
            }
            this.saveData();
            Dispatcher.dispatchEvent(EventName.MineFloorChange);
            return false;
        }

    }

    getBlockMapTbl() {
        return this.blockBattleMapTbls[this.mineData.currentFloor];
    }

    private getNextMapRow() {
        let tbls = this.mineMapAreaTbl[this.mineData.currentAreaId];
        if (this.mineData.currentAreaRowIndex >= tbls.length) {
            this.mineData.currentAreaId = this.getNextMapAreaId();
            this.mineData.currentAreaRowIndex = 0;
            tbls = this.mineMapAreaTbl[this.mineData.currentAreaId];
        }

        const tbl = tbls[this.mineData.currentAreaRowIndex];
        const newRow = [tbl.Col1, tbl.Col2, tbl.Col3, tbl.Col4, tbl.Col5, tbl.Col6];
        const map = newRow.map(mapId => {
            let weightList = [];

            this.mineRewardTbl.forEach(tbl => {
                let RareItemWeightBuff = 1;
                if (tbl.RewardId > 10) {
                    RareItemWeightBuff = BuffHelper.getRareItemProbabilityBuff(tbl.RewardId);
                }
                if (tbl.RewardType == 2 && !PropertyManager.s_instance.contrastSize("mineDiamond", GameDef.Mine.DiamondLimit)) {
                    weightList.push(0);
                } else if (tbl.RewardType === 4 && tbl.RewardId == 30011 && !PropertyManager.s_instance.contrastSize("mineNail", GameDef.Mine.NailLimit)) {
                    weightList.push(0);
                } else if (tbl.RewardType === 4 && tbl.RewardId == 30012 && !PropertyManager.s_instance.contrastSize("mineHammer", GameDef.Mine.HammerLimit)) {
                    weightList.push(0);
                } else {
                    weightList.push(tbl.Weight * RareItemWeightBuff);
                }
            })
            const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weightList);

            if (mapId === MineMapType.RANDOM_BRICK) {
                const rd = Math.random();
                const p = tbl.Weight[0] / (tbl.Weight[0] + tbl.Weight[1]);
                const isBrick1 = rd < p;
                mapId = isBrick1 ? MineMapType.BRICK_1 : MineMapType.BRICK_3;
            }
            let life = -1;
            let rewardId = 0;
            if (mapId === MineMapType.NULL) {
                rewardId = this.mineRewardTbl[0].id;
            } else if (mapId === MineMapType.BRICK_1) {
                life = 1;
                const tbl = this.mineRewardTbl[rdIndex];
                rewardId = tbl.id;
            } else if (mapId === MineMapType.BRICK_3) {
                life = 3;
                const tbl = this.mineRewardTbl[rdIndex];
                rewardId = tbl.id;
            } else if (mapId === MineMapType.UNBREAKABLE_BRICK) {
                rewardId = this.mineRewardTbl[0].id;
            } else if (mapId === MineMapType.MAP_BOMB) {
                life = 1;
                rewardId = this.mineRewardTbl[0].id;
            } else if (mapId === MineMapType.BATTLE) {
                life = 9999999;
                const available = this.randomBattleMapTbls.filter(tbl => tbl.UnlockFloor[0] <= this.mineData.currentFloor && tbl.UnlockFloor[1] > this.mineData.currentFloor);
                const weights = available.map(tbl => tbl.Weight);
                const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
                const battleMapTbl = available[rdIndex];
                rewardId = battleMapTbl.id;
            }

            return {
                mapType: mapId,
                rewardId: rewardId,
                life: life
            }
        })
        this.mineData.currentAreaRowIndex++
        return map;
    }

    private getNextMapAreaId() {
        const AreaIds = Object.keys(this.mineMapAreaTbl);
        const Ids = AreaIds.filter(id => {
            const currentFloor = this.mineData.currentFloor;
            const low: number = this.mineMapAreaTbl[id][0].UnlockFloor[0];
            const up: number = this.mineMapAreaTbl[id][0].UnlockFloor[1];
            return currentFloor >= low && currentFloor <= up
        })
        const id = Number(ArrayTool.getRandomElement(Ids));
        return id;
    }

    //#endregion

    //#region use MineItem

    subItemVideoRemain() {
        if (this.mineData.VideoItemRemain === undefined) {
            this.mineData.VideoItemRemain = GameDef.MineItemVideoTime;
        }
        this.IsNextDay();
        this.mineData.VideoItemRemain--;
    }

    getItemVideoRemain() {
        if (this.mineData.VideoItemRemain === undefined) {
            this.mineData.VideoItemRemain = GameDef.MineItemVideoTime;
        }
        this.IsNextDay();
        return this.mineData.VideoItemRemain;
    }

    addMineItem(index: number, count: number) {
        this.mineData.knapsack[index] += count;
        this.saveData();
        Dispatcher.dispatchEvent(EventName.refMineItem);
    }

    useMineItem(i: number, j: number, index: number) {
        if (this.mineData.knapsack[index] > 0) {
            this.mineData.knapsack[index]--;
        }
        let isBreak = false;
        if (index === 0) {
            for (let y = i - 1; y <= i + 1; y++) {
                for (let x = j - 1; x <= j + 1; x++) {
                    isBreak = this.breakBrick(y, x) || isBreak;
                }
            }
        } else if (index === 1) {
            for (let x = 0; x < 6; x++) {
                isBreak = this.breakBrick(i, x) || isBreak;
            }
        } else if (index === 2) {
            for (let y = 0; y < 6; y++) {
                isBreak = this.breakBrick(y, j) || isBreak;
            }
        }
        Dispatcher.dispatchEvent(EventName.refMineItem);
        return isBreak;
    }

    useMapBomb(i: number, j: number) {
        for (let c = 1; c < 6; c++) {
            setTimeout(() => {
                for (let y = i - c; y <= i + c; y++) {
                    for (let x = j - c; x <= j + c; x++) {
                        this.breakBrick(y, x)
                    }
                }
            }, 80 * c)
        }
    }

    //#endregion

    //#region hit brick

    breakBrick(i: number, j: number) {
        if (!this.mineData.currentMap[i]) return false;
        if (!this.mineData.currentMap[i][j]) return false;
        const type = this.mineData.currentMap[i][j].mapType;
        if (type === MineMapType.UNBREAKABLE_BRICK || type === MineMapType.NULL) return false;
        if (type === MineMapType.MAP_BOMB) {
            this.mineData.currentMap[i][j].mapType = MineMapType.NULL;
            Dispatcher.dispatchEvent(EventName.refMine, [i, j, true]);
            this.useMapBomb(i, j);
            return true;
        }
        this.mineData.currentMap[i][j].mapType = MineMapType.NULL;
        if (type === MineMapType.BRICK_1 || type === MineMapType.BRICK_3) {
            const scale = type === MineMapType.BRICK_3 ? 3 : 1;
            this.getReward(this.mineData.currentMap[i][j].rewardId, scale);
        }
        Dispatcher.dispatchEvent(EventName.refMine, [i, j, true]);
        this.saveData();
        return true;
    }

    hitBrick(i: number, j: number, usingAuto: boolean) {
        const type = this.mineData.currentMap[i][j].mapType;
        if (type === MineMapType.UNBREAKABLE_BRICK) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mine_2);
            return;
        }
        if (type === MineMapType.NULL) return;
        if (type === MineMapType.BATTLE) {
            this.subPower(1);
            this.currentBattleInfo = { isBlock: false, pos: [i, j] };
            if (usingAuto) {
                return BattleInfoBuilder.silentMineBattle(this.mineData.currentMap[i][j].rewardId)
            } else {
                WindowHelper.s_instance.openWnd("MineReadyFight", null, [this.mineData.currentMap[i][j].rewardId]);
                Dispatcher.dispatchEvent(EventName.MineBattleWindowOpen);
            }
        } else {
            if (Global.s_instance.getSetting().fastMine && this.mineData.currentPower >= this.mineData.currentMap[i][j].life) {
                this.subPower(this.mineData.currentMap[i][j].life);
                this.mineData.currentMap[i][j].life = 0;
            } else {
                this.subPower(1);
                this.mineData.currentMap[i][j].life--;
            }
            if (this.mineData.currentMap[i][j].life <= 0) {
                this.breakBrick(i, j);
            } else {
                Dispatcher.dispatchEvent(EventName.refMine, [i, j, true]);
            }
        }
        return;
    }

    BeginBlockBattle(usingAuto: boolean) {
        this.currentBattleInfo = { isBlock: true, pos: [] };
        if (usingAuto) {
            return BattleInfoBuilder.silentMineBattle(this.getBlockMapTbl().id)
        } else {
            WindowHelper.s_instance.openWnd("MineReadyFight", null, [this.getBlockMapTbl().id]);
            Dispatcher.dispatchEvent(EventName.MineBattleWindowOpen);
        }
    }

    BattleWin() {
        if (this.currentBattleInfo.isBlock) {
            this.mineData.Block = false;
            if (this.mineData.BossConquer.indexOf(this.mineData.currentFloor) === -1) {
                this.mineData.BossConquer.push(this.mineData.currentFloor);
            }
            Dispatcher.dispatchEvent(EventName.refMineBlock);
            Dispatcher.dispatchEvent(EventName.MineBlockBreak);
        } else {
            this.breakBrick(this.currentBattleInfo.pos[0], this.currentBattleInfo.pos[1]);
        }
    }

    isBlock() {
        return this.mineData.Block;
    }

    getReward(id: number, scale: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getMineRewardTblById(id);
        let count = ProbabilityTool.getRandomInt(tbl.Count[0], tbl.Count[1]);
        if (BuffHelper.IsMineDoubleReward()) {
            count *= 2;
        }
        count *= scale;
        if (tbl.RewardType === MineMapRewardType.NULL) {

        } else if (tbl.RewardType === MineMapRewardType.COIN) {
            count = Math.round(FormulaManager.s_instance.getMostExpensivePrice() * count / 10000);
            this.mineRewardList.push(new RewardData(0, count));
            ToastHelper.showGoodsReward(0, count);
        } else if (tbl.RewardType === MineMapRewardType.DIAMOND) {
            PropertyManager.s_instance.change("mineDiamond", count);
            this.mineRewardList.push(new RewardData(1, count));
            ToastHelper.showGoodsReward(1, count);
        } else if (tbl.RewardType === MineMapRewardType.POWER) {
            this.addPower(count);
            ToastHelper.showGoodsReward(3, count, true);
        } else if (tbl.RewardType === MineMapRewardType.ITEM) {
            if (tbl.RewardId == 30011) {
                PropertyManager.s_instance.change("mineNail", count);
            }
            if (tbl.RewardId == 30012) {
                PropertyManager.s_instance.change("mineHammer", count);
            }
            this.mineRewardList.push(new RewardData(tbl.RewardId, count));
            ToastHelper.showGoodsReward(tbl.RewardId, count);
        } else if (tbl.RewardType === MineMapRewardType.MINE_ITEM) {
            this.addMineItem(tbl.RewardId, count);
            ToastHelper.showGoodsReward(tbl.RewardId, count, true);
        } else if (tbl.RewardType === MineMapRewardType.VIDEO_COIN) {
            count = Math.round(FormulaManager.s_instance.getMostExpensivePrice() * count / 10000);
            Dispatcher.dispatchEvent(EventName.MineOpenMineCoinWindow, [count]);
        } else if (tbl.RewardType === MineMapRewardType.TROPHY) {
            this.mineRewardList.push(new RewardData(2, count));
            ToastHelper.showGoodsReward(2, count);
        } else if (tbl.RewardType === MineMapRewardType.VIDEO_EXPSTONE) {
            count = Math.round(10 + PlayerManager.s_instance.getLevel() * 20);
            Dispatcher.dispatchEvent(EventName.MineOpenMineExpStoneWindow, [count]);
        }

        // 活动道具
        let activity = ActivityHelper.s_instance.activityDailyGatherCount(5);
        if (activity) {
            activity.forEach((m) => {
                if (m.count > 0) {
                    ActivityHelper.s_instance.saveActivityDailyGather(m.count, m.ActivityEnum);
                    this.mineRewardList.push(new RewardData(m.id, m.count));
                }
            })
        }
    }

    addMiningReward(rewardData: RewardData) {
        this.mineRewardList.push(rewardData);
    }

    getThisMiningRewardList() {
        return this.mineRewardList;
    }

    clearMiningRewardList() {
        this.mineRewardList = [];
    }

    setPlayerPos(pos: number[]) {
        this.mineData.playerPos = pos;
        this.saveData();
    }

    isReduceReward(tbl: any) {
        if (tbl instanceof MineBattleMapTbl) {
            if (tbl.Guard > 0) {
                return this.mineData.BossConquer.indexOf(this.mineData.currentFloor) > -1;
            }
        }
        return false;
    }

    //#endregion

    //#region auto

    setAutoMining() {
        this.mineData.isAuto = true;
        this.saveData();
    }

    //#endregion

    getCurrentFloor() {
        return this.mineData.currentFloor;
    }
}

class MineData {
    constructor(
        public currentMap: { mapType: number, rewardId: number, life: number }[][],
        public currentAreaId: number,
        public currentAreaRowIndex: number,
        public playerPos: number[] = null,
        public lastPowerRefreshTime: number = GameDataManager.s_instance.getDateNow(),
        public currentPower: number = GameDef.MineMaxPower,
        public currentFloor: number = 0,
        public knapsack: number[] = [0, 0, 0],
        public isAuto: boolean = false,
        public dayTime: number = GameDataManager.s_instance.getDateNow(),
        public VideoRecoverRemain: number = GameDef.MinePowerVideoTime,
        public VideoItemRemain: number = GameDef.MineItemVideoTime,
        public Block: boolean = false,
        public BossConquer: number[] = [],
    ) { }
}

export enum MineMapRewardType {
    NULL = 0,
    COIN = 1,
    DIAMOND = 2,
    POWER = 3,
    ITEM = 4,
    MINE_ITEM = 5,
    VIDEO_COIN = 6,
    TROPHY = 7,
    VIDEO_EXPSTONE = 8
}

export enum MineMapType {
    NULL = 0,
    BRICK_1 = 1,
    BRICK_3 = 2,
    UNBREAKABLE_BRICK = 3,
    MAP_BOMB = 4,
    RANDOM_BRICK = 5,
    BATTLE = 6,
}