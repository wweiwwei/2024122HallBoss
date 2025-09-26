import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BuffHelper from "../Helper/BuffHelper";
import ToastHelper from "../Helper/ToastHelper";
import { FacilityAttrTbl } from "../tblDataManager/FacilityAttrTbl";
import { FacilityTbl } from "../tblDataManager/FacilityTbl";
import FormulaManager from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import GuidanceManager from "./GuidanceManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import OrderManager from "./OrderManager";
import ForceGuideManager from "./ForceGuideManager";
import CalculateTool from "../Utils/CalculateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import DataHelper from "../Helper/DataHelper";
import PropertyManager from "./PropertyManager";
import ArrayTool from "../Utils/ArrayTool";
import { SubAchievementMissionTbl } from "../tblDataManager/SubAchievementMissionTbl";
import { MissionLvTbl } from "../tblDataManager/MissionLvTbl";
import ManorManager from "./ManorManager";

export default class FacilityManager extends BaseMgr {
    protected id: string = "Facility";
    protected localDataKey = GameDef.FacilityData;
    private static _instance: FacilityManager;

    public static get s_instance(): FacilityManager {
        if (!FacilityManager._instance) {
            FacilityManager._instance = new FacilityManager();
        }
        return FacilityManager._instance;
    }

    private facilityData: FacilityData;
    private facilityAttrTbls: { [id: number]: FacilityAttrTbl };
    private buildEnable: boolean = false;
    private buildPos: cc.Vec2;

    constructor() {
        super();
        this.facilityData = DataHelper.s_instance.getData(this.localDataKey, this.id);
    }
    static release() {
        this._instance = null;
    }
    initData() {
        this.facilityAttrTbls = {};
        let tbls = GameDataManager.s_instance.getConfigPool().getAllFacilityAttrTbl();
        let initFormulaIds = [];
        Object.keys(tbls).forEach(key => {
            this.facilityAttrTbls[tbls[key].FacilityId] = tbls[key];
        })

        if (this.facilityData == null) {
            let DefaultMap = GConfig.facility.initMap
            let map = [];

            for (let i = 0; i < GameDef.CaveRow; ++i) {
                map[i] = [];
                for (let j = 0; j < GameDef.CaveColumn; ++j) {
                    let index = i * GameDef.CaveColumn + j;
                    map[i][j] = DefaultMap[index];
                    if (DefaultMap[index] > 1000) {
                        initFormulaIds.push(DefaultMap[index]);
                    }
                }
            }

            let arr = GConfig.facility.initFacility;
            if (GameDef.Debug.btVersion) {
                const buildingTbls = GameDataManager.s_instance.getConfigPool().getAllFacilityTbl();
                const allBuilding = Object.keys(buildingTbls).filter(id => id != "140005").map(key => Number(key));
                this.facilityData = new FacilityData(allBuilding, map);
            } else {
                if (arr[0] > 0) {
                    this.facilityData = new FacilityData(arr, map);
                } else {
                    this.facilityData = new FacilityData([], map);
                }

            }


            let workplace = this.getAllBuildingFacilityId();
            for (let i = 0; i < workplace.length; ++i) {
                let id = workplace[i]
                this.facilityData.levels[id] = 1;
                if (this.facilityAttrTbls[id].Type == 0) {
                    this.facilityData.materailStock[id] = new MaterialData(this.facilityAttrTbls[id].UpgradeReward[0]);
                }
            }
        }
        if (this.facilityData.employeeSlot == null) {
            this.facilityData.employeeSlot = {}
            this.saveData();
        }
        if (!this.facilityData.Adornment) {
            this.facilityData.Adornment = {}
        }
        Object.keys(this.facilityData.Adornment).forEach((key) => {
            let data: FacilityAdornment = this.facilityData.Adornment[key]
            if (data) {
                Reflect.setPrototypeOf(data, FacilityAdornment.prototype)
                data.dataFix()
            }
        })
        // 第十层老玩家存档修复
        const defaultMapChucks = ArrayTool.chuncked(GConfig.facility.initMap, GameDef.CaveColumn);
        if (!this.facilityData.map[9].some(m => m === 3)) {
            for (let j = 0; j < GameDef.CaveColumn; ++j) {
                let index = 9 * GameDef.CaveColumn + j;
                this.facilityData.map[9][j] = GConfig.facility.initMap[index];
            }
            this.saveData();
        }
        // 第十层老玩家存档修复 下面外加一行0
        if (!this.facilityData.map[11]) {
            this.facilityData.map[11] = [];
            for (let j = 0; j < GameDef.CaveColumn; ++j) {
                let index = 11 * GameDef.CaveColumn + j;
                this.facilityData.map[11][j] = GConfig.facility.initMap[index];
            }
            this.saveData();
        }
        // 第十一层老玩家存档修复
        if (this.facilityData.map[10].every(m => m !== 3)) {
            this.facilityData.map[10] = defaultMapChucks[10].map(e => e);
        }
        // 开启第十二层楼梯
        if (this.facilityData.map[11].every(m => m !== 3)) {
            this.facilityData.map[11] = defaultMapChucks[11].map(e => e);
        }
        // 干掉第十二层的楼梯
        // if (this.facilityData.map[11].some(m => m === 3)) {
        //     this.facilityData.map[11] = defaultMapChucks[11].map(e => e);
        // }
        // if (this.facilityData.map[11].every(m => m !== 3)) {
        //     this.facilityData.map[11] = defaultMapChucks[11].map(e => e);
        // }
        // // 第十二层楼梯位置额外修复
        // if (this.facilityData.map[11].indexOf(3) !== defaultMapChucks[11].indexOf(3)) {
        //     this.facilityData.map[11] = defaultMapChucks[11].map(e => e);
        // }
        // 第十一层十二层老玩家存档修复 下面外加一行0
        if (!this.facilityData.map[12]) {
            this.facilityData.map[12] = [];
            for (let j = 0; j < GameDef.CaveColumn; ++j) {
                this.facilityData.map[12][j] = 0;
            }
        }
        if (!this.facilityData.map[13]) {
            this.facilityData.map[13] = [];
            for (let j = 0; j < GameDef.CaveColumn; ++j) {
                this.facilityData.map[13][j] = 0;
            }
        }

        setTimeout(() => {
            Object.keys(this.facilityData.materailStock).forEach((key) => {
                this.refreshMaterialStock(Number(key));
            });

            initFormulaIds.forEach(id => {
                FormulaManager.s_instance.initFormulaByFacilityId(id);
            })

        }, 1)


        //处理一个员工同时在多个建筑上班或者休息的问题
        this.checkEmployeeSlot();
    }

    dataFix() {
        // 检测附加主线解锁的建筑玩家是否没能获取到
        const subAchievementTbls: SubAchievementMissionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSubAchievementMissionTbl());
        const FacilityIdToMissionId = new Map<number, number>();
        subAchievementTbls.filter(tbl => tbl.RewardFacility[0] > 0).forEach(tbl => {
            FacilityIdToMissionId.set(tbl.RewardFacility[0], tbl.id);
        })
        FacilityIdToMissionId.forEach((missionId, facilityId) => {
            if (MissionManager.s_instance.isMissionComplete(missionId)) {
                const hasBuild = FacilityManager.s_instance.getFacilityLevel(facilityId) > 0;
                const hasStock = FacilityManager.s_instance.getFacilityStock().indexOf(facilityId) > -1;
                if (!hasBuild && !hasStock) {
                    this.facilityData.facilityStock.push(facilityId);
                }
            }
        })

        // 检测按照等级解锁的建筑玩家是否没能获取到
        const missionLvTbls: MissionLvTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMissionLvTbl());
        const lv = PlayerManager.s_instance.getLevel();
        missionLvTbls.filter(tbl => tbl.Level <= lv)
            .map(tbl => tbl.UnlockFacilityId)
            .reduce((a, b) => a.concat(b), [])
            .filter(id => id > 0)
            .forEach(id => {
                const hasBuild = FacilityManager.s_instance.getFacilityLevel(id) > 0;
                const hasStock = FacilityManager.s_instance.getFacilityStock().indexOf(id) > -1;
                if (!hasBuild && !hasStock) {
                    this.facilityData.facilityStock.push(id);
                }
            })
    }

    checkEmployeeSlot() {
        const employeeSet = new Set<number>();
        Object.keys(this.facilityData.employeeSlot).forEach(key => {
            const facilityId = Number(key);
            const employeeId = this.facilityData.employeeSlot[facilityId];
            if (employeeId > -1) {
                if (!employeeSet.has(employeeId)) {
                    employeeSet.add(employeeId);
                } else {
                    this.facilityData.employeeSlot[facilityId] = -1;
                }
            }
        })
    }


    getData() {
        return this.facilityData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.facilityData);
    }

    getFacilityAttrTblById(id: number): FacilityAttrTbl {
        return this.facilityAttrTbls[id];
    }

    getFacilityStock(): Array<number> {
        return this.facilityData.facilityStock;
    }
    getfacilityAdormentById(fid: number) {
        if (fid === -1) {
            return
        }
        if (!this.facilityData.Adornment[fid]) {
            this.facilityData.Adornment[fid] = new FacilityAdornment(fid)
        }
        return this.facilityData.Adornment[fid]
    }
    getAllfacilityAdorments() {
        return this.facilityData.Adornment
    }
    /**
     * 将所有建筑的所有装饰返还
     */
    resetAllfacilityAdorments() {
        Object.keys(this.facilityData.Adornment).map(fid => Number(fid)).forEach((fid) => {
            let ador = this.facilityData.Adornment[fid]
            ador.removeAllAdorments()
        })
    }
    addAdormentInFacility(fid: number, uid: number, blockPos: [number, number]): boolean {
        let adors = this.getfacilityAdormentById(fid)
        return adors.addAdorment(uid, blockPos)
    }
    removeAdormentInFacility(fid: number, uid: number): boolean {
        let adors = this.getfacilityAdormentById(fid)
        return adors.removeAdorment(uid)
    }
    /**
     * 改变装饰位置
     * @param fid 
     * @param uid 
     * @returns succ
     */
    changeAdormentInFacility(fid: number, uid: number, blockPos: [number, number]): boolean {
        let adors = this.getfacilityAdormentById(fid)
        return adors.changeAdorment(uid, blockPos)
    }
    addFacilityToStock(id: number) {
        this.facilityData.facilityStock.push(id);
        Dispatcher.dispatchEvent(EventName.refFacilityStock);
        this.saveData();
    }

    getUpgradeMissionId(id: number): number {
        let tbl = this.getFacilityAttrTblById(id);
        let lv = this.getFacilityLevel(id);
        return tbl.Condition[lv];
    }

    buildFacility(id: number) {
        let idx = this.facilityData.facilityStock.findIndex(stock => stock == id);
        if (idx > -1) {
            let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            let x = this.buildPos.x, y = this.buildPos.y;
            if (!this.setNewFacilityData(id)) {
                return;
            }
            Dispatcher.dispatchEvent(EventName.buildFacility, [id, x, y, tbl.Area]);
            this.facilityData.facilityStock.splice(idx, 1);
            GuidanceManager.s_instance.finishGuidance(id);
            FormulaManager.s_instance.initFormulaByFacilityId(id);
            Dispatcher.dispatchEvent(EventName.refFacilityStock);
            this.onFacilityBuilded(id);
        } else {
            console.log("no facility")
        }
    }

    setNewFacilityData(id: number, underGroundBuilding = false) {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        let map = this.facilityData.map;
        if (this.facilityData.levels[id] == null) this.facilityData.levels[id] = 1;
        if (tbl.Type == FacilityType.Base) {
            this.facilityData.materailStock[id] = new MaterialData(this.facilityAttrTbls[id].UpgradeReward[0]);
        } else if (tbl.Type == FacilityType.Entertain) {
            this.facilityData.materailStock[id] = new MaterialData();
        } else if (tbl.Type == FacilityType.Process) {
            FormulaManager.s_instance.pushFormula(tbl.Formula[0]);
            OrderManager.s_instance.addHamsterOrderById(tbl.Formula[0]);
        }
        if (tbl.Area == 1) {
            map[this.buildPos.y][this.buildPos.x] = id;
        } else if (tbl.Area == 2) {
            map[this.buildPos.y][this.buildPos.x] = id;
            map[this.buildPos.y][this.buildPos.x + 1] = id;
        } else {
            console.error("Build Area Error");
            return false;
        }
        if (underGroundBuilding) {
            this.onFacilityBuilded(id);
        }
        return true;
    }

    private onFacilityBuilded(id: number) {
        MissionManager.s_instance.updateMissionProgress(MissionType.GET_FACILITY, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_FACILITY, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.BUILD_DECORATION, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.BUILD_DORMITORY, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.MAX_FACILITY_LV, id, 1);
        this.saveData();
        ForceGuideManager.s_instance.checkGuideEnd(`2`, id.toString());
        GameDataManager.s_instance.saveToServer();
    }

    getCurrentMaxFacilityLv() {
        const lvs: number[] = ArrayTool.ObjectToArray(this.facilityData.levels);
        return Math.max(...lvs);
    }

    moveFacility(id: number) {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        let map = this.facilityData.map;

        this.clearFacility(id);
        let x = this.buildPos.x, y = this.buildPos.y;
        if (tbl.Area == 1) {
            map[this.buildPos.y][this.buildPos.x] = id;
        } else if (tbl.Area == 2) {
            map[this.buildPos.y][this.buildPos.x] = id;
            map[this.buildPos.y][this.buildPos.x + 1] = id;
        } else {
            console.error("Build Area Error");
            return;
        }

        Dispatcher.dispatchEvent(EventName.moveFacility, [id, x, y, tbl.Area, false]);
        this.saveData();
        GameDataManager.s_instance.saveToServer();
    }

    private clearFacility(id: number) {
        let map = this.facilityData.map;
        let clearFlag = 4;
        for (let i = 0; i < map.length; ++i) {
            for (let j = 0; j < map[i].length; ++j) {
                if (map[i][j] == id) {
                    map[i][j] = clearFlag;
                    clearFlag == 4 ? 5 : 4;
                    Dispatcher.dispatchEvent(EventName.buildCave, [map[i][j], j, i]);
                }
            }
        }
    }

    getMap(): Array<Array<number>> {
        return this.facilityData.map;
    }

    // getMaxFloor():number{
    //     let map = this.getMap();
    //     for(let i = 0; i < map.length; ++i){
    //         if(map[i][0] == 0){
    //             return i;
    //         }
    //     }
    //     return map.length;
    // }

    getFacilityByPos(x: number, y: number): number {
        return this.facilityData.map[y][x];
    }

    getFacilityPosById(id: number): { x, y } {
        let map = this.facilityData.map;
        for (let i = 0; i < map.length; ++i) {
            for (let j = 0; j < map[i].length; ++j) {
                if (map[i][j] == id) {
                    return { x: j, y: i };
                }
            }
        }
        return null;
    }

    setBuildEnable(x: number, y: number, area: number): boolean {
        let map = this.facilityData.map;
        this.buildEnable = false;
        this.buildPos = cc.v2(x, y);

        if (map[y] != null) {
            if (area == 1 && (map[y][x] == 4 || map[y][x] == 5)) {
                this.buildEnable = true;
            }

            if (area == 2 && (map[y][x] == 4 || map[y][x] == 5) && (map[y][x + 1] == 4 || map[y][x + 1] == 5)) {
                this.buildEnable = true;
            }
        }
        return this.buildEnable;
    }

    getWorkingProcessFacility(): Array<number> {
        let map = this.facilityData.map;
        let result = []
        for (let i = 0; i < map.length; ++i) {
            let floor = map[i];
            for (let j = 0; j < floor.length; ++j) {
                if (floor[j] > 1000) {
                    let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(floor[j]);
                    if (tbl.Type == 1) {
                        result.push(tbl.id);
                        j += tbl.Area - 1;
                    }
                }
            }
        }
        return result;
    }

    getAllBuildingFacilityId(): Array<number> {
        let map = this.facilityData.map;
        let result = []
        for (let i = 0; i < map.length; ++i) {
            let floor = map[i];
            for (let j = 0; j < floor.length; ++j) {
                if (floor[j] > 1000) {
                    let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(floor[j]);
                    result.push(tbl.id);
                    j += tbl.Area - 1;
                }
            }
        }
        return result;
    }

    getBuildEnable(): boolean {
        return this.buildEnable;
    }

    getFacilityLevel(id: number): number {
        return this.facilityData.levels[id] || 0;
    }

    updateFacilityLevel(id) {
        let tbl = this.getFacilityAttrTblById(id);
        if (tbl.Type == 0) {
            this.facilityData.materailStock[id].stock += tbl.UpgradeReward[this.facilityData.levels[id]];
        }
        const preMaxLv = this.getCurrentMaxFacilityLv();
        this.facilityData.levels[id]++;
        const currentMaxLv = this.getCurrentMaxFacilityLv();
        if (currentMaxLv > preMaxLv) {
            Dispatcher.dispatchEvent(EventName.MaxFacilityLevelUp);
        }
        MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_FACILITY, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_DECORATION, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.MAX_FACILITY_LV, id, 1);
        Dispatcher.dispatchEvent(EventName.updateFacilitySucc, [id])
        this.saveData();
    }

    refreshMaterialStock(id: number) {
        let now = GameDataManager.s_instance.getDateNow();
        let data = this.facilityData.materailStock[id] as MaterialData;
        const interval = GameDef.OneMinute;
        const Crit = BuffHelper.getFacilityCritBuff(id);
        const time = Math.floor((now - data.stamp) / interval);
        let produceTime = 0;
        if (time > 50) {
            produceTime = Math.floor(time * (1 + Crit));
        } else {
            for (let i = 0; i < time; i++) {
                produceTime += ProbabilityTool.isHappend(Crit) ? 2 : 1;
            }
        }
        const FacilityExpData = this.getFacilityExp(id);
        const curProduce = FacilityExpData.getProduceInfo();
        let output = curProduce.produce;
        let maxStock = Math.floor(curProduce.maxStock);
        if (time > 0) {
            data.stock += Math.floor(produceTime * output);
            data.stamp = data.stamp + time * interval;
        }
        if (data.stock > maxStock) data.stock = maxStock;
    }

    getEntertainmentMax(id: number) {
        let lv = this.getFacilityLevel(id);
        let tbl: FacilityAttrTbl = this.getFacilityAttrTblById(id);

        if (tbl.Type == 2) {
            let output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            let maxStock = output * GameDef.CoinFacilityCapacityLimit;
            return maxStock;
        }
        return 0;
    }

    getMaterialMaxStock(id: number): number {
        let lv = this.getFacilityLevel(id);
        let tbl: FacilityAttrTbl = this.getFacilityAttrTblById(id);
        return CalculateTool.eval(tbl.Attribute[1].replace("lv", lv.toString()));
    }

    getMaterialStock(id): number {
        return (this.facilityData.materailStock[id] || {}).stock;
    }

    getMaterialLastTime(id): number {
        if (!this.facilityData.materailStock.hasOwnProperty(id)) {
            this.facilityData.materailStock[id] = new MaterialData();
        }
        return this.facilityData.materailStock[id].stamp;
    }

    getEmptyCave(area: number) {
        for (let i = 0; i < this.facilityData.map.length; ++i) {
            for (let j = 1; j < this.facilityData.map[i].length; ++j) {
                let cave = this.facilityData.map[i][j];
                if (cave == 4 || cave == 5) {
                    if (area == 1) {
                        return cc.v2(i, j);
                    } else if (this.facilityData.map[i][j + 1] == 4
                        || this.facilityData.map[i][j + 1] == 5) {
                        return cc.v2(i, j);
                    }
                }
            }
        }
    }

    harvestMaterial(id, originWorldPos: cc.Vec2): number {
        let result = 0;
        if (this.facilityData.materailStock.hasOwnProperty(id)) {
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            result = this.facilityData.materailStock[id].stock;
            if (tbl.Type == 2) {
                PlayerManager.s_instance.addMoney(result);
                ToastHelper.showObtainEffect(originWorldPos, 0, result);
            } else {
                KnapsackManager.s_instance.addGoods(tbl.Formula[0], result);
                ToastHelper.showGoodsReward(tbl.Formula[0], result);
                ToastHelper.showObtainEffect(originWorldPos, tbl.Formula[0], result);
            }
            this.facilityData.materailStock[id].stock = 0;
            GuidanceManager.s_instance.finishGuidance(tbl.Formula[0]);
            this.saveData();
        }
        return result;
    }

    //#region About Employee

    getDormitoryCapacity() {
        if (GameDef.Debug.unlimitDomitory) return 100;
        let count = 0;
        const ids = Object.keys(this.facilityData.levels);
        ids.forEach(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(Number(id));
            if (tbl.Type === 4) {
                count += GameDef.DormitoryCapacity;
            } else if (tbl.Type === 5) {
                count += GameDef.LargeDormitoryCapacity;
            }
        })
        return count + GameDef.BaseDormitory;
    }

    //#endregion

    //#region About Mission

    getExistFacilityCountByType(type: number) {
        let count = 0;
        const existId = Object.keys(this.facilityData.levels).filter(key => this.facilityData.levels[key] > 0).map(id => Number(id));
        existId.forEach(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            if (tbl.Type === type) {
                count++;
            }
        })
        return count;
    }

    getFacilityCountByLevelAndType(level: number, type: number) {
        let count = 0;
        const existId = Object.keys(this.facilityData.levels).map(id => Number(id));
        existId.forEach(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            if (tbl.Type === type && this.facilityData.levels[id] >= level) {
                count++;
            }
        })
        return count;
    }

    getEmployeeInFacilityCount() {
        let count = 0;
        const keys = Object.keys(this.facilityData.employeeSlot);
        keys.forEach(key => {
            if (this.facilityData.employeeSlot[key] > -1) {
                count++;
            }
        })
        return count;
    }

    //#endregion

    unlockMapFloor(index: number) {
        let floor = this.facilityData.map[index];
        if (floor[0] == 0) {
            floor[0] = 1;
            for (let i = 1; i < floor.length; ++i) {
                if (floor[i] == 0) floor[i] = i % 2 ? 4 : 5;
            }
            floor[GameDef.CaveColumn - 1] = 2;
            this.saveData();
            MissionManager.s_instance.updateMissionProgress(MissionType.UNLOCK_NEW_FLOOR, 0, 1);
            Dispatcher.dispatchEvent(EventName.refFloor, [index]);
        }
    }

    CaveConquer(x: number, y: number) {
        if (this.facilityData.map[y][x] !== 3) {
            this.facilityData.map[y][x] = x % 2 ? 4 : 5;
        }
        if (x === 1) {
            this.facilityData.map[y][0] = 1;
        } else if (x === 9) {
            this.facilityData.map[y][10] = 2;
        }
        this.saveData();
    }

    setNeedShowCaveConquerAnim(x: number, y: number) {
        this.needShowCaveConquerAnim.push([x, y]);
    }

    private needShowCaveConquerAnim: number[][] = [];

    showCaveConquerAnim() {
        this.needShowCaveConquerAnim.forEach(pos => {
            Dispatcher.dispatchEvent(EventName.ShowCaveOccupiedAnim, [pos[0], pos[1]]);
        });
        this.needShowCaveConquerAnim = [];
    }
    // 检测员工是否在建筑上班
    checkIsInfacility(employeeId: number) {
        // 检测是否在其他建筑上班，是的话撤下
        let ret = Object.keys(this.facilityData.employeeSlot).some(key => {
            let eId = this.facilityData.employeeSlot[Number(key)]
            return eId > -1 && eId === employeeId
        });
        return ret;
    }
    setEmployeeFreeInfacility(employeeId: number) {
        const autoMakeIds = PropertyManager.s_instance.get("makeVideoData").map(item => item.makeId);
        const autoMakeFacilityIds: number[] = [];
        autoMakeIds.forEach(id => {
            autoMakeFacilityIds.push(FormulaManager.s_instance.getFacilityById(id))
        })
        // 检测是否在其他建筑上班，是的话撤下
        const keys = Object.keys(this.facilityData.employeeSlot);
        for (let key of keys) {
            const fId = Number(key);
            const eId = this.facilityData.employeeSlot[fId];
            if (eId > -1) {
                if (employeeId == eId) {
                    // 检测员工是否跟离线制作关联，若关联，无法下班
                    if (autoMakeIds.length > 0) {
                        if (autoMakeFacilityIds.indexOf(fId) > 0) {
                            ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_EmployeeChange);
                            return false;
                        }
                    }
                    // 检测到在其他建筑上班，撤下
                    this.facilityData.employeeSlot[fId] = -1;
                }
            }
        }
    }
    setEmployeeSlot(facilityId: number, employeeId: number) {
        const autoMakeIds = PropertyManager.s_instance.get("makeVideoData").map(item => item.makeId);
        const autoMakeFacilityIds: number[] = [];
        autoMakeIds.forEach(id => {
            autoMakeFacilityIds.push(FormulaManager.s_instance.getFacilityById(id))
        })

        // 检测是否在其他建筑上班，是的话撤下
        const keys = Object.keys(this.facilityData.employeeSlot);
        for (let key of keys) {
            const fId = Number(key);
            const eId = this.facilityData.employeeSlot[fId];
            if (eId > -1) {
                if (fId != facilityId && employeeId == eId) {
                    // 检测员工是否跟离线制作关联，若关联，无法下班
                    if (autoMakeIds.length > 0) {
                        if (autoMakeFacilityIds.indexOf(fId) > 0) {
                            ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_EmployeeChange);
                            return false;
                        }
                    }
                    // 检测到在其他建筑上班，撤下
                    this.facilityData.employeeSlot[fId] = -1;
                }
            }
        }
        this.facilityData.employeeSlot[facilityId] = employeeId;
        Dispatcher.dispatchEvent(EventName.refFacilityEmployee);
        this.saveData();
        MissionManager.s_instance.updateMissionProgress(MissionType.SET_EMPLOYEE_IN_FACILITY, 0, 1);
        return true;
    }

    getEmployeeSlot(facilityId) {
        return this.facilityData.employeeSlot[facilityId];
    }

    getAllEmplyeeSlot() {
        return this.facilityData.employeeSlot;
    }

    randomMaterialId(): number {
        let keys = Object.keys(this.facilityData.materailStock);
        keys = keys.filter(str => GameDataManager.s_instance.getConfigPool().getFacilityTblById(Number(str)).Type == 0)
        let facilityId = Number(keys[Math.floor(Math.random() * keys.length)]);
        return GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId).Formula[0];
    }

    getFacilityExp(FacilityId: number) {
        return new FacilityExpData(FacilityId,
            this.facilityData.levels[FacilityId],
            this.facilityData.employeeSlot[FacilityId])
    }

    getNextFacility(FacilityId: number) {
        const BuidlingSet = new Set<number>();
        this.facilityData.map.forEach(row => {
            row.forEach(id => {
                if (id > 10) {
                    BuidlingSet.add(id);
                }
            })
        })
        const allBuilding = Array.from(BuidlingSet);
        const index = allBuilding.indexOf(FacilityId);
        if (index >= allBuilding.length - 1) {
            return allBuilding[0];
        }
        return allBuilding[index + 1];
    }

    getPrevFacility(FacilityId: number) {
        const BuidlingSet = new Set<number>();
        this.facilityData.map.forEach(row => {
            row.forEach(id => {
                if (id > 10) {
                    BuidlingSet.add(id);
                }
            })
        })
        const allBuilding = Array.from(BuidlingSet);
        const index = allBuilding.indexOf(FacilityId);
        if (index <= 0) {
            return allBuilding[allBuilding.length - 1];
        }
        return allBuilding[index - 1];
    }

    getArrangeableFacility() {
        const BuidlingSet = new Set<number>();
        this.facilityData.map.forEach(row => {
            row.forEach(id => {
                if (id > 10) {
                    BuidlingSet.add(id);
                }
            })
        })
        const allBuilding = Array.from(BuidlingSet);
        const arrangebleBuilding = allBuilding.filter(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            return tbl.Type === 0 || tbl.Type === 1;
        })
        console.log(arrangebleBuilding);
        for (let i = 0; i < arrangebleBuilding.length; i++) {
            if (this.getEmployeeSlot(arrangebleBuilding[i]) > -1) {

            } else {
                return arrangebleBuilding[i];
            }
        }
        return -1;
    }

}

class FacilityData {
    constructor(
        public facilityStock: Array<number>,
        public map: Array<Array<number>>,
        public levels: { [id: number]: number } = {},
        public materailStock: { [id: number]: MaterialData } = {},
        public employeeSlot: { [id: number]: number } = {},
        public Adornment: { [fid: number]: FacilityAdornment } = {},
    ) { }
}
class FacilityAdornment {
    public unlockCfg: [number, number, number, number, number] = [1, -1, -1, -1, -1];//装饰区域需要解锁,分别代表上左右下左中右,-1表示未解锁，1表示解锁
    public adornments: { [adormentId: number]: [number, number] } = {};//装饰信息,装饰id和位置
    constructor(
        public facilityId: number = 0,
    ) {
    }
    dataFix() {
        if (!this.unlockCfg) {
            this.unlockCfg = [1, -1, -1, -1, -1]
        }
        this.unlockCfg[0] = 1;
        this.unlockCfg[1] = this.unlockCfg[1] || -1;
        this.unlockCfg[2] = this.unlockCfg[2] || -1;
        this.unlockCfg[3] = this.unlockCfg[3] || -1;
        this.unlockCfg[4] = this.unlockCfg[4] || -1;
        if (!this.adornments) {
            this.adornments = {}
        }
        Object.keys(this.adornments).map(key => Number(key)).forEach((uid) => {
            let bouquet = ManorManager.s_instance.getBouquetByUniqueId(uid)
            if (!bouquet) {
                console.warn(uid, '装饰不存在，已从建筑里移除')
                delete this.adornments[uid]
            }
        })
    }
    getUnlock() {
        return [...this.unlockCfg]
    }
    isUnlock(ut: FacilityAdornmentUnlockType) {
        return this.unlockCfg[ut] === 1
    }
    unlock(ut: FacilityAdornmentUnlockType) {
        if (this.unlockCfg[ut] === 1) {
            console.warn(this.facilityId, "已经解锁过了", ut)
        }
        this.unlockCfg[ut] = 1
        Dispatcher.dispatchEvent(EventName.refacilityAdormentsAreaUnlock)
    }
    getTopUnlockCount() {
        let count = 0;
        for (let i = 0; i <= FacilityAdornmentUnlockType.topright; i++) {
            if (this.isUnlock(i)) {
                count++;
            }
        }
        return count;
    }
    getBottomUnlockCount() {
        let count = 0;
        for (let i = FacilityAdornmentUnlockType.bottomLeft; i <= FacilityAdornmentUnlockType.bottomright; i++) {
            if (this.isUnlock(i)) {
                count++;
            }
        }
        return count;
    }
    addAdorment(uid: number, blockPos: [number, number]) {
        let bouquet = ManorManager.s_instance.getBouquetByUniqueId(uid)
        if (this.adornments[uid]) {
            console.error('这个建筑本来就有此装饰')
            return false
        }
        if (!bouquet || !bouquet.isFree()) {
            console.error('装饰不存在或装饰已在其他建筑')
            return false
        }
        this.adornments[uid] = [blockPos[0], blockPos[1]]
        bouquet.setRelation(this.facilityId)
        return true
    }
    /**
     * 释放本建筑所有装饰
     */
    removeAllAdorments() {
        Object.keys(this.adornments).map(uid => Number(uid)).forEach((uid) => {
            let bouquet = ManorManager.s_instance.getBouquetByUniqueId(uid)
            if (!bouquet || bouquet.getRelation() !== this.facilityId) {
                console.error('装饰不存在或装饰不在此建筑', this.facilityId, '装饰id:', uid)
            } else {
                delete this.adornments[uid]
                bouquet.releaseRelation()
            }
        })
    }
    removeAdorment(uid: number): boolean {
        let bouquet = ManorManager.s_instance.getBouquetByUniqueId(uid)
        if (!this.adornments[uid]) {
            console.error('这个建筑没有此装饰')
            return false
        }
        if (!bouquet || bouquet.getRelation() !== this.facilityId) {
            console.error('装饰不存在或装饰不在此建筑')
            return false
        }
        delete this.adornments[uid]
        bouquet.releaseRelation()
        return true
    }
    changeAdorment(uid: number, blockPos: [number, number]): boolean {
        let bouquet = ManorManager.s_instance.getBouquetByUniqueId(uid)
        if (!this.adornments[uid]) {
            console.error('这个建筑没有此装饰')
            return false
        }
        if (!bouquet || bouquet.getRelation() !== this.facilityId) {
            console.error('装饰不存在或装饰已在其他建筑')
            return false
        }
        this.adornments[uid] = [blockPos[0], blockPos[1]]
        return true
    }
}
export enum FacilityAdornmentUnlockType {
    topLeft = 0,
    topright = 1,
    bottomLeft = 2,
    bottomcenter = 3,
    bottomright = 4,
}
class MaterialData {
    constructor(
        public stock: number = 0,
        public stamp: number = GameDataManager.s_instance.getDateNow(),
    ) { }
}

export class FacilityExpData {
    constructor(
        public id: number,
        public level: number,
        public employeeSlot: number,
    ) { }

    private getBaseProduceInfoByLv(lv: number) {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        let output: number;
        let maxStock: number;
        if (tbl.Type != 2) {
            output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            maxStock = CalculateTool.eval(tbl.Attribute[1].replace("lv", lv.toString()));
        } else {
            output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            maxStock = output * GameDef.CoinFacilityCapacityLimit;
        }
        return new ProduceInfo(output, maxStock);
    }

    private getFinalProduceInfoByLv(lv: number) {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        const capacityBuff = BuffHelper.getFacilityCapacityBuff(this.id);
        const info = this.getBaseProduceInfoByLv(lv);
        if (tbl.Type != 2) {
            console.log(`建筑${tbl.FacilityId}，等级:${lv}，基础产量:${info.produce}，基础最大库存:${info.maxStock}`)
            console.log(`建筑${tbl.FacilityId}，库存buff:${capacityBuff}`)
            const produceBuff = BuffHelper.getProduceFacilityBuff(this.id);
            console.log(`建筑${tbl.FacilityId}，最终产量buff:${produceBuff}，最终库存buff:${capacityBuff}`)
            info.produce = info.produce * produceBuff;
            info.maxStock = info.maxStock * capacityBuff;
        } else {
            const _produceBuff = BuffHelper.getEntertainmentBuff(this.id)
            info.produce = info.produce * _produceBuff;
            info.maxStock = info.maxStock * _produceBuff;
            // console.log("produce:", info.produce, info.maxStock);
        }
        return info;
    }

    getProduceInfo() {
        return this.getFinalProduceInfoByLv(this.level);
    }

    getNextLvProduceInfo() {
        if (this.isMaxLv()) {
            return this.getFinalProduceInfoByLv(this.level);
        } else {
            return this.getFinalProduceInfoByLv(this.level + 1);
        }
    }

    isMaxLv() {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        const maxLv = tbl.UpgradeCoin.length;
        return this.level >= maxLv;
    }

    getEmployeeLvLimit() {
        if (this.level < 1) return 0;
        if (GTable.getFacilityTblById(this.id).Type === 2) return 0;
        const LvLimit = GConfig.facility.employeeWorkLevelRequire;
        return LvLimit[this.level - 1];
    }

    getEntertainmentPowerRecover() {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        return tbl.PowerRecover[this.level - 1 >= 0 ? this.level - 1 : 0];
    }

    getNextEntertainmentPowerRecover() {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        return tbl.PowerRecover[this.level < tbl.PowerRecover.length ? this.level : tbl.PowerRecover.length - 1];
    }

    getMaterialConvertPowerRecover() {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        return tbl.PowerRecover[this.level - 1 >= 0 ? this.level - 1 : 0];
    }
    getNextMaterialConvertPowerRecover() {
        const FacilityAttrTbls = FacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        return tbl.PowerRecover[this.level < tbl.PowerRecover.length ? this.level : tbl.PowerRecover.length - 1];
    }
    getUpgradeCost() {

    }

}

export class FacilityCalculateHelper {
    private static _instance: FacilityCalculateHelper;

    public static get s_instance(): FacilityCalculateHelper {
        if (!FacilityCalculateHelper._instance) {
            FacilityCalculateHelper._instance = new FacilityCalculateHelper();
        }
        return FacilityCalculateHelper._instance;
    }

    private facilityAttrTbls: { [id: number]: FacilityAttrTbl };

    constructor() {
        this.facilityAttrTbls = {};
        let tbls = GameDataManager.s_instance.getConfigPool().getAllFacilityAttrTbl();
        Object.keys(tbls).forEach(key => {
            this.facilityAttrTbls[tbls[key].FacilityId] = tbls[key];
        })
    }

    getFacilityAttrTbls() {
        return this.facilityAttrTbls;
    }
}

class ProduceInfo {
    constructor(
        public produce: number,
        public maxStock: number
    ) { }
}

export enum FacilityType {
    Base = 0,
    Process = 1,
    Entertain = 2,
    Special = 3
}