import GameDef from "../Config/GameDef";
import CollectionManager from "../DataManager/CollectionManager";
import CumulativeRechargeManager from "../DataManager/CumulativeRechargeManager";
import EmployeeManager from "../DataManager/EmployeeManager";
import FacilityManager from "../DataManager/FacilityManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import ManorManager from "../DataManager/ManorManager";
import MissionManager from "../DataManager/MissionManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import SDKManager, { PLATFORM } from "../DataManager/SDKManager";
import SkinManager from "../DataManager/SkinManager";
import { RubbishRewardTbl } from "../tblDataManager/RubbishRewardTbl";
import { ThiefRewardTbl } from "../tblDataManager/ThiefRewardTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool, { FormulaAst } from "../Utils/CalculateTool";
import Global from "../Utils/Global";
import ProbabilityTool from "../Utils/ProbabilityTool";
import EmployeePropertyBuffHelper from "./EmployeePropertyBuffHelper";

let debug = false

export default class BuffHelper {

    static setDebug(open: boolean) {
        debug = open
    }

    /** 如果需要更多公式，把isRace改成一个枚举 */
    static getBuffInt(p: BuffParam): number {
        if (GIndex.buff.finalDataTypeMap.get(p.buffType) !== "Int") throw new Error(`buff type error ${p.buffType}`)
        if (debug) console.log(`debug ${p.isRace ? "竞速" : ""}buff 开始计算 type${p.buffType} ${debugTypeInfo[p.buffType]} targetId:${p.targetId} employeeId:${p.employeeUniqueId}`)
        const f = p.isRace ? GIndex.buff.raceBuffFormula.get(p.buffType) : GIndex.buff.buffFormula.get(p.buffType)
        const final = f.evalInt(p)
        if (debug) console.log(`debug ${p.isRace ? "竞速" : ""}buff 计算完成 type${p.buffType} ${debugTypeInfo[p.buffType]} 最终值:${final} targetId:${p.targetId} employeeId:${p.employeeUniqueId}`)
        return final
    }

    /** 如果需要更多公式，把isRace改成一个枚举 */
    static getBuffDouble(p: BuffParam): number {
        if (debug) console.log(`debug ${p.isRace ? "竞速" : ""}buff 开始计算 type${p.buffType} ${debugTypeInfo[p.buffType]} targetId:${p.targetId} employeeId:${p.employeeUniqueId}`)
        const f = p.isRace ? GIndex.buff.raceBuffFormula.get(p.buffType) : GIndex.buff.buffFormula.get(p.buffType)
        const final = f.evalDouble(p)
        if (debug) console.log(`debug ${p.isRace ? "竞速" : ""}buff 计算完成 type${p.buffType} ${debugTypeInfo[p.buffType]} 最终值:${final.toFixed(4)} targetId:${p.targetId} employeeId:${p.employeeUniqueId}`)
        return final
    }

    private static getEmployeeSlot(facilityId: number) {
        if (GameDef.SystemInclude.serverSettlement) {
            return GModel.facility.getEmployeeSlot(facilityId)
        } else {
            return FacilityManager.s_instance.getEmployeeSlot(facilityId)
        }
    }

    private static getEmployeeExp(id: number) {
        if (GameDef.SystemInclude.serverSettlement) {
            return GModel.employee.getEmployeeByUniqueId(id)
        } else {
            return EmployeeManager.s_instance.getEmployeeExpDataById(id)
        }
    }

    /**
    * 获取建筑升级所需金币的系数，例如当前有30%数量加成，返回0.7
    */
    static getFacilityUpgradeBuff(facilityId: number) {
        const p = new BuffParam(BuffType.FACILITY_UPGRADE_REQUIRE)
        p.targetId = facilityId
        return this.getBuffDouble(p)
    }

    /**
    * 获取探险特殊材料概率系数
    */
    static getExploreSpecialItem(employeeUniqueId: number) {
        const p = new BuffParam(BuffType.EXPLORE_SPECIAL_ITEM)
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取稀有材料产出概率系数，挖矿，垃圾，小偷，探险
    */
    static getRareItemProbabilityBuff(materialId: number, employeeUniqueId = -1) {
        const p = new BuffParam(BuffType.RARE_ITEM)
        p.targetId = materialId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取原料生产建筑的产量系数，例如当前有30%数量加成，返回1.3
    */
    static getProduceFacilityBuff(facilityId: number) {
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.PRODUCE_FACILITY)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取当前建筑容量提升buff
    */
    static getFacilityCapacityBuff(facilityId: number) {
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FACILITY_CAPACITY)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取当前建筑生产暴击概率
    */
    static getFacilityCritBuff(facilityId: number) {
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FACILITY_CRIT)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取娱乐设施的产量系数，例如当前有30%数量加成，返回1.3
    */
    static getEntertainmentBuff(facilityId: number) {
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.ENTERTAINMENT)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取对应配方的制作时间系数，例如当前有减少30%制作时间的加成，返回0.7
    */
    static getFormulaManufactureTimeBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MANUFACTURE_TIME)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /** 
     * 材料消耗系数
     */
    static getFormulaMaterialsReduceBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MANUFACTURE_MATERIALS_REDUCE)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取对应配方不消耗材料的概率,返回概率
    */
    static getFormulaMaterialFreeBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MATERIAL_FREE)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取制作暴击收获的概率，返回概率，例如11%概率返回0.11
    */
    static getFormulaCritBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = this.getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MANUFACTURE_CRIT)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取对应物品的价格系数，例如当前物品价格降低30%，返回0.7
    */
    static getMaterialShopPriceBuff(materialId: number) {
        const p = new BuffParam(BuffType.MATERIALSHOP_DISCOUNT)
        p.targetId = materialId
        return this.getBuffDouble(p)
    }

    /**
    * 获取订单价格Buff，例如当前物品价格提升30%，返回1.3
    */
    static getOrderPriceBuff(materialId: number) {
        const p = new BuffParam(BuffType.ORDER_PRICE)
        p.targetId = materialId
        return this.getBuffDouble(p)
    }

    /**
    * 获取出差基础产量加成，例如当前有30%数量加成，返回1.3
    */
    static getExploreBaseRewardBuff(employeeUniqueId: number) {
        const p = new BuffParam(BuffType.EXPLORE_PRODUCE)
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取出差特殊材料产量加成，例如当前有30%数量加成，返回1.3
    */
    static getExploreGlobalSpecialMaterialBuff() {
        const p = new BuffParam(BuffType.EXPLORE_GLOBAL_SPECIAL_MATERIAL)
        return this.getBuffDouble(p)
    }

    /**
    * 获取出差时间系数，例如当前有30%的时间减免，返回0.7
    */
    static getExploreTimeBuff(employeeUniqueId: number) {
        const p = new BuffParam(BuffType.EXPLORE_TIME)
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取员工心情恢复倍率
    */
    static getEmployeePowerRecoverBuff() {
        const p = new BuffParam(BuffType.EMPLOYEE_POWER_RECOVER)
        return this.getBuffDouble(p)
    }

    /**
    * 获取员工进行探险的加成文本
    * 目前已包含属性加成,Todo技能加成
    */
    static getExploreBuffText(employeeUniqueId: number): string[][] {
        if (employeeUniqueId > -1) {
            const buffStr: string[][] = [];
            const produceUp = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuffByUnique(BuffType.EXPLORE_PRODUCE, employeeUniqueId)) / 100;
            const specialUp = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuffByUnique(BuffType.EXPLORE_SPECIAL_ITEM, employeeUniqueId)) / 100;
            const Time = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuffByUnique(BuffType.EXPLORE_TIME, employeeUniqueId)) / 100;
            buffStr.push([MultilingualAllCode.GameDef.exploreBuffStr.produceUp, `+${produceUp}%`]);
            buffStr.push([MultilingualAllCode.GameDef.exploreBuffStr.specialUp, `+${specialUp}%`]);
            buffStr.push([MultilingualAllCode.GameDef.exploreBuffStr.Time, `-${Time}%`]);
            return buffStr;
        } else {
            return [];
        }
    }

    /**
    * 获取员工入驻设施的加成文本
    * 目前已包含属性加成,技能加成
    */
    static getFacilitySlotBuffText(facilityId: number, employeeId: number) {
        const buffStr = {
            skillId: [-1],
            strength: ['', ''],
            wit: ['', ''],
            speed: ['', '']
        }
        if (employeeId > -1) {
            const expData = this.getEmployeeExp(employeeId);
            const FacilityTbl = GTable.getFacilityTblById(facilityId);
            if (FacilityTbl.Type === 0) {
                const validSkill = expData.skills.filter(skill => {
                    const tbl = GTable.getSkillsTblById(skill);
                    return (tbl.BuffType[0] === BuffType.PRODUCE_FACILITY || tbl.BuffType[0] === BuffType.FACILITY_CAPACITY) && (tbl.BuffType[1] === facilityId || tbl.BuffType[1] === 0);
                })
                if (validSkill.length > 0) {
                    buffStr.skillId = validSkill;
                }
                const capacityBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(expData, BuffType.FACILITY_CAPACITY)) / 100;
                buffStr.strength = [MultilingualAllCode.GameDef.facilityBuffStr.Capacity, '+' + capacityBuff + '%'];
                const CriticalBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(expData, BuffType.FACILITY_CRIT)) / 100;
                buffStr.wit = [MultilingualAllCode.GameDef.facilityBuffStr.Critical, '+' + CriticalBuff + '%'];
                const TimeBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(expData, BuffType.PRODUCE_FACILITY)) / 100;
                buffStr.speed = [MultilingualAllCode.GameDef.facilityBuffStr.Produce, '+' + TimeBuff + '%'];
            } else if (FacilityTbl.Type === 2) {
                // const validSkill = expData.getSkills().filter(skill => {
                //     const tbl = GTable.getSkillsTblById(skill);
                //     return tbl.BuffType[0] === BuffType.ENTERTAINMENT && (tbl.BuffType[1] === facilityId || tbl.BuffType[1] === 0);;
                // })
                // if (validSkill.length > 0) {
                //     buffStr.skillId = validSkill;
                // }
                // const capacityBuff = Math.floor(attr.finalProperty.strength * GameDef.EmployeeProperty.Strength.facilityCapacity) / 100;
                // buffStr.strength = [MultilingualAllCode.GameDef.facilityBuffStr.Capacity, '+' + capacityBuff + '%'];
                // const CriticalBuff = Math.floor(attr.finalProperty.wit * GameDef.EmployeeProperty.Wit.facilityCrit) / 100;
                // buffStr.wit = [MultilingualAllCode.GameDef.facilityBuffStr.Critical, '+' + CriticalBuff + '%'];
                // const TimeBuff = Math.floor(attr.finalProperty.speed * GameDef.EmployeeProperty.Speed.facilityTimeReduce) / 100;
                // buffStr.speed = [MultilingualAllCode.GameDef.facilityBuffStr.Time, '-' + TimeBuff + '%'];
            } else if (FacilityTbl.Type === 1) {
                const validSkill = expData.skills.filter(skill => {
                    const tbl = GTable.getSkillsTblById(skill);
                    return (tbl.BuffType[0] === BuffType.FORMULA_MANUFACTURE_CRIT
                        || tbl.BuffType[0] === BuffType.FORMULA_MANUFACTURE_TIME
                        || tbl.BuffType[0] === BuffType.FORMULA_MANUFACTURE_MATERIALS_REDUCE
                        || tbl.BuffType[0] === BuffType.FORMULA_MATERIAL_FREE)
                        && (tbl.BuffType[1] === facilityId || tbl.BuffType[1] === 0);;
                })
                if (validSkill.length > 0) {
                    buffStr.skillId = validSkill;
                }
                const CriticalBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(expData, BuffType.FORMULA_MANUFACTURE_CRIT)) / 100;
                buffStr.wit = [MultilingualAllCode.GameDef.facilityBuffStr.Critical, '+' + CriticalBuff + '%'];
                const TimeBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(expData, BuffType.FORMULA_MANUFACTURE_TIME)) / 100;
                buffStr.speed = [MultilingualAllCode.GameDef.facilityBuffStr.Time, '-' + TimeBuff + '%'];
            }
        }
        return buffStr;
    }

    /**
    * 获取随机垃圾奖励表格
    */
    static getRandomRubbishRewardTbl() {
        // todo 服务器结算
        const Tbls: RubbishRewardTbl[] = ArrayTool.ObjectToArray(GTable.getAllRubbishRewardTbl());
        const weightList: number[] = [];
        Tbls.forEach(tbl => {
            let RareItemWeightBuff = 1;
            if (tbl.RewardId > 10) {
                RareItemWeightBuff = BuffHelper.getRareItemProbabilityBuff(tbl.RewardId);
            }
            const p = new BuffParam(BuffType.RUBBISH_WEIGHT)
            const weightBuff = this.getBuffInt(p)
            if ((tbl.RewardType === 2 || tbl.RewardType === 6) && !PropertyManager.s_instance.contrastSize("rubbishDimaond", GameDef.rubbish.DiamondLimit)) {
                weightList.push(0);
            } else if (tbl.RewardType === 2 || tbl.RewardType === 6) {
                weightList.push(tbl.Weight + weightBuff);
            } else if (tbl.RewardType == 4 && tbl.RewardId == 30011 && !PropertyManager.s_instance.contrastSize("rubbishNail", GameDef.rubbish.NailLimit)) {
                weightList.push(0);
            } else if (tbl.RewardType == 4 && tbl.RewardId == 30012 && !PropertyManager.s_instance.contrastSize("rubbishHammer", GameDef.rubbish.HammerLimit)) {
                weightList.push(0);
            } else {
                weightList.push(tbl.Weight * RareItemWeightBuff);
            }
        })
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weightList);
        return Tbls[rdIndex];
    }

    /**
    * 获取随机小偷奖励表格 
    */
    static getRandomThiefRewardTbl() {
        // todo 服务器结算
        const Tbls: ThiefRewardTbl[] = ArrayTool.ObjectToArray(GTable.getAllThiefRewardTbl());
        const weightList: number[] = [];

        Tbls.forEach(tbl => {
            let RareItemWeightBuff = 1;
            if (tbl.RewardId > 10) {
                RareItemWeightBuff = BuffHelper.getRareItemProbabilityBuff(tbl.RewardId);
            }
            const p = new BuffParam(BuffType.THIEF_WEIGHT)
            const weightBuff = this.getBuffInt(p)
            if ((tbl.RewardType === 2 || tbl.RewardType === 6) && !PropertyManager.s_instance.contrastSize("thiefDiamond", GameDef.Thief.DiamondLimit)) {
                weightList.push(0);
            } else if (tbl.RewardType === 2 || tbl.RewardType === 6) {
                weightList.push(tbl.Weight + weightBuff);
            } else if (tbl.RewardType === 4 && tbl.RewardId == 30011 && !PropertyManager.s_instance.contrastSize("thiefNail", GameDef.Thief.NailLimit)) {
                weightList.push(0);
            } else if (tbl.RewardType === 4 && tbl.RewardId == 30012 && !PropertyManager.s_instance.contrastSize("thiefHammer", GameDef.Thief.HammerLimit)) {
                weightList.push(0);
            } else {
                weightList.push(tbl.Weight * RareItemWeightBuff);
            }
        })
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weightList);
        return Tbls[rdIndex];
    }

    /**
    * 获取特定垃圾表格Id的Buff加成，返回系数，如1.3
    */
    static getRubbishRewardBuff(tblId: number) {
        const p = new BuffParam(BuffType.RUBBISH_REWARD)
        p.targetId = tblId
        return this.getBuffDouble(p)
    }

    /**
    * 获取特定小偷表格Id的Buff加成，返回系数，如1.3
    */
    static getThiefRewardBuff(tblId: number) {
        const p = new BuffParam(BuffType.THIEF_REWARD)
        p.targetId = tblId
        return this.getBuffDouble(p)
    }

    /**
    * 判断员工是否打小偷
    */
    static IsEmployeeHitThief() {
        const p = new BuffParam(BuffType.EMPLOYEE_HIT_THIEF)
        const pro = this.getBuffDouble(p)
        return ProbabilityTool.isHappend(pro);
    }

    /**
    * 判断员工是否捡垃圾
    */
    static IsEmployeePickRubbish() {
        const p = new BuffParam(BuffType.EMPLOYEE_PICK_RUBBISH)
        const pro = this.getBuffDouble(p)
        return ProbabilityTool.isHappend(pro);
    }

    /**
    * 获取探险双倍收益概率
    */
    static getExploreDoubleRewardBuff(employeeUniqueId: number) {
        const p = new BuffParam(BuffType.EXPLORE_CRIT)
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 判断本次挖矿是否双倍收益
    */
    static IsMineDoubleReward() {
        const p = new BuffParam(BuffType.MINE_DOUBLE_PROBABILITY)
        const pro = this.getBuffDouble(p)
        return ProbabilityTool.isHappend(pro);
    }

    /**
    * 获取S级员工刷新的权重系数
    */
    static getRareEmployeeRefreshBuff() {
        const p = new BuffParam(BuffType.RAEE_EMPLOYEE_REFRESH)
        return this.getBuffDouble(p)
    }

    /**
    * 获取顾客来店间隔时间减少（毫秒）
    */
    static getSaleStationCustonIntervalBuff() {
        const p = new BuffParam(BuffType.SALE_STATION_CUSTOM_INTERVAL)
        return this.getBuffInt(p)
    }

    /**
    * 获取出差事件概率系数
    */
    static getExploreNoteHappendBuff(employeeUniqueId: number, eventId: number) {
        const p = new BuffParam(BuffType.EXPLORE_NOTE)
        p.targetId = eventId
        p.employeeUniqueId = employeeUniqueId
        return this.getBuffDouble(p)
    }

    /**
    * 获取订单奖杯获取系数
    */
    static getOrderThrophyBuff() {
        const p = new BuffParam(BuffType.ORDER_THROPHY)
        return this.getBuffDouble(p)
    }

    /**
    * 获取员工体力恢复间隔
    */
    static getEmployeePowerRecoverInterval(employeeUniqueId: number) {
        if (GameDef.SystemInclude.serverSettlement) {
            const allWorking = GModel.facility.employeeSlot;
            const keys = Object.keys(allWorking);
            let facility: number = 0;
            keys.some(Fid => {
                if (allWorking[Fid] === employeeUniqueId) {
                    facility = Number(Fid);
                    return true
                }
                return false;
            })
            let reduce = 0;
            if (facility > 0) {
                const fTbl = GTable.getFacilityTblById(facility);
                if (fTbl.Type === 2) {
                    const Fexp = GModel.facility.getFacilityExp(facility);
                    reduce = Fexp.getEntertainmentPowerRecover();
                }
            }
            if (isNaN(reduce)) {
                reduce = 0;
            }
            return GameDef.EmployeeConst.PowerRecoverInterval - reduce * 1000;
        } else {
            const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
            const keys = Object.keys(allWorking);
            let facility: number = 0;
            keys.some(Fid => {
                if (allWorking[Fid] === employeeUniqueId) {
                    facility = Number(Fid);
                    return true
                }
                return false;
            })
            let reduce = 0;
            if (facility > 0) {
                const fTbl = GTable.getFacilityTblById(facility);
                if (fTbl.Type === 2) {
                    const Fexp = FacilityManager.s_instance.getFacilityExp(facility);
                    reduce = Fexp.getEntertainmentPowerRecover();
                }
            }
            if (isNaN(reduce)) {
                reduce = 0;
            }
            return GameDef.EmployeeConst.PowerRecoverInterval - reduce * 1000;
        }
    }

    /**
    * 幸运物制作消耗的材料系数
    */
    static getLuckyItemReduceBuff() {
        const p = new BuffParam(BuffType.REDUCE_LUCKY_ITEM_COST)
        return this.getBuffDouble(p)
    }

    /**
    * 幸运物制作消耗的金币系数
    */
    static getLuckyCoinReduceBuff() {
        const p = new BuffParam(BuffType.REDUCE_LUCKY_COIN_COST)
        return this.getBuffDouble(p)
    }

    /**
    * 获取二级幸运物的概率
    */
    static getRank2LuckyItemBuff() {
        const p = new BuffParam(BuffType.PRODUCE_RANK2_LUCKY_ITEM)
        return this.getBuffDouble(p)
    }

    /**
    * 多倍交付的Buff
    */
    static getFORMULASUBMITRATIOBuff(): number {
        const p = new BuffParam(BuffType.FORMULA_SUBMIT_RATIO)
        return this.getBuffInt(p)
    }

    /**
    * 一键做菜最大队列数
    */
    static getAUTOMAKELISTCOUNT(): number {
        const p = new BuffParam(BuffType.AUTOMAKE_LISTCOUNT)
        return this.getBuffInt(p)
    }

    /**
    * 获取老总订单倍率加成
    */
    static getBossOrderBuff() {
        const p = new BuffParam(BuffType.BOSS_ORDER_SCALE)
        return this.getBuffDouble(p)
    }

    /**
    * 庄园培养时间系数
    */
    static getManorTime() {
        const p = new BuffParam(BuffType.MANOR_TIME)
        return this.getBuffDouble(p)
    }

}

export class BuffParam {
    public targetId: number = 0
    public employeeUniqueId: number = -1
    // public bouquetUniqueId: number = -1
    public isRace: boolean = false
    constructor(
        public buffType: BuffType,
    ) { }
}

const symbolKeySet = ["mi", "co", "es", "ep", "ee", "cu", "ce", "mf", "ms", "sk", "he", "lv", "ad"]
const symbolGetValue = (key: string, p: BuffParam) => {
    switch (key) {
        case "mi": return parser.getMissionBuff(p)
        case "co": return parser.getCollectionBuff(p)
        case "es": return parser.getEmployeeSkillBuff(p)
        case "ep": return parser.getEmployeePropertyBuff(p)
        case "ee": return parser.getEmployeeEverExistBuff(p)
        case "cu": return parser.getCumulativeRechargeBuffAcc(p)
        case "ce": return parser.getCumulativeRechargeBuffMax(p)
        case "mf": return parser.getMonthCard1Buff(p)
        case "ms": return parser.getMonthCard2Buff(p)
        case "sk": return parser.getGlobalSkinBuff(p)
        case "he": return parser.getHeadFrameBuff(p)
        case "lv": return parser.getLevelBuff(p)
        case "ad": return parser.getAdornmentBuff(p)
        default: throw new Error(`buff symbol error, ${key}`)
    }
}
const symbolEvalInt = (key: string, p: BuffParam) => {
    const res = symbolGetValue(key, p)
    if (debug) console.log(`debug buff type${p.buffType} ${debugTypeInfo[p.buffType]} key ${key}:${debugSymbolInfo[key]}:${res} employeeId:${p.employeeUniqueId}`)
    return res
}

const symbolEvalDouble = (key: string, p: BuffParam) => {
    const res = symbolGetValue(key, p) * 0.0001
    if (debug) console.log(`debug buff type${p.buffType} ${debugTypeInfo[p.buffType]} key ${key}:${debugSymbolInfo[key]}:${res.toFixed(4)} employeeId:${p.employeeUniqueId}`)
    return res
}

export const parseBuffFormula: (str: string) => FormulaAst<BuffParam> = (str: string) => {
    const res: FormulaAst<BuffParam> = CalculateTool.parseFormulaAst(str, symbolKeySet)
    CalculateTool.bindIntFunc(res, symbolEvalInt)
    CalculateTool.bindDoubleFunc(res, symbolEvalDouble)
    return res
}

const parser = {
    getMissionBuff(p: BuffParam): number {
        let res = 0
        if (GameDef.SystemInclude.serverSettlement) {
            GIndex.buff.missionTblByBuffType.get(p.buffType, p.targetId)?.forEach(t => {
                if (GModel.mission.isMissionComplete(t.id)) res += t.BuffReward[2]
            })
            if (p.targetId != 0) {
                GIndex.buff.missionTblByBuffType.get(p.buffType, 0)?.forEach(t => {
                    if (GModel.mission.isMissionComplete(t.id)) res += t.BuffReward[2]
                })
            }
        } else {
            GIndex.buff.missionTblByBuffType.get(p.buffType, p.targetId)?.forEach(t => {
                if (MissionManager.s_instance.isMissionComplete(t.id)) res += t.BuffReward[2]
            })
            if (p.targetId != 0) {
                GIndex.buff.missionTblByBuffType.get(p.buffType, 0)?.forEach(t => {
                    if (MissionManager.s_instance.isMissionComplete(t.id)) res += t.BuffReward[2]
                })
            }
        }
        return res
    },
    getCollectionBuff(p: BuffParam): number {
        let res = 0
        const addBuff = (arr: number[]) => {
            if (arr.length === 3 && arr[0] == p.buffType && (arr[1] === p.targetId || arr[1] === 0)) {
                res += arr[2]
            }
        }
        if (GameDef.SystemInclude.serverSettlement) {
            GIndex.buff.collectionIdByBuffType.get(p.buffType)?.forEach(id => {
                const exp = GModel.collection.getCollectionExp(id)
                if (exp.lv > 0) {
                    const buffTbl = GIndex.collection.collectionBuffTbls[id][exp.lv]
                    addBuff(buffTbl.Buff1)
                    addBuff(buffTbl.Buff2)
                    addBuff(buffTbl.Buff3)
                }
            })
        } else {
            GIndex.buff.collectionIdByBuffType.get(p.buffType)?.forEach(id => {
                const exp = CollectionManager.s_instance.getCollectionExp(id)
                if (exp.lv > 0) {
                    const buffTbl = GIndex.collection.collectionBuffTbls[id][exp.lv]
                    addBuff(buffTbl.Buff1)
                    addBuff(buffTbl.Buff2)
                    addBuff(buffTbl.Buff3)
                }
            })
        }
        return res
    },
    getEmployeeSkillBuff(p: BuffParam): number {
        if (p.employeeUniqueId < 0) return 0
        if (GameDef.SystemInclude.serverSettlement) {
            const e = GModel.employee.getEmployeeByUniqueId(p.employeeUniqueId)
            if (!e) return 0
            let res = 0
            e.skills.forEach(sId => {
                const tbl = GTable.getSkillsTblById(sId)
                if (tbl.BuffType[0] === p.buffType && (tbl.BuffType[1] === p.targetId || tbl.BuffType[1] === 0)) {
                    res += tbl.BuffType[2]
                }
            })
            return res
        } else {
            const e = EmployeeManager.s_instance.getEmployeeExpDataById(p.employeeUniqueId)
            if (!e) return 0
            let res = 0
            e.skills.forEach(sId => {
                const tbl = GTable.getSkillsTblById(sId)
                if (tbl.BuffType[0] === p.buffType && (tbl.BuffType[1] === p.targetId || tbl.BuffType[1] === 0)) {
                    res += tbl.BuffType[2]
                }
            })
            return res
        }
    },
    getEmployeePropertyBuff(p: BuffParam): number {
        if (!GIndex.buff.propertyEffectByBuffType.has(p.buffType)) return 0
        if (p.employeeUniqueId < 0) return 0
        if (GameDef.SystemInclude.serverSettlement) {
            const e = GModel.employee.getEmployeeByUniqueId(p.employeeUniqueId)
            if (!e) return 0
            const values = GIndex.buff.propertyEffectByBuffType.get(p.buffType)
            const section = GIndex.buff.propertySection
            const attr = (() => {
                switch (p.buffType) {
                    case 27:
                    case 13:
                        return e.getAttr().finalProperty.strength
                    case 28:
                    case 19:
                    case 16:
                    case 17:
                        return e.getAttr().finalProperty.wit
                    case 2:
                    case 3:
                    case 30:
                        return e.getAttr().finalProperty.speed
                    default: return 0
                }
            })()
            let res = 0
            for (let i = 0; i < section.length - 1; i++) {
                if (attr <= section[i]) break;
                if (attr > section[i + 1]) {
                    res += values[i] * (section[i + 1] - section[i])
                } else {
                    res += values[i] * (attr - section[i])
                }
            }
            return res
        } else {
            const e = EmployeeManager.s_instance.getEmployeeExpDataById(p.employeeUniqueId)
            if (!e) return 0
            const values = GIndex.buff.propertyEffectByBuffType.get(p.buffType)
            const section = GIndex.buff.propertySection
            const attr = (() => {
                switch (p.buffType) {
                    case 27:
                    case 13:
                        return e.getAttr().finalProperty.strength
                    case 28:
                    case 19:
                    case 16:
                    case 17:
                        return e.getAttr().finalProperty.wit
                    case 2:
                    case 3:
                    case 30:
                        return e.getAttr().finalProperty.speed
                    default: return 0
                }
            })()
            let res = 0
            for (let i = 0; i < section.length - 1; i++) {
                if (attr <= section[i]) break;
                if (attr > section[i + 1]) {
                    res += values[i] * (section[i + 1] - section[i])
                } else {
                    res += values[i] * (attr - section[i])
                }
            }
            return res
        }
    },
    getEmployeeEverExistBuff(p: BuffParam): number {
        if (GameDef.SystemInclude.serverSettlement) {
            return GModel.employee.getEverExistBuff(p.buffType)
        } else {
            return EmployeeManager.s_instance.getEverExistBuff(p.buffType)
        }
    },
    getCumulativeRechargeBuffAcc(p: BuffParam): number {
        const tbls = GIndex.buff.cumulativeRechargeTblByBuffType.get(p.buffType)
        let res = 0
        const pay = GameDef.SystemInclude.serverSettlement ? GModel.cumulativeRecharge.totalPay : CumulativeRechargeManager.s_instance.getPlayerCharge()
        tbls?.forEach(t => {
            if (pay >= (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) ? t.dollarCumulative : t.chargeCumulative)) res += t.Skills[2]
        })
        return res
    },
    getCumulativeRechargeBuffMax(p: BuffParam): number {
        const tbls = GIndex.buff.cumulativeRechargeTblByBuffType.get(p.buffType)
        let res = 0
        const pay = GameDef.SystemInclude.serverSettlement ? GModel.cumulativeRecharge.totalPay : CumulativeRechargeManager.s_instance.getPlayerCharge()
        tbls?.forEach(t => {
            if (pay >= (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) ? t.dollarCumulative : t.chargeCumulative) && t.Skills[2] > res) res = t.Skills[2]
        })
        return res
    },
    getMonthCard1Buff(p: BuffParam): number {
        const active = GameDef.SystemInclude.serverSettlement ? GModel.charge.isMonthCard1 : PropertyManager.s_instance.isMonthCard1
        if (!active) return 0
        if (p.buffType === 2 || p.buffType === 4) {
            return 1000
        } else {
            return 0
        }
    },
    getMonthCard2Buff(p: BuffParam): number {
        const active = GameDef.SystemInclude.serverSettlement ? GModel.charge.isMonthCard2 : PropertyManager.s_instance.isMonthCard2
        if (!active) return 0
        if (p.buffType === 31) {
            return 1000
        } else {
            return 0
        }
    },
    getGlobalSkinBuff(p: BuffParam): number {
        if (p.buffType === 2 || p.buffType === 4) {
            const allGlobal = SkinManager.s_instance.getAllGlobalSkinItems()
            let res = 0
            allGlobal.forEach(item => {
                res += GameDef.globalSkinBuff[item.id] || 0
            })
            return res
        } else {
            return 0
        }
    },
    getHeadFrameBuff(p: BuffParam): number {
        if (p.buffType === 2 || p.buffType === 4) {
            const buff = GameDef.headFrameBuff.map(list => {
                const match = list.find(i => KnapsackManager.s_instance.getGoodsById(i[0]))
                if (match) return match[1]
                return 0
            }).reduce((a, b) => a + b, 0)
            return buff
        } else {
            return 0
        }
    },
    getLevelBuff(p: BuffParam): number {
        const lvTbl = (() => {
            if (GameDef.SystemInclude.serverSettlement) {
                return GModel.mission.levelTbl;
            } else {
                const level = PlayerManager.s_instance.getLevel()
                return MissionManager.s_instance.getMissionLvTbl(level);
            }
        })()
        if (p.buffType === 4) {
            return lvTbl.CoinFacility
        } else if (p.buffType === 2) {
            return lvTbl.MaterialAdd
        } else {
            return 0
        }
    },
    getAdornmentBuff(p: BuffParam): number {
        //装饰物所提供的buff
        let res = 0
        let adfs = FacilityManager.s_instance.getAllfacilityAdorments()
        Object.keys(adfs).forEach((key, dix) => {
            let ads = adfs[Number(key)]
            Object.keys(ads.adornments).forEach((adormentUid, _idx) => {
                let ad = ManorManager.s_instance.getBouquetByUniqueId(Number(adormentUid))//装饰物提供的Buff
                let bfs = ad.getBuffTypeList()
                bfs.forEach((bf) => {
                    if (bf.BuffType[0] === p.buffType && (bf.BuffType[1] === 0 || bf.BuffType[1] === p.targetId)) {
                        res += bf.BuffType[2]
                    }
                })
            })
        })
        return res
    }
}

export enum BuffType {
    // DORMITORY = 1, //宿舍容量
    PRODUCE_FACILITY = 2, //原材料产量
    FORMULA_MANUFACTURE_TIME = 3, //食物制作耗时减少
    ENTERTAINMENT = 4, //装饰物产量
    RUBBISH_REWARD = 5, //垃圾收益
    RUBBISH_WEIGHT = 6, //垃圾钻石概率
    THIEF_REWARD = 7, //小偷收益
    THIEF_WEIGHT = 8, //小偷钻石概率
    EMPLOYEE_HIT_THIEF = 9, //员工打小偷
    EMPLOYEE_PICK_RUBBISH = 10, //员工捡垃圾
    MATERIALSHOP_DISCOUNT = 11, //商店折扣
    MINE_DOUBLE_PROBABILITY = 12, //挖矿双倍收益
    EXPLORE_PRODUCE = 13, //探险收益
    RARE_ITEM = 14, //某类收益产出概率提升（挖矿、垃圾、小偷、探险）
    EMPLOYEE_POWER_RECOVER = 15, //员工体力回复
    EXPLORE_SPECIAL_ITEM = 16, //出差特殊材料获取概率
    EXPLORE_NOTE = 17, //出差事件概率
    FACILITY_UPGRADE_REQUIRE = 18, //建筑升级金币需求
    FORMULA_MANUFACTURE_CRIT = 19, //食物暴击
    FORMULA_MATERIAL_FREE = 20, //制作食物不消耗材料概率
    EXPLORE_CRIT = 21, //出差收益翻倍概率
    // MINE_REWARD = 22, //挖矿结算收益提升
    ORDER_PRICE = 23, //订单价格
    // ITEM_PRICE = 24, //物品价格
    // HAMSTER_ORDER_INTERVAL = 25, //员工订单间隔
    RAEE_EMPLOYEE_REFRESH = 26, //S级员工刷新概率
    FACILITY_CAPACITY = 27, //原材料和娱乐设施建筑容量
    FACILITY_CRIT = 28, //原材料和娱乐设施产出翻倍概率
    // FACILITY_TIME = 29, //原材料和娱乐设施生产间隔
    EXPLORE_TIME = 30, //探险时间减少
    FORMULA_MANUFACTURE_MATERIALS_REDUCE = 31, // 制作材料减少
    ORDER_THROPHY = 32, //订单奖杯
    // EMPLOYEE_POWER_RECOVER_TIME_REDUCE = 33, // 员工恢复体力间隔降低
    REDUCE_LUCKY_ITEM_COST = 34, // 减少幸运物品消耗
    REDUCE_LUCKY_COIN_COST = 35, // 减少幸运物制作金币消耗
    PRODUCE_RANK2_LUCKY_ITEM = 36, // 概率制作出二级幸运物
    FORMULA_SUBMIT_RATIO = 37, // 做菜多倍交付倍率(需称号达标后开启)
    AUTOMAKE_LISTCOUNT = 38,//一键自动做菜最大队列数(需解锁)
    // MINEFACILITY_AUTOFIGHT = 39,//古井挖矿自动战斗,暂时废弃
    BOSS_ORDER_SCALE = 40,//boss订单倍率
    MANOR_TIME = 41, // 庄园培养时间系数
    EXPLORE_GLOBAL_SPECIAL_MATERIAL = 42, // 探险全局特殊材料概率
    SALE_STATION_CUSTOM_INTERVAL = 43, // 小卖部顾客来店的间隔时间减少（毫秒）
}


const debugTypeInfo = {
    1: "宿舍容量",
    2: "原材料产量",
    3: "食物制作耗时减少",
    4: "装饰物产量",
    5: "垃圾收益",
    6: "垃圾钻石概率",
    7: "小偷收益",
    8: "小偷钻石概率",
    9: "员工打小偷",
    10: "员工捡垃圾",
    11: "商店折扣",
    12: "挖矿双倍收益",
    13: "探险收益",
    14: "某类收益产出概率提升（挖矿、垃圾、小偷、探险）",
    15: "员工体力回复",
    16: "出差特殊材料获取概率",
    17: "出差事件概率",
    18: "建筑升级金币需求",
    19: "食物暴击",
    20: "制作食物不消耗材料概率",
    21: "出差收益翻倍概率",
    22: "挖矿结算收益提升",
    23: "订单价格",
    24: "物品价格",
    25: "员工订单间隔",
    26: "S级员工刷新概率",
    27: "原材料和娱乐设施建筑容量",
    28: "原材料和娱乐设施产出翻倍概率",
    29: "原材料和娱乐设施生产间隔",
    30: "探险时间减少",
    31: "制作材料减少",
    32: "订单奖杯",
    33: "员工恢复体力间隔降低",
    34: "减少幸运物品消耗",
    35: "减少幸运物制作金币消耗",
    36: "概率制作出二级幸运物",
    37: "做菜多倍交付倍率(需称号达标后开启)",
    38: "一键自动做菜最大队列数(需解锁)",
    39: "古井挖矿自动战斗,暂时废弃",
    40: "boss订单倍率",
    41: "庄园时间系数",
}

const debugSymbolInfo = {
    mi: "科技",
    co: "许愿树",
    es: "员工技能（员工入驻，探险才生效）",
    ep: "员工属性（员工入驻，探险才生效）",
    ee: "员工全局技能（持有员工生效，拥有同类技能效果最大的生效）",
    cu: "累充（将已解锁的叠加在一起）",
    ce: "累充（已解锁的选取效果最大的生效）",
    mf: "超值月卡",
    ms: "至尊月卡",
    sk: "全局皮肤",
    he: "头像框",
    lv: "等级加成",
    ad: "花束",
}