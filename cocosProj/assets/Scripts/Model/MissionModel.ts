import { MissionLvTbl } from "../tblDataManager/MissionLvTbl"

export class MissionModel {

    isMissionComplete(id: number): boolean {
        return true
    }
    checkSystemOpen(id: number): boolean {
        return this.isMissionComplete(GTable.getSystemUnlockTblById(id).MissionId[0])
    }
    get level(): number { return GServer.cache.level }
    get levelTbl(): MissionLvTbl { return GIndex.mission.missionLvTblByLevel.get(this.level) }

}