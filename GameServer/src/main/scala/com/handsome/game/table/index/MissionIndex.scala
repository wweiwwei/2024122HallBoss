package com.handsome.game.table.index

import com.handsome.game.table._

import scala.collection.mutable.ArrayBuffer

private[table] object MissionIndex extends BaseIndex {
    /** 所有任务表的Map */
    val allMissionTblMap: Map[Int, BaseMissionTbl] =
        GTable.missionTblMap
            .concat(GTable.achievementMissionTblMap)
            .concat(GTable.subAchievementMissionTblMap)
            .concat(GTable.dailyMissionTblMap)
            .concat(GTable.newYearMissionTblMap)
            .concat(GTable.newbieTaskTblMap)
            .concat(GTable.newPlayerSevenDayMissionTblMap)
            .concat(GTable.banquetTaskTblMap)
    val missionTblByLevel: Map[Int, Seq[MissionTbl]] = GTable.missionTblList.groupBy(_.level)
    val missionLvTblByLevel: Map[Int, MissionLvTbl] = makeIndexMap(GTable.missionLvTblList, (t: MissionLvTbl) => t.level)
    val achievementMissionIdToIndex: Map[Int, Int] = {
        val insertMap = GTable.subAchievementMissionTblList.map(t => (t.insertAfter, t.id)).toMap
        val res: ArrayBuffer[Int] = ArrayBuffer()
        GTable.achievementMissionTblList.foreach(t => {
            res.addOne(t.id)
            var nextId = t.id
            while (insertMap.contains(nextId)) {
                nextId = insertMap(nextId)
                res.addOne(nextId)
            }
        })
        res.zipWithIndex.toMap
    }
    val achievementMissionTblByIndex: Map[Int, BaseMissionTbl] = achievementMissionIdToIndex.map(e => (e._2, allMissionTblMap(e._1)))
}
