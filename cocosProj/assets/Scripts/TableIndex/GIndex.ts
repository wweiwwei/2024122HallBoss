import { BattleIndex } from "./BattleIndex";
import { BuffIndex } from "./BuffIndex";
import { CollectionIndex } from "./CollectionIndex";
import { CommonConfig, ConfigIndex } from "./ConfigIndex";
import { FacilityIndex } from "./FacilityIndex";
import { MissionIndex } from "./MissionIndex";
import { PetIndex } from "./PetIndex";

export class TableIndex {
    private _config = (() => {
        this.check()
        const c = new ConfigIndex();
        window["GConfig"] = c.config;
        return c
    })()

    private check() {
        const emailAbleIdSet = new Set<number>()
        const list = [
            GTable.getAllMaterialTbl(),
            GTable.getAllTreasureChestTbl(),
            GTable.getAllChargeTbl(),
            GTable.getAllCollectionTbl(),
            GTable.getAllStatueItemTbl(),
            GTable.getAllSeedTbl(),
            GTable.getAllPlantSeedlingTbl(),
            GTable.getAllFlowerTbl(),
            GTable.getAllPetEggsTbl(),
            GTable.getAllPetSeedlingTbl(),
            GTable.getAllPetTbl(),
            GTable.getAllPlantUnlockTbl(),
            GTable.getAllManorMakeFormulaTbl(),
        ]
        list.forEach(m => {
            Object.keys(m).forEach(k => {
                if (emailAbleIdSet.has(Number(k))) {
                    throw `邮件发送奖励的id存在冲突 ${k}已存在`
                }
                emailAbleIdSet.add(Number(k))
            })
        })
    }

    battle = new BattleIndex();
    facility = new FacilityIndex();
    mission = new MissionIndex();
    collection = new CollectionIndex();
    buff = new BuffIndex();
    pet = new PetIndex();

}

declare global {
    /** 表格索引 */
    const GIndex: TableIndex
    /** 游戏配置 */
    const GConfig: CommonConfig
}

