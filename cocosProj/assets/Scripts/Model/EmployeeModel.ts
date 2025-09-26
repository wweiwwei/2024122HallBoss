import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import { EmployeeEntity } from "../Entity/EmployeeEntity";
import { message } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BuffType } from "../Helper/BuffHelper";
import WindowHelper from "../Helper/WindowHelper";
import ArrayTool from "../Utils/ArrayTool";
import TSUtil from "../Utils/TSUtil";

export class EmployeeModel {

    private get allEmployee(): { [id: number]: EmployeeEntity } { return GServer.cache.employeeData }
    get employeeList(): EmployeeEntity[] { return ArrayTool.ObjectToArray(this.allEmployee) }
    private get allEmployeePower(): { [id: number]: number } { return GServer.cache.employeePower }
    get employeeFormation(): { [key: string]: number[] } { return GServer.cache.employeeFormation }

    getEmployeeFormationInKey(key: string) {
        return this.employeeFormation[key] || this.employeeFormation['Common'] || [];
    }
    getDefaultFormation() { return this.employeeFormation['Common'] }
    getEmployeeByUniqueId(uniqueId: number): EmployeeEntity { return this.allEmployee[uniqueId] }
    getEmployeePowerByUniqueId(uniqueId: number): number { return this.allEmployeePower[uniqueId] }
    getAllEmployeeOnSceneData(): {
        list: EmployeeEntity[];
        map: Map<number, EmployeeEntity>;
    } {
        const list: EmployeeEntity[] = [];
        const map: Map<number, EmployeeEntity> = new Map();
        let finalRenderList: EmployeeEntity[];
        // 限制场内只有拥有15个员工
        let maxCount = 15;
        const employeeList = this.employeeList;
        if (employeeList.length > maxCount) {
            finalRenderList = ArrayTool.randomSlice(employeeList, maxCount);
        } else {
            finalRenderList = employeeList;
        }
        finalRenderList.forEach(exp => {
            list.push(exp);
            map.set(exp.uniqueId, exp);
        })
        return {
            list: list,
            map: map
        }
    }

    upgradeEmployee(uniqueId: number) {
        GServer.request("upgradeEmployee", { uniqueId }).then(res =>
            Dispatcher.dispatchEvent(EventName.showEmployeeUpgradeAnim)
        )
    }
    breakEmployee(uniqueId: number) {
        GServer.request("breakEmployee", { uniqueId }).then(skill => {
            // todo 突破完成窗口
            WindowHelper.s_instance.openWnd("EmployeeBreakUp", null, [uniqueId, skill]);
        })
    }
    async upStarEmployee(upStarUniqueId: number, costType: "employeeFrag" | "employee", costUniqueId: number[]) {
        return await GServer.request("upStarEmployee", { upStarUniqueId, costType, costUniqueId })
    }
    dismissEmployee(uniqueId: number) {
        GServer.request("dismissEmployee", { uniqueId }).then(res => {
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                WindowHelper.s_instance.closeWnd(WindowName.DismissalEmployee);
                WindowHelper.s_instance.closeWnd(WindowName.EmployeeDetail);
            }, [{ reward: res }])
        })
    }
    batchDismissEmployee(quality: number[]) {
        GServer.request("batchDismissEmployee", { quality }).then(reward => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward }])
            Dispatcher.dispatchEvent(EventName.reInitEmployeeWindow)
        })
    }
    setTeam(uniqueId: number[], teamKey: string) {
        GServer.request("setTeam", { uniqueId, teamKey })
    }
    resetSkill(uniqueId: number, lockIndex: number[]) {
        GServer.request("resetSkill", { uniqueId, lockIndex }).then(skill => {
            WindowHelper.s_instance.openWnd("ResetSkillSuccessWindow", null, [uniqueId, skill]);
            WindowHelper.s_instance.closeWnd(WindowName.ResetSkill);
        })
    }
    resetSkillConfirm() {
        GServer.request("resetSkillConfirm", {}).then(res => {
            WindowHelper.s_instance.closeWnd(WindowName.ResetSkillSuccessWindow)
        })
    }
    resetProperty(uniqueId: number) {
        const before = this.getEmployeeByUniqueId(uniqueId);
        GServer.request("resetProperty", { uniqueId }).then(res => {
            // todo 重置确认窗口
            const after = TSUtil.deepCopy(before);
            after.offset = res.offset
            after.grow = res.grow
            WindowHelper.s_instance.closeWnd(WindowName.ResetProperty, () => {
                WindowHelper.s_instance.openWnd("ResetSuccess", null, [before, after]);
            });
        })
    }
    resetPropertyConfirm() {
        GServer.request("resetPropertyConfirm", {}).then(res => {
            WindowHelper.s_instance.closeWnd(WindowName.ResetSuccess);
        })
    }
    get currentEmployeeMaxLevel(): number { return GModel.mission.levelTbl.LevelMax }

    getPrevEmployee(uniqueId: number): number {
        const employeeList = this.employeeList.map(e => e).sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
        const index = employeeList.findIndex(data => data.uniqueId === uniqueId);
        if (index === 0) {
            return employeeList[employeeList.length - 1].uniqueId;
        } else {
            return employeeList[index - 1].uniqueId;
        }
    }

    getNextEmployee(uniqueId: number): number {
        const employeeList = this.employeeList.map(e => e).sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
        const index = employeeList.findIndex(data => data.uniqueId === uniqueId);
        if (index === employeeList.length - 1) {
            return employeeList[0].uniqueId;
        } else {
            return employeeList[index + 1].uniqueId;
        }
    }

    /** 辅助函数，获取技能Buff */
    getSkillBuff(Type: BuffType, employeeId: number, TargetId: number) {
        let finalBuff = 0;
        const expData = this.getEmployeeByUniqueId(employeeId);
        if (!expData) return 0;
        expData.skills.forEach(skillId => {
            const skillTbl = GTable.getSkillsTblById(skillId);
            if (skillTbl.BuffType[0] === Type && skillTbl.BuffType[1] === TargetId) {
                finalBuff += skillTbl.BuffType[2];
            }
        })
        return finalBuff;
    }

    @message(EventName.refEmployee)
    refEverExistBuff() {
        const getBuff = (type: BuffType) => {
            const buffs: number[] = [];
            this.employeeList.forEach(data => {
                buffs.push(this.getSkillBuff(type, data.uniqueId, 0));
            })
            return Math.max(...buffs);
        }
        this.EverExistBuff[BuffType.EMPLOYEE_POWER_RECOVER] = getBuff(BuffType.EMPLOYEE_POWER_RECOVER);
        this.EverExistBuff[BuffType.MINE_DOUBLE_PROBABILITY] = getBuff(BuffType.MINE_DOUBLE_PROBABILITY);
        this.EverExistBuff[BuffType.ORDER_THROPHY] = getBuff(BuffType.ORDER_THROPHY);
        this.EverExistBuff[BuffType.REDUCE_LUCKY_ITEM_COST] = getBuff(BuffType.REDUCE_LUCKY_ITEM_COST);
        this.EverExistBuff[BuffType.PRODUCE_RANK2_LUCKY_ITEM] = getBuff(BuffType.PRODUCE_RANK2_LUCKY_ITEM);
        this.EverExistBuff[BuffType.BOSS_ORDER_SCALE] = getBuff(BuffType.BOSS_ORDER_SCALE);
    }

    getEverExistBuff(type: BuffType) {
        if (this.EverExistBuff === null) {
            this.EverExistBuff = {}
            this.refEverExistBuff();
        }
        return this.EverExistBuff[type] ? this.EverExistBuff[type] : 0;
    }

    private EverExistBuff: { [type: number]: number } = null

}