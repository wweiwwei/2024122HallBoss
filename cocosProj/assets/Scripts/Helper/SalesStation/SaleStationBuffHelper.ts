import EmployeeManager, { EmployeeExp } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import SalesStationManager from "../../DataManager/SalesStationManager";
import CalculateTool from "../../Utils/CalculateTool";
import BuffHelper from "../BuffHelper";
import SalesStationConfigHelper from "./SalesStationConfigHelper";

export default class SaleStationBuffHelper {

    private static getBuffWithArray(buffType: SalesStationBuffType, buffArray: number[]): number {
        for (let i = 0; i < buffArray.length; i += 2) {
            if (buffArray[i] === buffType) return buffArray[i + 1];
        }
        return 0;
    }

    // 根据buff类型获取人事和人事科技Buff
    private static getBuffByType(type: SalesStationBuffType): number {
        const buffCheck = SalesStationConfigHelper.s_instance.getJobIdsAndTechIdsByBuffType(type);
        let finalBuff = 0;
        // 人事Buff
        buffCheck.jobTypes.forEach(jobType => {
            const jobData = SalesStationManager.s_instance.getJobData();
            const employeeUniqueId = jobData[jobType];
            if (employeeUniqueId > -1) {
                const jobTbl = SalesStationConfigHelper.s_instance.getJobTblByType(jobType);
                const exp = EmployeeManager.s_instance.getEmployeeExpDataById(employeeUniqueId);
                const p = exp.getAttr().finalProperty;
                const totalProperty = p.strength + p.wit + p.speed;
                if (totalProperty >= jobTbl.propertyRequire) {
                    // 达到任命buff的最低标准，可以获得buff
                    finalBuff += this.getBuffWithArray(type, jobTbl.jobBuff);
                }
                const buffScale = Math.floor(totalProperty / jobTbl.propertyStep);
                finalBuff += this.getBuffWithArray(type, jobTbl.propertyBuff) * buffScale;
            }
        })
        // 人事科技Buff
        buffCheck.techIds.forEach(techId => {
            const techLv = SalesStationManager.s_instance.getTechLv(techId);
            if (techId > 0) {
                const techBuffTbl = SalesStationConfigHelper.s_instance.getTechBuffTblByIdAndLv(techId, techLv);
                finalBuff += this.getBuffWithArray(type, techBuffTbl.techBuff);
            }
        })
        return finalBuff;
    }

    /** 获取自定义套餐数量 目前最多只有1 */
    static getExtraDIYComboCount(): number {
        return this.getBuffByType(SalesStationBuffType.Extra_Shelves);
    }

    /** 获取可解锁货架数量 */
    static getUnlockableShelvesCount(): number {
        return 1 + this.getBuffByType(SalesStationBuffType.Unlockable_Shelves);
    }

    /** 获取顾客来店的间隔时间（毫秒）*/
    static getCustomerInterval(): number {
        const baseInterval = GConfig.saleStation.initialCustomerInterval;
        return baseInterval - this.getBuffByType(SalesStationBuffType.Customer_Interval_Reduce) - BuffHelper.getSaleStationCustonIntervalBuff();
    }

    /** 获取可以加入到套餐的菜品列表 */
    static getComboAvailableFormula(): number[] {
        const formulaUnlockMap = SalesStationConfigHelper.s_instance.getFormulaUnlockMap();
        const techLvData = SalesStationManager.s_instance.getAllTechData();
        const formulaIds = Object.keys(techLvData)
            .map(key => {
                const techId = Number(key);
                const lv = techLvData[techId];
                return formulaUnlockMap[techId][lv];
            })
            .filter(v => v)
            .reduce((acc, cur) => acc.concat(cur), []);
        const initialAvailableComboFormula = GConfig.saleStation.initialAvailableComboFormula;
        return formulaIds.concat(initialAvailableComboFormula);
    }

    /** 获取可用的套餐列表 */
    static getAvailableCombo(): number[] {
        const comboUnlockMap = SalesStationConfigHelper.s_instance.getFormulaUnlockMap();
        const techLvData = SalesStationManager.s_instance.getAllTechData();
        const comboIds = Object.keys(techLvData)
            .map(key => {
                const techId = Number(key);
                const lv = techLvData[techId];
                return comboUnlockMap[techId][lv];
            })
            .filter(v => v)
            .reduce((acc, cur) => acc.concat(cur), []);
        return comboIds;
    }

    /**
    * 获取套餐的等级上限
    * 
    */
    static getComboLvLimit(): number {
        const limitMap = SalesStationConfigHelper.s_instance.getComboLvLimitMap();
        const initialComboLvLimit = GConfig.saleStation.initialComboLvLimit;
        const limit = Object.keys(limitMap).map(key => {
            const techId = Number(key);
            const techLv = SalesStationManager.s_instance.getTechLv(techId);
            return limitMap[techId][techLv];
        }).filter(v => v > 0);
        limit.push(initialComboLvLimit);
        return Math.max(...limit);
    }

    /** 获取收银所需时间（毫秒）*/
    static getCashierTimeCost(): number {
        const baseTimeCost = GConfig.saleStation.initialCashierTimeCost;
        return baseTimeCost - this.getBuffByType(SalesStationBuffType.Cachier_Time_Cost_Reduce);
    }

    /** 获取收银员上限 */
    static getCashierLimit(): number {
        return 1 + this.getBuffByType(SalesStationBuffType.Cachier_Limit);
    }

    /** 获取货架存储上限 */
    static getShelvesStorageLimit(): number {
        const baseStorage = GConfig.saleStation.initialStorageLimit;
        return baseStorage + this.getBuffByType(SalesStationBuffType.Shelves_Storage_Limit);
    }

    /** 一次最多生成多少顾客 */
    static getCustomGenerateMaxCount(): number {
        return 1 + this.getBuffByType(SalesStationBuffType.CustomGenerate_MaxCount);
    }

    /** 传入菜品组合，返回当前组合可以享受到的金币和奖杯加成，返回的数据为倍率，例如返回1.5，代表当前获取倍率为1.5倍 */
    static getCoinBuffAndTrophyBuff(formulaIds: number[]): {
        coinBuff: number,
        trophyBuff: number,
    } {
        let finalCoinBuff = 10000;
        let finalTrophyBuff = 10000;
        console.log("test- formulaIds =", formulaIds)
        const matchCombo = SalesStationManager.s_instance.getMatchCombo(formulaIds);
        // console.log("this.getBuffByType(SalesStationBuffType.Coin); =", this.getBuffByType(SalesStationBuffType.Coin))
        // console.log("this.getBuffByType(SalesStationBuffType.Trophy); =", this.getBuffByType(SalesStationBuffType.Trophy))
        finalCoinBuff += this.getBuffByType(SalesStationBuffType.Coin);
        finalTrophyBuff += this.getBuffByType(SalesStationBuffType.Trophy);
        // console.log("test- finalCoinBuff =", finalCoinBuff)
        // console.log("test- matchCombo =", matchCombo)
        // if (!matchCombo) return { coinBuff: finalCoinBuff / 10000, trophyBuff: finalTrophyBuff / 10000 };
        if (!matchCombo) return { coinBuff: 1, trophyBuff: 1 }
        if (formulaIds[0] <= 0 || formulaIds[1] <= 0 || formulaIds[2] <= 0) return { coinBuff: 1, trophyBuff: 1 }

        const comboLv = SalesStationManager.s_instance.getComboData(matchCombo);
        const comboTbl = GameDataManager.s_instance.getConfigPool().getSaleStationComboTblById(matchCombo);
        const comboEnforceBuff = this.getBuffByType(SalesStationBuffType.Combo_Buff_Enforce);
        // console.log("test- comboEnforceBuff =", comboEnforceBuff)
        if (comboTbl.coinBuff !== "-1") {
            const baseComboBuff = CalculateTool.eval(comboTbl.coinBuff.replace("lv", comboLv.lv.toString()));
            finalCoinBuff += baseComboBuff + comboEnforceBuff;
        }
        if (comboTbl.trophyBuff !== "-1") {
            const baseComboBuff = CalculateTool.eval(comboTbl.trophyBuff.replace("lv", comboLv.lv.toString()));
            finalTrophyBuff += baseComboBuff + comboEnforceBuff;
        }
        return { coinBuff: finalCoinBuff / 10000, trophyBuff: finalTrophyBuff / 10000 };
    }

    /** 获取套餐升级经验需求 */
    static getComboExpRequire(comboId: number, lv: number) {
        const comboTbl = GameDataManager.s_instance.getConfigPool().getSaleStationComboTblById(comboId);
        return CalculateTool.eval(comboTbl.expRequire.replace("lv", lv.toString()));
    }

    private static buffArrayToBuffText(buffArray: number[]): string[] {
        let res: string[] = [];
        const addOutLine = (str: string) => `<outline color=#000000 width=3>${str}</outline>`;
        const setColor = (str: string) => `<color=#9fda69 > ${str} < /color>`;
        for (let i = 0; i < buffArray.length; i += 2) {
            const buffType = buffArray[i];
            const buffValue = buffArray[i + 1];
            const buffTbl = SalesStationConfigHelper.s_instance.getBuffTblByType(buffType);
            if (buffTbl) {
                switch (buffTbl.valueType) {
                    case 1:
                        res.push(addOutLine(LanguageTool.paramAppend(buffTbl.buffText, [setColor(buffValue.toString())])));
                        break;
                    case 2:
                        res.push(addOutLine(LanguageTool.paramAppend(buffTbl.buffText, [setColor((buffValue / 100) + "%")])));
                        break;
                    case 3:
                        res.push(addOutLine(LanguageTool.paramAppend(buffTbl.buffText, [setColor((buffValue / 1000).toString())])));
                        break;
                }
            }
        }
        return res.map(s => LanguageTool.setLabelString(s));
    }

    /** 获取人事任命后的buff文本 */
    static getEmployeeBuffText(jobType: number, exp: EmployeeExp): string {
        const attr = exp.getAttr().finalProperty;
        const totalProperty = attr.strength + attr.wit + attr.speed;
        const jobTbl = SalesStationConfigHelper.s_instance.getJobTblByType(jobType);
        let res = "";
        if (jobTbl.propertyBuff[0] > 0) {
            const scale = Math.floor(totalProperty / jobTbl.propertyStep);
            const buffArray = jobTbl.propertyBuff.map((v, i) => i % 2 === 1 ? v * scale : v);
            res += this.buffArrayToBuffText(buffArray).join("\n");
        }
        if (jobTbl.jobBuff[0] > 0) {
            if (totalProperty >= jobTbl.propertyRequire) {
                res += this.buffArrayToBuffText(jobTbl.jobBuff).join("\n");
            } else {
                res += "<outline color=#000000 width=3>" + LanguageTool.setLabelString(LanguageTool.paramAppend("gkey_5822", [jobTbl.propertyRequire.toString()])) + "</outline>\n" + this.buffArrayToBuffText(jobTbl.jobBuff).join("\n");
            }
        }
        return res;
    }
}

enum SalesStationBuffType {
    Extra_Shelves = 1, // 额外货架数量
    Combo_Buff_Enforce = 2, // 套餐buff加强 
    Customer_Interval_Reduce = 3, // 顾客间隔减少
    Cachier_Time_Cost_Reduce = 4, // 收银时间减少
    Unlockable_Shelves = 5, // 可解锁货架数量
    Cachier_Limit = 6, // 收银员上限
    Shelves_Storage_Limit = 7, // 货架存储上限
    Coin = 8, // 金币加成
    Trophy = 9, // 奖杯加成
    CustomGenerate_MaxCount = 10,//一次最多刷新的顾客数
}