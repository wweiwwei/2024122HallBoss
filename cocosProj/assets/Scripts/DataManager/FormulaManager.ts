import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BuffHelper from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import WindowHelper from "../Helper/WindowHelper";
import { FacilityTbl } from "../tblDataManager/FacilityTbl";
import { FormulaAttrTbl } from "../tblDataManager/FormulaAttrTbl";
import { MaterialTbl } from "../tblDataManager/MaterialTbl";
import ArrayTool from "../Utils/ArrayTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import MissionManager, { MissionType } from "./MissionManager";

export default class FormulaManager extends BaseMgr {
    protected id: string = "Formula";
    private static _instance: FormulaManager;
    protected localDataKey = GameDef.FormulaData;

    public static get s_instance(): FormulaManager {
        if (!FormulaManager._instance) {
            FormulaManager._instance = new FormulaManager();
        }
        return FormulaManager._instance;
    }

    private formulaData: FormulaData;
    private formulaTbls: { [id: number]: Array<FormulaAttrTbl> };

    constructor() {
        super();
        this.formulaData = DataHelper.s_instance.getData(this.localDataKey, this.id);
    }
    static release() {
        this._instance = null;
    }
    initData() {
        let tbls = GameDataManager.s_instance.getConfigPool().getAllFormulaAttrTbl();
        this.formulaTbls = {};
        Object.keys(tbls).forEach((key) => {
            let tbl: FormulaAttrTbl = tbls[key];
            if (this.formulaTbls.hasOwnProperty(tbl.FormulaID)) {
                this.formulaTbls[tbl.FormulaID].push(tbl);
            } else {
                this.formulaTbls[tbl.FormulaID] = [tbl];
            }
        })

        if (this.formulaData == null) {
            this.formulaData = new FormulaData();
            if (GameDef.Debug.btVersion) {
                Object.keys(this.formulaTbls).forEach((key) => {
                    this.formulaData.exps[key] = new FormulaExp(0, this.formulaTbls[key].length - 2);
                })

            }
        }
    }

    getData() {
        return this.formulaData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.formulaData);
    }

    getFormulaTblById(id: number): FormulaAttrTbl {
        let info = this.getFormulaExp(id);
        return (this.formulaTbls[id] || {})[info.level];
    }

    getPrice(id: number, orderType: OrderType): number {
        let tbl = this.getFormulaTblById(id);
        let price = tbl.Price;
        console.log("price =", price)
        console.log("BuffHelper.getOrderPriceBuff(id) =", BuffHelper.getOrderPriceBuff(id))
        price *= BuffHelper.getOrderPriceBuff(id);
        if (!isNaN(Number(GameDef.OrderCoefficient.Coin[orderType]))) {
            if (orderType === OrderType.BossOrder) {
                const buff = BuffHelper.getBossOrderBuff();
                price *= GameDef.OrderCoefficient.Coin[orderType] + buff
            } else {
                price *= GameDef.OrderCoefficient.Coin[orderType]
            }
        }
        return Math.round(price);
    }

    upgradeFormulaExp(id: number) {
        if (!this.formulaData.exps.hasOwnProperty(id)) {
            this.formulaData.exps[id] = new FormulaExp();
        }

        MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_FOOD_NO_ACC, id, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_ANY_FOOD, id, 1);

        let tbl = this.getFormulaTblById(id);
        if (tbl.Condition[0] == -1 || this.formulaData.exps[id].level >= MissionManager.s_instance.getFormulaLevelLimit() - 1) return;

        this.formulaData.exps[id].exp++;
        MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_FOOD, id, 1);

        if (this.formulaData.exps[id].exp >= tbl.Condition[0]) {
            this.formulaData.exps[id].exp -= tbl.Condition[0];
            this.formulaData.exps[id].level++;
            let beforeLv = FormulaManager.s_instance.getFormulaExp(id).level;
            let afterLv = beforeLv + 1;
            WindowHelper.s_instance.openWnd("FoodLevelUp", null, [id, beforeLv, afterLv]);
            MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_FOOD, id, 1);
            MissionManager.s_instance.updateMissionProgress(MissionType.UNLOCK_FOOD, id, 1);
            Dispatcher.dispatchEvent(EventName.formulaUpgrade, [id]);
        }
        this.saveData();
    }

    /**
     * 离线做菜经验增加
     * @param id 菜品
     * @param exp 所需要的加或者减的经验值
     */
    autoAddUpgradeFormulaExp(id: number, exp: number) {
        if (!this.formulaData.exps.hasOwnProperty(id)) {
            this.formulaData.exps[id] = new FormulaExp();
        }

        let beforeLv = 0;
        let afterLv = 0;
        let isUpdate = false;




        // 加经验
        // 每加一次判断是否可以升级 
        // 升级
        for (let i = 0; i < exp; i++) {
            if (this.formulaData.exps[id].level >= MissionManager.s_instance.getFormulaLevelLimit() - 1) {
                if (isUpdate) {
                    WindowHelper.s_instance.openWnd("FoodLevelUp", null, [id, beforeLv, afterLv]);
                    MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_FOOD, id, 1);
                    Dispatcher.dispatchEvent(EventName.refreshExp);
                    this.saveData();
                }
                return;
            }

            MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_FOOD_NO_ACC, id, 1);
            MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_ANY_FOOD, id, 1);

            this.formulaData.exps[id].exp++;
            let tbl = this.getFormulaTblById(id);
            MissionManager.s_instance.updateMissionProgress(MissionType.MAKE_FOOD, id, 1);
            if (this.formulaData.exps[id].exp >= tbl.Condition[0]) {
                this.formulaData.exps[id].exp -= tbl.Condition[0];
                this.formulaData.exps[id].level++;
                MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_FOOD, id, 1);
                MissionManager.s_instance.updateMissionProgress(MissionType.UNLOCK_FOOD, id, 1);
                Dispatcher.dispatchEvent(EventName.formulaUpgrade, [id]);
                isUpdate = true;
                if (beforeLv == 0) {
                    beforeLv = FormulaManager.s_instance.getFormulaExp(id).level;
                    afterLv = FormulaManager.s_instance.getFormulaExp(id).level;
                };
                afterLv++;
            }
        }

        Dispatcher.dispatchEvent(EventName.refreshExp);
        this.saveData();
    }


    randomFormula(type: OrderType): number {
        let weight = GameDef.FormulaWeights[type];
        const FacilityTbls: FacilityTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFacilityTbl());
        const FormulaIds = FacilityTbls.filter(tbl => tbl.Type === 1).map(tbl => tbl.Formula);
        const Weights = FormulaIds.map(formulaList => {
            const unlock = formulaList.map(FormulaId => this.formulaData.unlockFormulas.indexOf(FormulaId) > -1);
            let index = -1;
            unlock.forEach(lock => {
                index += Number(lock);
            })
            return formulaList.map((formula, i) => {
                if (index === -1) {
                    return 0;
                }
                return weight[index - i] ? weight[index - i] : 0;
            })
        })
        console.log("Weights:", Weights);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(ArrayTool.ConcatArrays(Weights));
        console.log("rdIndex:", rdIndex);
        const result = ArrayTool.ConcatArrays(FormulaIds)[rdIndex];
        console.log("result:", result);
        return result ? result : 31001;
    }

    isFormulaEmpty(): boolean {
        return FacilityManager.s_instance.getWorkingProcessFacility().length == 0;
    }

    initFormulaByFacilityId(facilityId: number) {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId);
        if (tbl && tbl.Type == 1) {
            for (let i = 0; i < tbl.Formula.length; ++i) {
                if (this.checkUnlockCondition(tbl.Formula[i]) == false) {
                    break;
                }
            }
        }
    }

    /**
     * 
     * @param id 配方id
     * 检查配方解锁情况
     */
    checkUnlockCondition(id: number): boolean {
        let tbl: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        if (tbl) {
            const facilityLevelEnough = FacilityManager.s_instance.getFacilityLevel(tbl.FacilityLevel[0]) >= tbl.FacilityLevel[1];
            const scienceUnlock = MissionManager.s_instance.isMissionComplete(MissionManager.s_instance.getFormulaUnlockMission(id));
            const conditionSatis = tbl.Condition.length < 2 || (this.getFormulaExp(tbl.Condition[0]).level + 1) >= tbl.Condition[1];
            if (facilityLevelEnough && scienceUnlock && conditionSatis) {
                this.pushFormula(id);
                return true;
            }
        }
        return false;
    }

    checkUnlockDelete() {
        this.formulaData.unlockFormulas = this.formulaData.unlockFormulas.filter(id => {
            let tbl: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
            if (tbl) {
                const facilityLevelEnough = FacilityManager.s_instance.getFacilityLevel(tbl.FacilityLevel[0]) >= tbl.FacilityLevel[1];
                const scienceUnlock = MissionManager.s_instance.isMissionComplete(MissionManager.s_instance.getFormulaUnlockMission(id));
                const conditionSatis = tbl.Condition.length < 2 || (this.getFormulaExp(tbl.Condition[0]).level + 1) >= tbl.Condition[1];
                if (facilityLevelEnough && scienceUnlock && conditionSatis) {
                    return true;
                }
            }
            console.log(id + "delete");
            return false;
        })

    }

    pushFormula(id: number) {
        if (this.formulaData.unlockFormulas.indexOf(id) == -1) {
            this.formulaData.unlockFormulas.push(id);
            MissionManager.s_instance.updateMissionProgress(MissionType.UNLOCK_FOOD, id, 1);
            this.saveData();
        }
    }

    getAllUnlockFomula() {
        const AllFomulaIds = FormulaHelper.getAllFormulaId();
        const availableIds: number[] = [];
        AllFomulaIds.forEach(id => {
            if (this.checkUnlockCondition(id)) {
                availableIds.push(id);
            }
        })
        return availableIds;
    }

    getFormulaExp(id: number): FormulaExp {
        if (!this.formulaData.exps.hasOwnProperty(id)) {
            return FormulaExp.ZERO;
        }
        return this.formulaData.exps[id];
    }

    getFormulaMaxLv(id: number) {
        return this.formulaTbls[id].length;
    }

    getMostExpensivePrice(): number {
        let keys = Object.keys(this.formulaData.exps);
        if (keys.length > 0) {
            keys.sort((a, b) => this.getFormulaTblById(Number(b)).Price - this.getFormulaTblById(Number(a)).Price);
            return this.getFormulaTblById(Number(keys[0])).Price;
        } else {
            keys = Object.keys(this.formulaTbls);
            return this.formulaTbls[keys[0]][0].Price;;
        }
    }

    getFacilityById(formulaId: number): number {
        let tbls = GameDataManager.s_instance.getConfigPool().getAllFacilityTbl();
        let keys = Object.keys(tbls);
        for (let i = 0; i < keys.length; ++i) {
            if ((tbls[keys[i]] as FacilityTbl).Formula.indexOf(formulaId) > -1) return Number(keys[i]);
        }
        return 0;
    }

    //#region about mission

    getAccMakeCount(id: number) {
        const data = this.getFormulaExp(id);
        const attr = this.formulaTbls[id];
        let count = 0;
        for (let i = 0; i < data.level; i++) {
            count += attr[i].Condition[0];
        }
        count += data.exp;
        return count;
    }

    //#endregion
}

class FormulaData {
    constructor(
        public exps: { [id: number]: FormulaExp } = {},
        public unlockFormulas: Array<number> = []
    ) { }
}

export class FormulaExp {
    static ZERO = new FormulaExp();
    constructor(
        public exp: number = 0,
        public level: number = 0
    ) { }
}

export class FormulaHelper {
    public static getAllFormulaId() {
        const arr: MaterialTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl());
        const res: number[] = [];
        arr.forEach(tbl => {
            if (tbl.Type === 1) {
                res.push(tbl.id);
            }
        })
        return res;
    }
}

export enum OrderType {
    Hamster = 1,
    TakeAway = 2,
    BossOrder = 3,
    Explore = 4,
    YearBeast = 5,
}