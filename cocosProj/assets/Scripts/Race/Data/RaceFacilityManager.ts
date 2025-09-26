import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import ToastHelper from "../../Helper/ToastHelper";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import { RaceFacilityAttrTbl } from "../../tblDataManager/RaceFacilityAttrTbl";
import CalculateTool from "../../Utils/CalculateTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import BaseRaceManager from "./BaseRaceManager";
import RaceBuffHelper from "./RaceBuffHelper";
import RaceData from "./RaceData";

export default class RaceFacilityManager extends BaseRaceManager {

    getData() {
        return this.facilityData;
    }

    constructor(data) {
        super();
        this.facilityData = data;
        this.init();
    }

    private facilityData: RaceFacilityData;
    private facilityAttrTbls: { [id: number]: RaceFacilityAttrTbl };
    private buildEnable: boolean = false;
    private buildPos: cc.Vec2;

    init() {
        let initFormulaIds = [];
        this.facilityAttrTbls = {};
        let tbls = GameDataManager.s_instance.getConfigPool().getAllRaceFacilityAttrTbl();
        Object.keys(tbls).forEach(key => {
            this.facilityAttrTbls[tbls[key].FacilityId] = tbls[key];
        })
        if (!this.facilityData) {
            let initStock = RaceData.s_instance.getConfig().getInitFacilityStock();
            const toBuildProduce = initStock.filter(id => {
                const facilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
                return facilityTbl.Type === 0;
            })
            const toBuildMake = initStock.filter(id => {
                const facilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
                return facilityTbl.Type === 1;
            })
            initStock = initStock.filter(id => {
                const facilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
                return facilityTbl.Type !== 0 && facilityTbl.Type !== 1;
            })
            const DefaultMap: Array<Array<number>> = [
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [1, 5, 4, 5, 4, 5, 4, 5, 4, 3, 2],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            ];
            let curRow = 0;
            let curCol = 1;
            toBuildProduce.forEach(id => {
                if (curCol > 8) {
                    curRow++;
                    curCol = 1;
                }
                DefaultMap[curRow][curCol] = id;
                DefaultMap[curRow][curCol + 1] = id;
                curCol += 2;
            })
            toBuildMake.forEach(id => {
                if (curCol > 8) {
                    curRow++;
                    curCol = 1;
                }
                DefaultMap[curRow][curCol] = id;
                DefaultMap[curRow][curCol + 1] = id;
                curCol += 2;
            })
            DefaultMap.forEach(row => {
                row.forEach(id => {
                    if (id > 1000) {
                        initFormulaIds.push(id);
                    }
                })
            })
            this.facilityData = new RaceFacilityData(initStock, DefaultMap);
            let workplace = this.getAllBuildingFacilityId();
            for (let i = 0; i < workplace.length; ++i) {
                let id = workplace[i]
                const fTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
                if (fTbl.Type === 1) {
                    this.facilityData.levels[id] = 3;
                } else {
                    this.facilityData.levels[id] = 6;
                }
                if (this.facilityAttrTbls[id].Type == 0) {
                    this.facilityData.materailStock[id] = new MaterialData(this.facilityAttrTbls[id].UpgradeReward[0]);
                }
            }
        }


        setTimeout(() => {
            Object.keys(this.facilityData.materailStock).forEach((key) => {
                this.refreshMaterialStock(Number(key));
            });

            initFormulaIds.forEach(id => {
                RaceData.s_instance.getManager("Formula").initFormulaByFacilityId(id);
            })

        }, 1)
    }

    saveData() {

    }

    getFacilityAttrTblById(id: number) {
        return this.facilityAttrTbls[id];
    }

    getFacilityStock(): Array<number> {
        return this.facilityData.facilityStock;
    }

    addFacilityToStock(id: number) {
        this.facilityData.facilityStock.push(id);
        Dispatcher.dispatchEvent(RaceEventName.refFacilityStock);
        this.saveData();
    }

    // getUpgradeMissionId(id: number): number {
    //     let tbl = this.getFacilityAttrTblById(id);
    //     let lv = this.getFacilityLevel(id);
    //     return tbl.Condition[lv];
    // }

    buildFacility(id: number) {
        let idx = this.facilityData.facilityStock.findIndex(stock => stock == id);
        if (idx > -1) {
            let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            let x = this.buildPos.x, y = this.buildPos.y;
            if (!this.setNewFacilityData(id)) {
                return;
            }
            Dispatcher.dispatchEvent(RaceEventName.buildFacility, [id, x, y, tbl.Area]);
            this.facilityData.facilityStock.splice(idx, 1);
            RaceData.s_instance.getManager("Formula").initFormulaByFacilityId(id);
            Dispatcher.dispatchEvent(RaceEventName.refFacilityStock);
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
            RaceData.s_instance.getManager("Formula").pushFormula(tbl.Formula[0]);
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
        this.saveData();
        RaceData.s_instance.saveData();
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

        Dispatcher.dispatchEvent(RaceEventName.moveFacility, [id, x, y, tbl.Area, false]);
        this.saveData();
        RaceData.s_instance.saveData();
    }

    private clearFacility(id: number) {
        let map = this.facilityData.map;
        let clearFlag = 4;
        for (let i = 0; i < map.length; ++i) {
            for (let j = 0; j < map[i].length; ++j) {
                if (map[i][j] == id) {
                    map[i][j] = clearFlag;
                    clearFlag == 4 ? 5 : 4;
                    Dispatcher.dispatchEvent(RaceEventName.buildCave, [map[i][j], j, i]);
                }
            }
        }
    }

    getMap(): Array<Array<number>> {
        return this.facilityData.map;
    }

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
        this.facilityData.levels[id]++;
        Dispatcher.dispatchEvent(RaceEventName.updateFacilitySucc, [id])
        this.saveData();
    }

    refreshMaterialStock(id: number) {
        let now = GameDataManager.s_instance.getDateNow();
        let data = this.facilityData.materailStock[id] as MaterialData;
        const interval = GameDef.OneMinute;
        const Crit = RaceBuffHelper.getFacilityCritBuff(id);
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
        let tbl = this.getFacilityAttrTblById(id);

        if (tbl.Type == 2) {
            let output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            let maxStock = output * 120;
            return maxStock;
        }
        return 0;
    }

    getMaterialMaxStock(id: number): number {
        let lv = this.getFacilityLevel(id);
        let tbl = this.getFacilityAttrTblById(id);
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
                // RacePlayerManager.s_instance.addMoney(result);
                RaceData.s_instance.getManager("Player").add("money", result);
                ToastHelper.showObtainEffect(originWorldPos, 0, result, RaceWindowHelper.s_instance.getKnapsackNode().convertToWorldSpaceAR(cc.v2()));
            } else {
                RaceData.s_instance.getManager("Knapsack").addGoods(tbl.Formula[0], result);
                ToastHelper.showGoodsReward(tbl.Formula[0], result);
                ToastHelper.showObtainEffect(originWorldPos, tbl.Formula[0], result, RaceWindowHelper.s_instance.getKnapsackNode().convertToWorldSpaceAR(cc.v2()));
            }
            this.facilityData.materailStock[id] = new MaterialData();
            this.saveData();
        }
        return result;
    }

    //#region About Employee

    getDormitoryCapacity() {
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
        const existId = Object.keys(this.facilityData.levels).map(id => Number(id));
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

    setNeedShowCaveConquerAnim(x: number, y: number) {
        this.needShowCaveConquerAnim.push([x, y]);
    }

    private needShowCaveConquerAnim: number[][] = [];

    setEmployeeSlot(facilityId, employeeId) {
        this.facilityData.employeeSlot[facilityId] = employeeId;
        Dispatcher.dispatchEvent(RaceEventName.refFacilityEmployee);
        this.saveData();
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
        return new RaceFacilityExpData(FacilityId,
            this.facilityData.levels[FacilityId],
            this.facilityData.materailStock[FacilityId],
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

class RaceFacilityData {
    constructor(
        public facilityStock: Array<number>,
        public map: Array<Array<number>>,
        public levels: { [id: number]: number } = {},
        public materailStock: { [id: number]: MaterialData } = {},
        public employeeSlot: { [id: number]: number } = {}
    ) { }
}

class MaterialData {
    constructor(
        public stock: number = 0,
        public stamp: number = GameDataManager.s_instance.getDateNow(),
    ) { }
}

class RaceFacilityExpData {
    constructor(
        public id: number,
        public level: number,
        public materialStock: MaterialData,
        public employeeSlot: number,
    ) { }

    private getBaseProduceInfoByLv(lv: number) {
        const FacilityAttrTbls = RaceFacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        let output: number;
        let maxStock: number;
        if (tbl.Type != 2) {
            output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            maxStock = CalculateTool.eval(tbl.Attribute[1].replace("lv", lv.toString()));
        } else {
            output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            maxStock = output * 120;
        }
        return new ProduceInfo(output, maxStock);
    }

    private getFinalProduceInfoByLv(lv: number) {
        const FacilityAttrTbls = RaceFacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        const capacityBuff = RaceBuffHelper.getFacilityCapacityBuff(this.id);
        const info = this.getBaseProduceInfoByLv(lv);
        if (tbl.Type != 2) {
            const produceBuff = RaceBuffHelper.getProduceFacilityBuff(this.id);
            info.produce = info.produce * produceBuff;
            info.maxStock = info.maxStock * capacityBuff;
        } else {
            const _produceBuff = 1
            info.produce = info.produce * _produceBuff;
            info.maxStock = info.maxStock * capacityBuff * _produceBuff;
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
        const FacilityAttrTbls = RaceFacilityCalculateHelper.s_instance.getFacilityAttrTbls();
        const tbl = FacilityAttrTbls[this.id];
        const maxLv = tbl.UpgradeCoin.length;
        return this.level >= maxLv;
    }

    getEmployeeLvLimit() {
        if (this.level < 1) return 0;
        if (GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.id).Type === 2) return 0;
        const LvLimit = GConfig.facility.employeeWorkLevelRequire;
        return LvLimit[this.level - 1];
    }

    // getEntertainmentPowerRecover(){
    //     const FacilityAttrTbls = RaceFacilityCalculateHelper.s_instance.getFacilityAttrTbls();
    //     const tbl = FacilityAttrTbls[this.id];
    //     return tbl.PowerRecover[this.level-1>=0?this.level-1:0];
    // }

    // getNextEntertainmentPowerRecover(){
    //     const FacilityAttrTbls = RaceFacilityCalculateHelper.s_instance.getFacilityAttrTbls();
    //     const tbl = FacilityAttrTbls[this.id];
    //     return tbl.PowerRecover[this.level<tbl.PowerRecover.length?this.level:tbl.PowerRecover.length-1];
    // }

    getUpgradeCost() {

    }

}

export class RaceFacilityCalculateHelper {
    private static _instance: RaceFacilityCalculateHelper;

    public static get s_instance(): RaceFacilityCalculateHelper {
        if (!RaceFacilityCalculateHelper._instance) {
            RaceFacilityCalculateHelper._instance = new RaceFacilityCalculateHelper();
        }
        return RaceFacilityCalculateHelper._instance;
    }

    private facilityAttrTbls: { [id: number]: RaceFacilityAttrTbl };

    constructor() {
        this.facilityAttrTbls = {};
        let tbls = GameDataManager.s_instance.getConfigPool().getAllRaceFacilityAttrTbl();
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