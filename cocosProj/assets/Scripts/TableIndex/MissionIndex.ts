import GameDef from "../Config/GameDef";
import { AchievementMissionTbl } from "../tblDataManager/AchievementMissionTbl";
import { MissionLvTbl } from "../tblDataManager/MissionLvTbl";
import { MissionTbl } from "../tblDataManager/MissionTbl";
import { SubAchievementMissionTbl } from "../tblDataManager/SubAchievementMissionTbl";
import ArrayTool from "../Utils/ArrayTool";

export class MissionIndex {

    /** 楼层对应的解锁任务id */
    readonly unlockFloorMission: Map<number, number> = (() => {
        const res = new Map<number, number>();
        const MissionLvTbls: MissionLvTbl[] = ArrayTool.ObjectToArray(GTable.getAllMissionLvTbl());
        MissionLvTbls.forEach(t => res.set(t.UnlockFloor, t.id))
        res.set(2, GameDef.FirstFloorUnlock)
        return res;
    })()

    readonly missionLvTblByLevel: Map<number, MissionLvTbl> = ArrayTool.makeIndexMap(GTable.getAllMissionLvTbl() as any, t => t.Level)
    /** 建筑对应的解锁任务id */
    readonly unlockFacilityMission: Map<number, number> = (() => {
        const MissionTbls: MissionTbl[] = ArrayTool.ObjectToArray(GTable.getAllMissionTbl());
        const MissionLvTbls: MissionLvTbl[] = ArrayTool.ObjectToArray(GTable.getAllMissionLvTbl());
        const AchievementMissionTbls: AchievementMissionTbl[] = ArrayTool.ObjectToArray(GTable.getAllAchievementMissionTbl());
        const SubAchievementMissionTbls: SubAchievementMissionTbl[] = ArrayTool.ObjectToArray(GTable.getAllSubAchievementMissionTbl());
        const res = new Map()
        AchievementMissionTbls.forEach(tbl => {
            if (tbl.RewardFacility[0] > 0) res.set(tbl.RewardFacility[0], tbl.id);
        })
        SubAchievementMissionTbls.forEach(tbl => {
            if (tbl.RewardFacility[0] > 0) res.set(tbl.RewardFacility[0], tbl.id);
        })
        MissionTbls.forEach(tbl => {
            if (tbl.UnlockFacilityId[0] > 0) tbl.UnlockFacilityId.forEach(id => res.set(id, tbl.id))
        })
        MissionLvTbls.forEach(tbl => {
            if (tbl.UnlockFacilityId[0] > 0) tbl.UnlockFacilityId.forEach(id => res.set(id, tbl.id))
        })
        return res
    })();
}