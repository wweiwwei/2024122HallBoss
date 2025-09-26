import { PetRankUpTbl } from "../tblDataManager/PetRankUpTbl"
import { PetSkillTbl } from "../tblDataManager/PetSkillTbl"
import ArrayTool from "../Utils/ArrayTool"

export class PetIndex {

    /** 宠物技能组 key1 技能组code key2 宠物等级 */
    readonly petSkillGroup = (() => {
        const tbls: PetSkillTbl[] = ArrayTool.ObjectToArray(GTable.getAllPetSkillTbl())
        return ArrayTool.makeIndexTable(tbls, t => [t.skillCode, t.petlevel])
    })()

    /** 宠物升星表 key1 宠物id key2 宠物等级 */
    readonly petRankUpCost = (() => {
        const tbls: PetRankUpTbl[] = ArrayTool.ObjectToArray(GTable.getAllPetRankUpTbl())
        return ArrayTool.makeIndexTable(tbls, t => [t.petId, t.rank])
    })()

    /** 每个宠物可以到达的最大星级 */
    readonly maxPetStar = (() => {
        const tbls: PetRankUpTbl[] = ArrayTool.ObjectToArray(GTable.getAllPetRankUpTbl())
        const group = ArrayTool.groupBy(tbls, t => t.petId)
        const res = new Map<number, number>()
        group.forEach((v, k) => {
            res.set(k, v.length)
        })
        return res
    })()

}

