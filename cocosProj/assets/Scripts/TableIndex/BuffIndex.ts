import { BuffParam, parseBuffFormula } from "../Helper/BuffHelper";
import { BuffConfigTbl } from "../tblDataManager/BuffConfigTbl";
import { CollectionBuffTbl } from "../tblDataManager/CollectionBuffTbl";
import { CumulativeRechargeTbl } from "../tblDataManager/CumulativeRechargeTbl";
import { EmployeePropertyEffectTbl } from "../tblDataManager/EmployeePropertyEffectTbl";
import { MissionTbl } from "../tblDataManager/MissionTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool, { FormulaAst } from "../Utils/CalculateTool";
import Table from "../Utils/Table";

export class BuffIndex {

    readonly missionTblByBuffType: Table<number, number, MissionTbl[]> = (() => {
        const res = new Table<number, number, MissionTbl[]>()
        const MissionTbls: MissionTbl[] = ArrayTool.ObjectToArray(GTable.getAllMissionTbl());
        MissionTbls.forEach(t => {
            if (t.BuffReward.length === 3) {
                const arr = res.get(t.BuffReward[0], t.BuffReward[1])
                if (arr) {
                    arr.push(t)
                } else {
                    res.put(t.BuffReward[0], t.BuffReward[1], [t])
                }
            }
        })
        return res
    })()

    readonly collectionIdByBuffType: Map<number, number[]> = (() => {
        const res = new Map<number, number[]>()
        const add = (buffSeq: number[], tblId: number) => {
            const arr = res.get(buffSeq[0])
            if (arr) {
                if (!arr.includes(tblId)) arr.push(tblId)
            } else {
                res.set(buffSeq[0], [tblId])
            }
        }
        const buffTbl: CollectionBuffTbl[] = ArrayTool.ObjectToArray(GTable.getAllCollectionBuffTbl())
        buffTbl.forEach(t => {
            if (t.Buff1.length === 3) add(t.Buff1, t.CollectionId)
            if (t.Buff2.length === 3) add(t.Buff2, t.CollectionId)
            if (t.Buff3.length === 3) add(t.Buff3, t.CollectionId)
        })
        return res
    })()

    readonly buffFormula: Map<number, FormulaAst<BuffParam>> = (() => {
        const buffConfigTbls: BuffConfigTbl[] = ArrayTool.ObjectToArray(GTable.getAllBuffConfigTbl())
        const map = new Map<number, FormulaAst<BuffParam>>()
        buffConfigTbls.forEach(t => {
            map.set(t.buffType, parseBuffFormula(t.config))
        })
        return map
    })()

    readonly raceBuffFormula: Map<number, FormulaAst<BuffParam>> = (() => {
        const buffConfigTbls: BuffConfigTbl[] = ArrayTool.ObjectToArray(GTable.getAllBuffConfigTbl())
        const map = new Map<number, FormulaAst<BuffParam>>()
        buffConfigTbls.forEach(t => {
            map.set(t.buffType, parseBuffFormula(t.raceConfig))
        })
        return map
    })()

    readonly propertyEffectByBuffType: Map<number, number[]> = (() => {
        const tbls: EmployeePropertyEffectTbl[] = ArrayTool.ObjectToArray(GTable.getAllEmployeePropertyEffectTbl())
        const sorted = tbls.sort((a, b) => a.section - b.section)
        const t = [27, 13, 28, 19, 16, 17, 2, 3, 30]
        const b = t.map(i => {
            switch (i) {
                case 27: return sorted.map(x => x.facilityCapacity)
                case 13: return sorted.map(x => x.exploreProduce)
                case 28: return sorted.map(x => x.facilityCrit)
                case 19: return sorted.map(x => x.makeCrit)
                case 16: return sorted.map(x => x.exploreProbability)
                case 17: return sorted.map(x => x.exploreProbability)
                case 2: return sorted.map(x => x.facilityTimeReduce)
                case 3: return sorted.map(x => x.makeTimeReduce)
                case 30: return sorted.map(x => x.exploreTimeReduce)
            }
        })
        const res = new Map<number, number[]>()
        t.forEach((x, i) => {
            res.set(x, b[i])
        })
        return res
    })()

    readonly propertySection: number[] = (() => {
        const tbls: EmployeePropertyEffectTbl[] = ArrayTool.ObjectToArray(GTable.getAllEmployeePropertyEffectTbl())
        const sorted = tbls.sort((a, b) => a.section - b.section).map(x => x.section)
        sorted.push(999999)
        return sorted
    })()

    readonly cumulativeRechargeTblByBuffType: Map<number, CumulativeRechargeTbl[]> = (() => {
        const tbls: CumulativeRechargeTbl[] = ArrayTool.ObjectToArray(GTable.getAllCumulativeRechargeTbl())
        return ArrayTool.groupBy(tbls.filter(x => x.Skills.length === 3), x => x.Skills[0])
    })()

    readonly finalDataTypeMap: Map<number, string> = (() => {
        const res = new Map<number, string>()
        const buffConfigTbls: BuffConfigTbl[] = ArrayTool.ObjectToArray(GTable.getAllBuffConfigTbl())
        buffConfigTbls.forEach(t => {
            res.set(t.buffType, t.finalType)
        })
        return res
    })()

    readonly employeeEverExistSkillBuffType: number[] = (() => {
        const res = new Set<number>()
        this.buffFormula.forEach((v, k) => {
            if (CalculateTool.containKey(v, "ee")) res.add(k)
        })
        return Array.from(res)
    })()

}