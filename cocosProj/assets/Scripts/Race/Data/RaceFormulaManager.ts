import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import MissionManager from "../../DataManager/MissionManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import { MaterialTbl } from "../../tblDataManager/MaterialTbl";
import { RaceFormulaAttrTbl } from "../../tblDataManager/RaceFormulaAttrTbl";
import ArrayTool from "../../Utils/ArrayTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import RaceEventName from "../Event/RaceEventName";
import BaseRaceManager from "./BaseRaceManager";
import RaceData from "./RaceData";

export default class RaceFormulaManager extends BaseRaceManager{

    private formulaData: FormulaData;
    private formulaTbls: { [id: number]: Array<RaceFormulaAttrTbl> };

    constructor(data) {
        super();
        this.formulaData = data || new FormulaData();
        this.initData();
    }

    getData(){
        return this.formulaData;
    }

    initData() {
        let tbls = GameDataManager.s_instance.getConfigPool().getAllRaceFormulaAttrTbl();
        this.formulaTbls = {};
        Object.keys(tbls).forEach((key) => {
            let tbl: RaceFormulaAttrTbl = tbls[key];
            if (this.formulaTbls.hasOwnProperty(tbl.FormulaID)) {
                this.formulaTbls[tbl.FormulaID].push(tbl);
            } else {
                this.formulaTbls[tbl.FormulaID] = [tbl];
            }
        })

        if (this.formulaData == null) {
            this.formulaData = new FormulaData();
        }
    }

    saveData() {

    }

    getFormulaTblById(id: number): RaceFormulaAttrTbl {
        let info = this.getFormulaExp(id);
        return (this.formulaTbls[id] || {})[info.level];
    }

    getPrice(id: number, orderType: RaceOrderType): number {
        let tbl = this.getFormulaTblById(id);
        let price = tbl.Price;
        if (!isNaN(Number(GameDef.OrderCoefficient.Coin[orderType]))) {
            price *= GameDef.OrderCoefficient.Coin[orderType]
        }
        return Math.round(price);
    }

    upgradeFormulaExp(id: number) {
        if (!this.formulaData.exps.hasOwnProperty(id)) {
            this.formulaData.exps[id] = new FormulaExp();
        }

        let tbl = this.getFormulaTblById(id);
        if (tbl.Condition[0] == -1 || this.formulaData.exps[id].level >= MissionManager.s_instance.getFormulaLevelLimit() - 1) return;

        this.formulaData.exps[id].exp++;
        if (this.formulaData.exps[id].exp >= tbl.Condition[0]) {
            this.formulaData.exps[id].exp -= tbl.Condition[0];
            this.formulaData.exps[id].level++;
            Dispatcher.dispatchEvent(RaceEventName.formulaUpgrade, [id]);
        }
        this.saveData();
    }

    randomFormula(type: RaceOrderType): number {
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
        return RaceData.s_instance.getManager("Facility").getWorkingProcessFacility().length == 0;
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
            const facilityLevelEnough = RaceData.s_instance.getManager("Facility").getFacilityLevel(tbl.FacilityLevel[0]) >= tbl.FacilityLevel[1];
            // todo 加上限制
            // const scienceUnlock = MissionManager.s_instance.isMissionComplete(MissionManager.s_instance.getFormulaUnlockMission(id));
            // const conditionSatis = tbl.Condition.length < 2 || (this.getFormulaExp(tbl.Condition[0]).level + 1) >= tbl.Condition[1];
            if (facilityLevelEnough) {
                this.pushFormula(id);
                return true;
            }
        }
        return false;
    }

    pushFormula(id: number) {
        if (this.formulaData.unlockFormulas.indexOf(id) == -1) {
            this.formulaData.unlockFormulas.push(id);
            Dispatcher.dispatchEvent(RaceEventName.showMakeTips);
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

export enum RaceOrderType {
    Hamster = 1,
    // TakeAway = 2,
    // BossOrder = 3,
    // Explore = 4
}