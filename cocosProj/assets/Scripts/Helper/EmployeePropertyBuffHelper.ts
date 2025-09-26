import GameDef from "../Config/GameDef";
import EmployeeManager, { EmployeeExp } from "../DataManager/EmployeeManager";
import { EmployeeEntity } from "../Entity/EmployeeEntity";
import RaceData from "../Race/Data/RaceData";
import { RaceEmployeeExp } from "../Race/Data/RaceEmployeeManager";
import { EmployeePropertyEffectTbl } from "../tblDataManager/EmployeePropertyEffectTbl";
import ArrayTool from "../Utils/ArrayTool";
import { BuffType } from "./BuffHelper";

const BuffPropertyMap: { [type: number]: string } = {
    27: "strength",
    13: "strength",
    28: "wit",
    19: "wit",
    16: "wit",
    17: "wit",
    2: "speed",
    3: "speed",
    30: "speed",
}

const BuffFieldMap: { [type: number]: string } = {
    27: "facilityCapacity",
    13: "exploreProduce",
    28: "facilityCrit",
    19: "makeCrit",
    16: "exploreProbability",
    17: "exploreProbability",
    2: "facilityTimeReduce",
    3: "makeTimeReduce",
    30: "exploreTimeReduce",
}

export default class EmployeePropertyBuffHelper {
    private static _instance: EmployeePropertyBuffHelper;

    public static get s_instance(): EmployeePropertyBuffHelper {
        if (!EmployeePropertyBuffHelper._instance) {
            EmployeePropertyBuffHelper._instance = new EmployeePropertyBuffHelper();
        }
        return EmployeePropertyBuffHelper._instance;
    }

    private buffFuncMap: {
        [type: number]: (attr: number) => number
    } = {};

    constructor() {
        const pTbls: EmployeePropertyEffectTbl[] = ArrayTool.ObjectToArray(GTable.getAllEmployeePropertyEffectTbl());
        pTbls.sort((a, b) => a.section - b.section);
        const sectionMax = pTbls.map((tbl, i, arr) => arr[i + 1] == null ? 99999999 : arr[i + 1].section);
        Object.keys(BuffFieldMap).forEach(key => {
            const type = Number(key);
            const field = BuffFieldMap[type];
            const func = (attr: number) => {
                const sectionPart = pTbls.map((tbl, i) => {
                    if (attr < tbl.section) return 0;
                    if (attr >= sectionMax[i]) return sectionMax[i] - tbl.section;
                    return attr - tbl.section;
                })
                const buff = sectionPart.map((part, i) => {
                    return part * pTbls[i][field];
                }).reduce((a, b) => a + b);
                return buff;
            }
            this.buffFuncMap[type] = func;
        })
    }

    getPropertyBuff(expData: EmployeeExp | RaceEmployeeExp | EmployeeEntity, Type: BuffType) {
        const func = this.buffFuncMap[Type];
        if (func && expData) {
            const property = expData.getAttr().finalProperty;
            const buff = func(property[BuffPropertyMap[Type]]);
            return buff;
        }
        return 0;
    }

    /**
    * 辅助函数，获取属性Buff
    * 
    */
    getPropertyBuffByUnique(Type: BuffType, employeeId: number) {
        if (employeeId < 0) return 0;
        if (GameDef.SystemInclude.serverSettlement) {
            const expData = GModel.employee.getEmployeeByUniqueId(employeeId);
            return this.getPropertyBuff(expData, Type);
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(employeeId);
            return this.getPropertyBuff(expData, Type);
        }
    }

    getRacePropertyBuffByUnique(Type: BuffType, employeeId: number) {
        if (GameDef.SystemInclude.serverSettlement) {
            const expData = GModel.employee.getEmployeeByUniqueId(employeeId);
            return this.getPropertyBuff(expData, Type);
        } else {
            const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(employeeId);
            return this.getPropertyBuff(expData, Type);
        }
    }
}