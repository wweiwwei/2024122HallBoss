import GameDataManager from "../../DataManager/GameDataManager";
import { SaleStationBuffTbl } from "../../tblDataManager/SaleStationBuffTbl";
import { SaleStationJobTbl } from "../../tblDataManager/SaleStationJobTbl";
import { SaleStationTechBuffTbl } from "../../tblDataManager/SaleStationTechBuffTbl";
import { SaleStationTechTbl } from "../../tblDataManager/SaleStationTechTbl";
import ArrayTool from "../../Utils/ArrayTool";

export default class SalesStationConfigHelper {

    private static _instance: SalesStationConfigHelper;
    public static get s_instance(): SalesStationConfigHelper {
        if (!SalesStationConfigHelper._instance) {
            SalesStationConfigHelper._instance = new SalesStationConfigHelper();
        }
        return SalesStationConfigHelper._instance;
    }

    private buffTblByType: { [type: number]: SaleStationBuffTbl } = {};
    private techBuffTbls: { [techId: number]: SaleStationTechBuffTbl[] } = {};
    private jobTblByType: { [type: number]: SaleStationJobTbl } = {};
    private techTbls: { [jobType: number]: SaleStationTechTbl[] } = {};
    private buffCheckMap: {
        [type: number]: {
            jobTypes: number[];
            techIds: number[];
        }
    } = {};  // 查询该类型的Buff在哪些人事任命以及科技加成
    private comboUnlock: {
        [techId: number]: {
            [lv: number]: number[]
        }
    } = {}; // 各科技等级解锁的套餐
    private formulaUnlock: {
        [techId: number]: {
            [lv: number]: number[]
        }
    } = {}; // 各科技等级解锁的菜品id
    private comboLvLimit: {
        [techId: number]: {
            [lv: number]: number;
        }
    } = {}; // 套餐等级上限解锁

    constructor() {
        const buffTbls: SaleStationBuffTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSaleStationBuffTbl());
        buffTbls.forEach(t => this.buffTblByType[t.buffType] = t);
        const techTbls: SaleStationTechTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSaleStationTechTbl());
        techTbls.forEach(t => {
            if (!this.techTbls[t.jobType]) {
                this.techTbls[t.jobType] = [];
            }
            this.techTbls[t.jobType].push(t);
        });
        const techBuffTbls: SaleStationTechBuffTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSaleStationTechBuffTbl());
        techBuffTbls.forEach(t => {
            if (!this.techBuffTbls[t.techId]) {
                this.techBuffTbls[t.techId] = [];
            }
            this.techBuffTbls[t.techId][t.techLv] = t;
        });
        const jobTbls: SaleStationJobTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSaleStationJobTbl());
        jobTbls.forEach(t => this.jobTblByType[t.jobType] = t);

        // 构建Buff查询表
        const checkBuff = (buffType: number, buffArray: number[]) => {
            for (let i = 0; i < buffArray.length; i += 2) {
                if (buffArray[i] === buffType) return true;
            }
            return false;
        }
        buffTbls.forEach(t => {
            const data = {
                jobTypes: [],
                techIds: [],
            }
            jobTbls.forEach(jobTbl => {
                if (checkBuff(t.buffType, jobTbl.jobBuff) || checkBuff(t.buffType, jobTbl.propertyBuff)) {
                    data.jobTypes.push(jobTbl.jobType);
                }
            })
            const techIdSet = new Set<number>();
            techBuffTbls.forEach(techBuffTbl => {
                if (checkBuff(t.buffType, techBuffTbl.techBuff)) {
                    techIdSet.add(techBuffTbl.techId);
                }
            })
            data.techIds = Array.from(techIdSet);
            this.buffCheckMap[t.buffType] = data;
        })
        // 初始化套餐解锁表
        techBuffTbls.forEach(t => {
            if (!this.comboUnlock[t.techId]) {
                this.comboUnlock[t.techId] = {};
            }
            const res: number[] = [];
            this.techBuffTbls[t.techId].forEach(tbl => {
                if (tbl && tbl.techLv <= t.techLv && tbl.unlockCombo > 0) {
                    res.push(tbl.unlockCombo);
                }
            })
            this.comboUnlock[t.techId][t.techLv] = res;
        })
        // 初始化套餐菜谱解锁表
        techBuffTbls.forEach(t => {
            if (!this.formulaUnlock[t.techId]) {
                this.formulaUnlock[t.techId] = {};
            }
            const res: number[] = [];
            this.techBuffTbls[t.techId].forEach(tbl => {
                if (tbl && tbl.techLv <= t.techLv && tbl.unlockFormulaInCombo[0] > 0) {
                    tbl.unlockFormulaInCombo.forEach(fId => res.push(fId));
                }
            })
            this.formulaUnlock[t.techId][t.techLv] = res;
        })
        techBuffTbls.forEach(t => {
            if (t.unlockComboLvLimit > 0) {
                if (!this.comboLvLimit[t.techId]) {
                    this.comboLvLimit[t.techId] = {};
                }
                this.comboLvLimit[t.techId][t.techLv] = t.unlockComboLvLimit;
            }
        })
    }

    getBuffTblByType(type: number): SaleStationBuffTbl {
        return this.buffTblByType[type];
    }

    getTechBuffTblByIdAndLv(id: number, lv: number): SaleStationTechBuffTbl {
        return this.techBuffTbls[id][lv];
    }

    getTechMaxLv(id: number) {
        return Math.max(...this.techBuffTbls[id].map(tbl => tbl.techLv));
    }

    getJobTblByType(type: number) {
        return this.jobTblByType[type];
    }

    getTechTblByType(type: number) {
        return this.techTbls[type];
    }

    getJobIdsAndTechIdsByBuffType(buffType: number) {
        return this.buffCheckMap[buffType];
    }

    getComboLvLimitMap() {
        return this.comboLvLimit;
    }

    getComboUnlockMap() {
        return this.comboUnlock;
    }

    getFormulaUnlockMap() {
        return this.formulaUnlock;
    }

}