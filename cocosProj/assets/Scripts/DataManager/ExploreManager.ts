import { RewardData } from "../Window/CongratulationWindow";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BuffHelper from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { EventMapTbl } from "../tblDataManager/EventMapTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool from "../Utils/CalculateTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import EmployeeManager from "./EmployeeManager";
import FacilityManager from "./FacilityManager";
import FormulaManager, { OrderType } from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";
import StatisticsManager, { StaticsKey } from "./StatisticsManager";
import { EventTbl } from "../tblDataManager/EventTbl";
import numToString from "../Utils/numToString";
import { MaterialTbl } from "../tblDataManager/MaterialTbl";
import { Item } from "../Entity/Item";

export default class ExploreManager extends BaseMgr {
    private static _instance: ExploreManager;

    public static get s_instance(): ExploreManager {
        if (this._instance == null) {
            this._instance = new ExploreManager();
        }
        return this._instance;
    }
    protected id = 'explore';
    protected localDataKey = GameDef.ExploreData;
    private data: ExploreData;
    private readonly mapIdToType: Map<number, number> = new Map();
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

        this.initData();
        const allExploreTbl: EventMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEventMapTbl());
        allExploreTbl.forEach(item => {
            this.mapIdToType[item.id] = item.mapType;
        })
        try {
            this.data.exploreList.forEach((event) => {
                let tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(event.id);
                if (tbl) {
                    let maxNum = this.mapLevelToMaxStaffNums(tbl.mapLevel)
                    while (event.employeeIdList.length > maxNum) {
                        event.employeeIdList.shift()
                    }
                }
            })
        } catch (e) {
        }
    }
    static release() {
        this._instance = null;
    }
    initData() {
        if (this.data == null) {
            this.data = new ExploreData();
            this.randomExplore();
        }
        if (!this.data.isNewExplore) {
            this.data = new ExploreData();
            this.randomExplore();
        }
        if (this.data != null) {
            this.data.exploreList.forEach((data: Object) => {
                if (data == null) return;
                if (!(data instanceof EventMap)) {
                    data['__proto__'] = EventMap.prototype;
                }
            })
        }
        if (this.data.listLevel == null) {
            this.data.listLevel = {}
        }
    }
    mapLevelToMaxStaffNums(lv: number): number {
        if (lv >= 6) {
            return 3;
        } else if (lv >= 5) {
            return 2;
        }
        return 1;
    }
    getData() {
        return this.data;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    getExploreEvent(): Array<EventMap> {
        if (this.data.exploreList.length == 0) this.randomExplore();
        return this.data.exploreList;
    }

    getEventMapByIndex(idx: number): EventMap {
        return this.data.exploreList[idx];
    }
    divisionMapByMaptype(maps: EventMapTbl[]): Map<number, EventMapTbl[]> {
        let divMaps = new Map<number, EventMapTbl[]>();
        maps.forEach((item) => {
            if (item.mapType !== undefined) {
                if (!divMaps[item.mapType]) {
                    divMaps[item.mapType] = [];
                }
                divMaps[item.mapType].push(item);
            }
        })
        return divMaps;
    }
    private randomExplore() {
        const allExploreTbl = this.getAllUnlockExploreTbls();
        const allQuality4Tbl = allExploreTbl.filter(tbl => tbl.Quality === 4);
        if (allExploreTbl.length === 0) return;

        const divisionExploreTbl = this.divisionMapByMaptype(allExploreTbl);
        const divisionQuality4Tbl = this.divisionMapByMaptype(allQuality4Tbl);

        const maptypeList = []
        let tempExploreList: EventMap[] = []
        this.data.exploreList.forEach(item => {
            let mapType = this.mapIdToType[item.id]
            if (!maptypeList.includes(mapType)) {
                maptypeList.push(mapType)
                tempExploreList.push(item)
            }
        })
        this.data.exploreList = tempExploreList;//兼容旧版本数据，旧版数据可能有同类型洞穴，在此过滤多余的

        Object.keys(divisionExploreTbl).forEach(key => {

            let itemList: EventMapTbl[] = divisionExploreTbl[Number(key)]
            let _mapType = Number(key)
            if (!maptypeList.includes(_mapType)) {
                let tbl: EventMapTbl;
                if (this.data.refreshCount >= 10 && divisionQuality4Tbl[_mapType] && divisionQuality4Tbl[_mapType].length > 0) {
                    let Quality4Tbl: EventMapTbl[] = divisionQuality4Tbl[_mapType]
                    const weight = Quality4Tbl.map(tbl => tbl.Weight);
                    tbl = Quality4Tbl[ProbabilityTool.getHappendIndexWitWeight(weight)];
                    this.data.refreshCount = 0;
                } else {
                    let ExploreTbl = itemList
                    const weight = ExploreTbl.map(tbl => tbl.Weight);
                    tbl = ExploreTbl[ProbabilityTool.getHappendIndexWitWeight(weight)];
                    this.data.refreshCount = 0;
                }
                if (tbl.Quality === 4) this.data.refreshCount = 0;
                let events = [];
                tbl.EventIds.forEach(id => events.push(id));
                let info: EventMap = new EventMap(tbl.id, events);
                this.data.exploreList.push(info);
            }
        })
        this.data.exploreList.sort((a, b) => {
            return this.mapIdToType[a.id] - this.mapIdToType[b.id]
        })
    }

    private getAllUnlockExploreTbls() {
        const allExploreTbl: EventMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEventMapTbl());
        const level = PlayerManager.s_instance.getLevel();
        return allExploreTbl.filter(tbl => tbl.Condition <= level);
    }


    public getEvenMap(index: number, lv: number) {
        let tbl = this.getAllUnlockExploreTbls().find(tbl => tbl.mapLevel === lv && tbl.mapType === index + 1)
        if (tbl) {
            let events = [];
            tbl.EventIds.forEach(id => events.push(id));
            let info: EventMap = new EventMap(tbl.id, events);
            this.data.exploreList[index] = info;
            return this.data.exploreList[index]
        }
    }
    getMapMaxLv(mapType: number) {
        let all = this.getAllUnlockExploreTbls().filter(tbl => tbl.mapType === mapType)
        return Math.max(...all.map(tbl => tbl.mapLevel), 1)
    }
    setEmployee(index: number, idList: number[]) {
        this.data.exploreList[index].employeeIdList = idList;
        if (!this.data.exploreList[index].employeeIdList) {
            this.data.exploreList[index].employeeIdList = []
        }
    }

    getEmployeeByIndex(index: number) {
        if (!this.data.exploreList[index].employeeIdList) {
            this.data.exploreList[index].employeeIdList = []
        }
        return this.data.exploreList[index].employeeIdList;
    }

    getAllSelectEmployee(): Array<number> {
        let allEmployee: Array<number> = [];
        this.data.exploreList.forEach(item => {
            allEmployee = [...allEmployee, ...item.employeeIdList]
        })
        return allEmployee;
    }

    startExplore(index: number) {
        if (this.data.exploreList[index].employeeIdList.length > 0 && this.data.exploreList[index].stamp == 0) {
            this.data.exploreList[index].randomStamp = this.data.exploreList[index].stamp = GameDataManager.s_instance.getDateNow();
            let tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(this.data.exploreList[index].id);
            const powerRequire = Math.round(tbl.Time * DateTool.OneMinute / GameDef.EmployeeConst.ExplorePowerCostInterval);
            this.data.exploreList[index].employeeIdList.forEach(id => {
                EmployeeManager.s_instance.subEmployeePower(id, powerRequire);
            })
            MissionManager.s_instance.updateMissionProgress(MissionType.BUSINESS_TRIP, 0, 1);
            StatisticsManager.s_instance.addStatics(StaticsKey.EXPLORE, 1);
            this.saveData();
        }
    }

    accExplore(index: number) {
        if (this.data.exploreList[index].employeeIdList.length > 0 && this.data.exploreList[index].stamp > 0) {
            let tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(this.data.exploreList[index].id);
            let start = GameDataManager.s_instance.getDateNow() - tbl.Time * this.data.exploreList[index].employeeIdList.length * GameDef.OneMinute;//使得冒险时间倒流，以便快速完成

            this.data.exploreList[index].randomStamp -= this.data.exploreList[index].stamp - start;
            this.data.exploreList[index].stamp = start;
            //console.log(`冒险开始时间:`, new Date(this.data.exploreList[index].stamp))
            //console.log(`冒险笔记开始时间:`, new Date(this.data.exploreList[index].randomStamp))
            this.randomNoteByIndex(index);
            if (this.data.exploreVideo > 0) {
                this.subVideoRemain();
            } else if (PropertyManager.s_instance.get("FreeVideoConfig").ExploreSpeedUp > 0) {
                let data = PropertyManager.s_instance.get("FreeVideoConfig");
                data.ExploreSpeedUp -= 1;
                PropertyManager.s_instance.set("FreeVideoConfig", data);
            }

            this.saveData();
            Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
        }
    }

    finishExplore(index: number) {
        if (this.data.exploreTimes == null) {
            this.data.exploreTimes = 0;
        }
        this.data.exploreTimes++;
        let info = this.data.exploreList[index];
        let now = GameDataManager.s_instance.getDateNow();
        let rewardData = new Array<RewardData>();
        let tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(info.id);
        // if(now - info.stamp > tbl.Time * GameDef.OneMinute){
        info.employeeIdList.forEach(_employeeId => {
            const BaseRewardBuff = BuffHelper.getExploreBaseRewardBuff(_employeeId);
            const DoubleProbability = BuffHelper.getExploreDoubleRewardBuff(_employeeId);
            const DoubleBuff = ProbabilityTool.isHappend(DoubleProbability) ? 2 : 1;
            let ExploreGlobalSpecialMaterialBuff = 1;
            if (GameDef.Spe_Mat_Arr.includes(tbl.Reward[0])) {
                ExploreGlobalSpecialMaterialBuff = BuffHelper.getExploreGlobalSpecialMaterialBuff();
            }
            rewardData.push({ id: tbl.Reward[0], count: Math.round(tbl.Reward[1] * tbl.Time * BaseRewardBuff * DoubleBuff * ExploreGlobalSpecialMaterialBuff) });
            const ExploreSpecialItemBuff = BuffHelper.getExploreSpecialItem(_employeeId);
            for (let i = 0; i < tbl.RandomReward.length; ++i) {
                const RareItemWeightBuff = BuffHelper.getRareItemProbabilityBuff(tbl.RandomReward[i], _employeeId);
                if (ProbabilityTool.isHappend(tbl.RandomProbability[i] * ExploreSpecialItemBuff * RareItemWeightBuff / 10000)) {
                    let count = ProbabilityTool.getRandomInt(1, 3);
                    rewardData.push({ id: tbl.RandomReward[i], count });
                }
            }
        })

        // }

        WindowHelper.s_instance.openWnd("Congratulation", () => {
            this.data.exploreList[index].isFinish = true;
            this.saveData();
            Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
            this.checkExploreFinish(index);
        }, [{ reward: rewardData }])
    }

    private checkExploreFinish(index: number) {
        if (this.data.exploreList[index].isFinish == true && this.data.exploreList[index].noteList.length == 0) {
            const _tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(this.data.exploreList[index].id);
            let maptype = _tbl.mapType
            let listIndex = index

            this.data.exploreList[index] = null;
            const AllExploreTbl = this.getAllUnlockExploreTbls();
            if (AllExploreTbl.length == 0) return;

            // let id:number = keys[Math.floor(Math.random() * keys.length)];
            const weights = AllExploreTbl.map(tbl => tbl.Weight);
            let tbl = AllExploreTbl[ProbabilityTool.getHappendIndexWitWeight(weights)];
            let events = [];
            tbl.EventIds.forEach(id => events.push(id));
            if (!this.randomExploreByindex(listIndex, maptype)) {//刷新这一条
                let info: EventMap = new EventMap(_tbl.id, events);
                this.data.exploreList[index] = info;
            }
            let lastMap = this.data.exploreList[index]
            if (PlayerManager.s_instance.isClearAd()) {
                let lv = 1
                if (this.getListLevel(index))
                    lv = this.getListLevel(index)
                lastMap = this.getEvenMap(index, lv)
            }
            Dispatcher.dispatchEvent(EventName.refExplore, [lastMap, index]);
            this.saveData();
        }
    }
    resetExploreByindex(index: number, lv: number) {
        if (this.data.exploreList[index].isFinish == false && this.data.exploreList[index].employeeIdList.length === 0 && this.data.exploreList[index].noteList.length == 0) {
            let tbl = this.getAllUnlockExploreTbls().find(tbl => tbl.mapLevel === lv && tbl.mapType === index + 1)
            if (tbl) {
                let events = [];
                tbl.EventIds.forEach(id => events.push(id));
                let info: EventMap = new EventMap(tbl.id, events);
                this.data.exploreList[index] = info;
                Dispatcher.dispatchEvent(EventName.refExplore, [this.data.exploreList[index], index]);
            } else {
                ToastHelper.showTip('未找到此等级的探险洞穴!')
            }
        } else {
            ToastHelper.showTip('重置探险洞穴失败!')
        }
    }
    private randomExploreByindex(listIndex: number, maptype: number) {
        const allExploreTbl = this.getAllUnlockExploreTbls();
        const allQuality4Tbl = allExploreTbl.filter(tbl => tbl.Quality === 4);
        if (allExploreTbl.length === 0) return false;

        const divisionExploreTbl = this.divisionMapByMaptype(allExploreTbl);
        const divisionQuality4Tbl = this.divisionMapByMaptype(allQuality4Tbl);

        let itemList: EventMapTbl[] = divisionExploreTbl[maptype]
        let _mapType = maptype

        let tbl: EventMapTbl;
        if (this.data.refreshCount >= 10 && divisionQuality4Tbl[_mapType] && divisionQuality4Tbl[_mapType].length > 0) {
            let Quality4Tbl: EventMapTbl[] = divisionQuality4Tbl[_mapType]
            const weight = Quality4Tbl.map(tbl => tbl.Weight);
            tbl = Quality4Tbl[ProbabilityTool.getHappendIndexWitWeight(weight)];
            this.data.refreshCount = 0;
        } else {
            let ExploreTbl = itemList
            const weight = ExploreTbl.map(tbl => tbl.Weight);
            tbl = ExploreTbl[ProbabilityTool.getHappendIndexWitWeight(weight)];
            this.data.refreshCount = 0;
        }
        if (tbl.Quality === 4) this.data.refreshCount = 0;
        let events = [];
        tbl.EventIds.forEach(id => events.push(id));
        let info: EventMap = new EventMap(tbl.id, events);
        this.data.exploreList[listIndex] = info;
        return true;
    }

    //完成笔记
    finishNote(index: number, eventId: number) {
        let idx = this.data.exploreList[index].noteList.indexOf(eventId);
        if (idx > -1) {
            this.data.exploreList[index].noteList.splice(idx, 1);
            this.saveData();
            this.checkExploreFinish(index);
            Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
        }
    }

    finishAllNote(index: number) {
        const showReward = (id: number, count: number) => {
            setTimeout(() => {
                ToastHelper.showGoodsReward(id, count);
            }, 350);
        }
        // 先结算普通事件
        const normalEvent = this.data.exploreList[index].noteList.filter(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
            return tbl.Tpye === 0;
        });
        if (normalEvent) {
            normalEvent.forEach(id => {
                const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                let lv = PlayerManager.s_instance.getLevel() + 1;
                let coin = CalculateTool.eval(tbl.CoinReward.replace("lv", lv.toString()));
                if (coin > 0) {
                    PlayerManager.s_instance.addMoney(coin);
                    showReward(0, coin);
                }
                if (tbl.DiamondReward) {
                    PlayerManager.s_instance.addDiamond(tbl.DiamondReward);
                    PropertyManager.s_instance.change("exploreDiamond", tbl.DiamondReward);
                    showReward(1, tbl.DiamondReward);
                }

                if (tbl.MaterialReward.length > 1) {
                    for (let i = 0; i < tbl.MaterialReward.length; i += 2) {
                        GetRewardHelper.getItemReward(tbl.MaterialReward[i], tbl.MaterialReward[i + 1])
                    }
                }
            })
        }
        // 去除普通事件
        this.data.exploreList[index].noteList = this.data.exploreList[index].noteList.filter(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
            return tbl.Tpye !== 0;
        });
        // 如果还有交付事件，结算交付事件
        if (this.data.exploreList[index].noteList.length > 0) {
            const callNext = (id: number) => {

                const tbl: EventTbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
                let demand = ExploreManager.s_instance.getDemandByEventId(
                    index,
                    tbl.id
                );
                const tbl2: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(demand.demandId);
                WindowHelper.s_instance.openWnd("ExploreMissionNote", null, [index, tbl, () => {
                    let lv = PlayerManager.s_instance.getLevel() + 1;
                    let tr = parseInt(tbl.TrophyReward)
                    if (tr && tbl.Demand[0] == 2) {
                        var trophyReward = 0
                        var coin1 = 0
                        var orderRatio = 2//2倍地鼠奖励
                        console.log("FormulaManager.s_instance.getPrice(demand.demandId, OrderType.H;amster) =",
                            FormulaManager.s_instance.getPrice(tbl2.id, OrderType.Hamster));
                        console.log("getTrophyByFormulaId =", PlayerManager.s_instance.getTrophyByFormulaId(tbl2.id, demand.count * orderRatio,
                            OrderType.Hamster
                        ));
                        coin1 = FormulaManager.s_instance.getPrice(tbl2.id, OrderType.Hamster) * demand.count * orderRatio;
                        trophyReward = PlayerManager.s_instance.getTrophyByFormulaId(tbl2.id, demand.count * orderRatio, OrderType.Hamster);
                        PlayerManager.s_instance.addMoney(coin1);
                        PlayerManager.s_instance.addTrophy(trophyReward);
                        showReward(0, coin1);
                        showReward(2, trophyReward);
                    }
                    else {
                        let coin = CalculateTool.eval(tbl.CoinReward.replace("lv", lv.toString()));
                        if (coin > 0) {
                            PlayerManager.s_instance.addMoney(coin);
                            showReward(0, coin);
                        }
                        if (tbl.DiamondReward) {
                            PlayerManager.s_instance.addDiamond(tbl.DiamondReward);
                            PropertyManager.s_instance.change("exploreDiamond", tbl.DiamondReward);
                            showReward(1, tbl.DiamondReward);
                        }

                        if (tbl.MaterialReward.length > 1) {
                            for (let i = 0; i < tbl.MaterialReward.length; i += 2) {
                                GetRewardHelper.getItemReward(tbl.MaterialReward[i], tbl.MaterialReward[i + 1], {
                                    showRewardDelayMillesecond: 350,
                                })
                            }
                        }
                    }
                    this.finishNote(index, id);
                    if (this.data.exploreList[index].noteList[0]) {
                        // 变为异步，这样可以在窗口关闭后吊起
                        setTimeout(() => callNext(this.data.exploreList[index].noteList[0]), 1);
                    }
                }, () => {
                    this.finishNote(index, id);
                    if (this.data.exploreList[index].noteList[0]) {
                        // 变为异步，这样可以在窗口关闭后吊起
                        setTimeout(() => callNext(this.data.exploreList[index].noteList[0]), 1);
                    }
                }]);
            }
            callNext(this.data.exploreList[index].noteList[0]);
        }
        Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
        this.checkExploreFinish(index);
    }

    finishAllNote2(showType: number) {//0记录 1收集
        // let allGoodsReward: Array<> = new Array()//商品奖励统计
        let allGoodsRewardMap: Map<number, number> = new Map()//商品奖励统计
        // const showReward = (id: number, count: number) => {
        //     return
        //     setTimeout(() => {
        //         ToastHelper.showGoodsReward(id, count);
        //     }, 350);
        // }

        let getMap = (key: number) => {
            if (!allGoodsRewardMap.get(key))
                allGoodsRewardMap.set(key, 0)
            return allGoodsRewardMap.get(key)
        }
        let setMap = (key: number, count: number) => {
            if (!allGoodsRewardMap.get(key))
                allGoodsRewardMap.set(key, 0)
            allGoodsRewardMap.set(key, allGoodsRewardMap.get(key) + count)
        }

        let normalEventArr = []
        for (let index = 0; index < 6; index++) {
            // 先结算普通事件
            this.data.exploreList[index].noteList.forEach(id => {
                const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                let key: number = index
                if (tbl.Tpye === 0 && showType == 0) {
                    normalEventArr.push({ key: key, id: id })
                }
                else if (tbl.Tpye !== 0 && showType == 1) {
                    normalEventArr.push({ key: key, id: id })
                }
            });
        }
        //显示奖励卡

        //普通事件
        let ptFunc = (key: number, id: number) => {
            // 先结算普通事件
            const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
            let lv = PlayerManager.s_instance.getLevel() + 1;
            let coin = CalculateTool.eval(tbl.CoinReward.replace("lv", lv.toString()));
            if (coin > 0) {
                setMap(0, coin)
            }
            if (tbl.DiamondReward) {
                PropertyManager.s_instance.change("exploreDiamond", tbl.DiamondReward);
                setMap(1, tbl.DiamondReward)
            }

            if (tbl.MaterialReward.length > 1) {
                for (let i = 0; i < tbl.MaterialReward.length; i += 2) {
                    setMap(tbl.MaterialReward[i], tbl.MaterialReward[i + 1])
                }
            }
        }

        //收集事件
        let sjFunc = () => {
            let isSatisfy = (materialId, demandCount) => {
                let stock = KnapsackManager.s_instance.getGoodsById(materialId);
                return stock >= demandCount;
            }

            let finishNote = (index: number, eventId: number) => {
                let idx = this.data.exploreList[index].noteList.indexOf(eventId);
                if (idx > -1) {
                    this.data.exploreList[index].noteList.splice(idx, 1);
                    this.saveData();
                    this.checkExploreFinish(index);
                }
            }

            let successFunc = (tbl, tbl2, demand, key, id: number) => {
                let lv = PlayerManager.s_instance.getLevel() + 1;
                let tr = parseInt(tbl.TrophyReward)
                if (tr && tbl.Demand[0] == 2) {
                    var trophyReward = 0
                    var coin1 = 0
                    var orderRatio = 2//2倍地鼠奖励
                    coin1 = FormulaManager.s_instance.getPrice(tbl2.id, OrderType.Hamster) * demand.count * orderRatio;
                    trophyReward = PlayerManager.s_instance.getTrophyByFormulaId(tbl2.id, demand.count * orderRatio, OrderType.Hamster);
                    setMap(0, coin1)
                    setMap(2, trophyReward)
                }
                else {
                    let coin = CalculateTool.eval(tbl.CoinReward.replace("lv", lv.toString()));
                    if (coin > 0) {
                        setMap(0, coin)
                    }
                    if (tbl.DiamondReward) {
                        // PlayerManager.s_instance.addDiamond(tbl.DiamondReward);
                        // PropertyManager.s_instance.change("exploreDiamond", tbl.DiamondReward);
                        setMap(1, tbl.DiamondReward)
                    }

                    if (tbl.MaterialReward.length > 1) {
                        for (let i = 0; i < tbl.MaterialReward.length; i += 2) {//获取奖励
                            setMap(tbl.MaterialReward[i], tbl.MaterialReward[i + 1])
                        }
                    }
                }
                finishNote(key, id);
            }

            let failFunc = (key, id) => {
                finishNote(key, id);
            }

            for (let i = 0; i < normalEventArr.length; i++) {
                const data = normalEventArr[i];
                let id = data.id
                let key = data.key
                const tbl: EventTbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
                let demand = ExploreManager.s_instance.getDemandByEventId(
                    key,
                    tbl.id
                );
                const tbl2: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(demand.demandId);

                if (isSatisfy(demand.demandId, demand.count)) {
                    for (let i = 0; i < tbl.Demand.length; i += 2) {
                        KnapsackManager.s_instance.subGoods(
                            tbl.Demand[i],
                            tbl.Demand[i + 1]
                        );
                    }
                    successFunc(tbl, tbl2, demand, key, id)
                }
                else {
                    WindowHelper.s_instance.openWnd("ExploreMissionNote", null, [key, tbl, () => {
                    }, () => {
                        failFunc(key, id)
                    }]);
                    break
                }
            }
            // Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
        }

        if (showType == 0) {
            normalEventArr.forEach(element => {
                ptFunc(element.key, element.id)
            });
        }
        else {
            sjFunc()
        }

        let allGoodsReward: Array<Item> = new Array()
        if (allGoodsRewardMap.size > 0) {
            allGoodsRewardMap.forEach((count, key) => {
                allGoodsReward.push(new Item(key, count))
            });
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: allGoodsReward }])

            for (let index = 0; index < 6; index++) {
                this.data.exploreList[index].noteList = this.data.exploreList[index].noteList.filter(id => {
                    const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                    if (showType === 0) {
                        return tbl.Tpye !== 0;
                    }
                    return id
                    // else if (showType = 1) {
                    //     return tbl.Tpye === 0;
                    // }
                });
                this.checkExploreFinish(index)
            }

            Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
        }

        /*遍历数据
        判断是否足够可以扣除
        GoodsReward商品奖励统计
        */
    }

    //判断是否有任何可以领取物
    checkRecvCondition(index: number) {
        if (this.data.exploreList[index].employeeIdList.length > 0) {
            for (let item of this.data.exploreList[index].noteList) {
                const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(item);
                if (tbl.Tpye !== 0) {//计算交付事件
                    let demand = ExploreManager.s_instance.getDemandByEventId(index, tbl.id);
                    let stock = KnapsackManager.s_instance.getGoodsById(demand.demandId);
                    if (stock >= demand.count) {
                        return true;
                    }
                }
                else {//普通事件
                    return true;
                }
            }
        }
        return false;
    }
    exploreNoteDemand() {
        let makenoteList = []
        this.data.exploreList.forEach((item, index) => {
            let makeNote = [];
            item.noteList.forEach((id) => {
                const tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                if (tbl.Tpye === 2) {
                    let demand = this.getDemandByEventId(index, tbl.id);
                    let stock = KnapsackManager.s_instance.getGoodsById(demand.demandId);
                    if (stock < demand.count) {
                        makeNote.push([demand.demandId, demand.count])
                    }
                }
            });
            makenoteList = [...makenoteList, ...makeNote]
        })
        //console.log(makenoteList)
        return makenoteList
    }

    randomNoteInMinute() {
        for (let i = 0; i < this.data.exploreList.length; ++i) {
            let data = this.data.exploreList[i];

            if (data == null
                || data.stamp == 0) continue;

            this.randomNoteByIndex(i);
        }
        Dispatcher.dispatchEvent(EventName.refExploreItemBtn);
        this.saveData();
    }

    private randomNoteByIndex(index: number) {
        let info = this.data.exploreList[index];
        let tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(info.id);

        let now = GameDataManager.s_instance.getDateNow();
        if (now - info.stamp > tbl.Time * GameDef.OneMinute) now = info.stamp + tbl.Time * GameDef.OneMinute;
        let count = Math.floor((now - info.randomStamp) / GameDef.OneMinute);
        info.randomStamp += count * GameDef.OneMinute;

        let maxNoteCount = info.employeeIdList.length * 5//每个员工最多因其产生5个冒险笔记,且应当是顺位产生即1-5由第一个员工
        for (let j = 0; j < count; ++j) {

            for (let i = 0; i < info.randomNoteList.length; ++i) {
                let id = info.randomNoteList[i];
                if (info.noteList.length > maxNoteCount) return;
                let playerIdx = Math.floor(info.noteList.length / 5)
                if (info.employeeIdList[playerIdx] != null && this.checkNoteTrigger(id, info.employeeIdList[playerIdx])) {
                    info.randomNoteList.splice(i, 1);
                    info.noteList.push(id);
                    let noteTbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                    if (noteTbl.Tpye == 2 || noteTbl.Tpye == 3) {
                        let demandId = -1;
                        if (noteTbl.Demand[0] == 1) {
                            demandId = FacilityManager.s_instance.randomMaterialId();
                        } else {
                            // 探险
                            demandId = FormulaManager.s_instance.randomFormula(OrderType.Explore);
                        }
                        info.noteDemandList.push({
                            eventId: id,
                            demandId,
                            count: noteTbl.Demand[1]
                        });
                    }
                    //每当员工产生五个冒险笔记，则换到下一个员工，即重置员工及冒险笔记效果,通过随机事件剩余数量来判断时机。
                    if (info.noteList.length % 5 === 0 && info.randomNoteList.length !== tbl.EventIds.length) {
                        let events = [];
                        tbl.EventIds.forEach(id => events.push(id));
                        info.randomNoteList = events;
                        break;
                    }
                }
            }
        }
        //console.log(`最大冒险笔记${maxNoteCount} 当前${info.noteList.length}`)
        if (this.data.exploreTimes < 3) {
            if (info.noteList.length < 1) {
                const firstEventId = Object.keys(GameDataManager.s_instance.getConfigPool().getAllEventTbl())[0];
                info.noteList.push(Number(firstEventId));
            }
        }
    }

    getDemandByEventId(index, eventId) {
        let info = this.data.exploreList[index];
        return info.noteDemandList.find(obj => obj.eventId == eventId);
    }

    private checkNoteTrigger(id: number, _employeeId: number): boolean {
        let tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
        if (tbl.DiamondReward > 0 && !PropertyManager.s_instance.contrastSize("exploreDiamond", GameDef.Explore.DiamondLimit)) {
            return false;
        }
        if (ProbabilityTool.isHappend((tbl.Probability * BuffHelper.getExploreNoteHappendBuff(_employeeId, id)) / 10000)) {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(_employeeId);
            let employeeAttr = expData.getAttr();
            const value = [employeeAttr.finalProperty.strength, employeeAttr.finalProperty.wit, employeeAttr.finalProperty.speed]
            let condition = tbl.TriggerCondition[0];
            if (condition <= 3) {
                if (value[condition - 1] > tbl.TriggerCondition[1]) return true;
            } else if (employeeAttr.skill.indexOf(tbl.TriggerCondition[1]) > -1) {
                return true;
            }
        }
        return false;
    }

    checkRedPoint() {
        let now = GameDataManager.s_instance.getDateNow();
        for (let i = 0; i < this.data.exploreList.length; ++i) {
            let info = this.data.exploreList[i];
            let tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(info.id);
            if (info.isFinish == false && now - info.stamp > info.getRequireTime()) {
                return true;
            }
        }
        return false;
    }

    IsNextDay() {
        if (this.data.dayStamp === undefined) {
            this.data.dayStamp = 0;
        }
        if (DateTool.IsNextDay(this.data.dayStamp, GameDataManager.s_instance.getDateNow())) {
            this.data.exploreVideo = GameDef.Explore.VideoTime;
            this.data.dayStamp = GameDataManager.s_instance.getDateNow();
            this.data.freeRefresh = GameDef.Explore.FreeRefresh;
        }
    }

    getVideoRemain() {
        this.IsNextDay();
        return GameDef.Debug.btVersion ? 1000 : this.data.exploreVideo;
    }

    subVideoRemain() {
        this.IsNextDay();
        this.data.exploreVideo--;
    }

    getFreeRefreshTime() {
        if (this.data.freeRefresh === undefined) {
            this.data.freeRefresh = GameDef.Explore.FreeRefresh;
        }
        this.IsNextDay();
        return this.data.freeRefresh;
    }

    subFreeRefreshTime() {
        if (this.data.freeRefresh === undefined) {
            this.data.freeRefresh = GameDef.Explore.FreeRefresh;
        }
        this.IsNextDay();
        this.data.freeRefresh--;
    }

    refreshExplore() {
        const newList: Array<EventMap> = [];
        this.data.exploreList.forEach(data => {
            if (data.employeeIdList.length > 0) {
                newList.push(data);
            }
        })
        this.data.exploreList = newList;
        this.randomExplore();
        if (!this.data.refreshCount) {
            this.data.refreshCount = 0;
        }
        this.data.refreshCount += 1;
        Dispatcher.dispatchEvent(EventName.refAllExplore);
        this.saveData();
    }

    /**
    * 获取累计探险次数
    * 
    */
    getAccExploreTime() {
        return this.data.exploreTimes;
    }

    //1.玩家未达到富可敌国称号时，刷新到5级洞穴时，保持现有提示
    //2.玩家达到富可敌国称号后，刷新到5级洞穴时不提示，改为刷新到6级洞穴时进行提示
    hasRareExplore() {
        let ret = { rare: false, maxLv: 0 }

        this.data.exploreList.forEach(data => {
            if (PlayerManager.s_instance.getLevel() >= 7) {
                const tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(data.id);
                if (tbl.mapLevel >= 6 && data.employeeIdList.length === 0) {
                    ret.rare = true
                    ret.maxLv = Math.max(ret.maxLv, tbl.mapLevel)
                }
            } else {
                const tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(data.id);
                if (tbl.mapLevel >= 5 && data.employeeIdList.length === 0) {
                    ret.rare = true
                    ret.maxLv = Math.max(ret.maxLv, tbl.mapLevel)
                }
            }
        });
        return ret
    }

    public getListLevel(index: number) {
        if (!this.data.listLevel[index]) {
            this.data.listLevel[index] = 0;
        }
        return this.data.listLevel[index]
    }
    public setListLevel(index: number, lv: number) {
        return this.data.listLevel[index] = lv
    }
}

class ExploreData {
    constructor(
        public exploreList: Array<EventMap> = [],
        public exploreVideo = GameDef.Explore.VideoTime,
        public dayStamp = 0,
        public freeRefresh = GameDef.Explore.FreeRefresh,
        public exploreTimes = 0,
        public refreshCount: number = 0,
        public isNewExplore: boolean = true,

        public listLevel: { [index: number]: number }//记录洞穴里面
    ) { }
}

export class EventMap {
    constructor(
        public id: number,
        public randomNoteList: Array<number>,
        public isFinish: boolean = false,
        public randomStamp: number = 0,
        public stamp: number = 0,
        public employeeId: number = -1,//即将废弃
        public employeeIdList: number[] = [],
        public noteList: Array<number> = [],
        public noteDemandList: Array<{ eventId, demandId, count }> = []
    ) {

    }

    getRequireTime() {
        let sumTime = 0;
        this.employeeIdList.forEach(id => {
            const timeBuff = BuffHelper.getExploreTimeBuff(id);
            const tbl = GameDataManager.s_instance.getConfigPool().getEventMapTblById(this.id);
            let curtime = tbl.Time * GameDef.OneMinute * timeBuff;
            sumTime += curtime;
        })
        return sumTime;
    }
}

