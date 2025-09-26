package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.entity.Mission
import com.handsome.game.player.BaseGameData
import com.handsome.game.table.{GIndex, GTable}

class MissionData extends BaseGameData {
    var level: Int = 0
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Mission])
    var mission: Map[Int, Mission] = Map.empty
    var achievementMission: Mission = MissionData.firstAchievementMission()
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Mission])
    var dailyMission: Map[Int, Mission] = MissionData.dailyMission()
}

object MissionData {

    private def firstAchievementMission() = new Mission(GIndex.mission.achievementMissionTblByIndex(0).id)
    def dailyMission(): Map[Int, Mission] = GTable.dailyMissionTblList.map(t => (t.id, new Mission(t.id))).toMap
}


