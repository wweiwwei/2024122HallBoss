import GameDataManager from "../../DataManager/GameDataManager";
import BuffHelper, { BuffParam, BuffType } from "../../Helper/BuffHelper";
import EmployeePropertyBuffHelper from "../../Helper/EmployeePropertyBuffHelper";
import RaceData from "./RaceData";

export default class RaceBuffHelper {

    /**
    * 获取当前建筑容量提升buff
    */
    static getFacilityCapacityBuff(facilityId: number) {
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FACILITY_CAPACITY)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /**
    * 获取原料生产建筑的产量系数，例如当前有30%数量加成，返回1.3
    */
    static getProduceFacilityBuff(facilityId: number) {
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.PRODUCE_FACILITY)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /**
    * 获取员工心情恢复倍率
    */
    static getEmployeePowerRecoverBuff() {
        const p = new BuffParam(BuffType.EMPLOYEE_POWER_RECOVER)
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /**
    * 获取当前建筑生产暴击概率
    */
    static getFacilityCritBuff(facilityId: number) {
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FACILITY_CRIT)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /** 
     * 材料消耗系数
     */
    static getFormulaMaterialsReduceBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MANUFACTURE_MATERIALS_REDUCE)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /**
    * 获取对应配方的制作时间系数，例如当前有减少30%制作时间的加成，返回0.7
    */
    static getFormulaManufactureTimeBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MANUFACTURE_TIME)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /**
    * 获取对应配方不消耗材料的概率,返回概率
    */
    static getFormulaMaterialFreeBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MATERIAL_FREE)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
    }

    /**
    * 获取制作暴击收获的概率，返回概率，例如11%概率返回0.11
    */
    static getFormulaCritBuff(formulaId: number) {
        const facilityId = GIndex.facility.facilityIdByformulaId.get(formulaId);
        const employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(facilityId);
        const p = new BuffParam(BuffType.FORMULA_MANUFACTURE_CRIT)
        p.targetId = facilityId
        p.employeeUniqueId = employeeUniqueId
        p.isRace = true
        return BuffHelper.getBuffDouble(p)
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
            const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(employeeId);
            const FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId);
            if (FacilityTbl.Type === 0) {
                const validSkill = expData.getSkills().filter(skill => {
                    const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skill);
                    return tbl.BuffType[0] === BuffType.PRODUCE_FACILITY && (tbl.BuffType[1] === facilityId || tbl.BuffType[1] === 0);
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
                //     const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skill);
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
                const validSkill = expData.getSkills().filter(skill => {
                    const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skill);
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

}