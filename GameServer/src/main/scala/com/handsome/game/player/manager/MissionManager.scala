package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo
import com.handsome.common.GameErrorInfo.Mission.{HasNotCompleteAllMission, ReachMaxLevel}
import com.handsome.common.annotation.{Handle, PartialUpdate, Update}
import com.handsome.game.entity.Mission.MissionState
import com.handsome.game.player.data.MissionData
import com.handsome.game.player.{BaseGameData, BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.entity.{Item, Mission, MissionParam}
import com.handsome.game.table.{GIndex, GTable, MissionLvTbl}

import scala.collection.mutable

class MissionManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[MissionData](saveDataJson) {

    override def initData(): Unit = {
        checkMissionInit()
    }
    override def postInit(): Unit = {
        data.mission.foreach(e => e._2.syncProgress(ctx))
        data.achievementMission.syncProgress(ctx)
        data.dailyMission.foreach(_._2.syncProgress(ctx))
    }
    override def dailyRefresh(): Unit = {
        data.dailyMission = MissionData.dailyMission()
    }

    private def checkMissionInit(): Unit = {
        if (data.mission.isEmpty) {
            GIndex.mission.missionTblByLevel.get(data.level) match {
                case Some(tblList) => data.mission = tblList.map(t => (t.id, new Mission(t.id))).toMap
                case None =>
            }
        }
    }

    def updateMissionProgress(demandType: Int, targetId: Int, count: Int): Unit = {
        val param = MissionParam(ctx, demandType, targetId, count)
        val updatedMission = data.mission.filter(e => e._2.addProgress(param))
        val updateAchievementMission = data.achievementMission.addProgress(param)
        val updatedDailyMission = data.dailyMission.filter(_._2.addProgress(param))
        if (updatedMission.nonEmpty) ctx.emit(CachePath.mission, updatedMission.keySet)
        if (updateAchievementMission) ctx.emit(CachePath.achievementMission)
        if (updatedDailyMission.nonEmpty) ctx.emit(CachePath.dailyMission, updatedDailyMission.keySet)
        // 其他任务更新
    }

    def isMissionComplete(id: Int): Boolean = {
        true
    }

    def nextAchievementMission(): Unit = {
        val curIndex = GIndex.mission.achievementMissionIdToIndex(data.achievementMission.id)
        if (GIndex.mission.achievementMissionTblByIndex.contains(curIndex + 1)) {
            val nextTbl = GIndex.mission.achievementMissionTblByIndex(curIndex + 1)
            data.achievementMission = new Mission(nextTbl.id)
            data.achievementMission.syncProgress(ctx)
        }
    }

    @Handle(path = "upgradeLevel")
    def upgradeLevel(): Unit = {
        expect(GIndex.mission.missionLvTblByLevel.contains(data.level + 1), ReachMaxLevel)
        expect(data.mission.forall(_._2.state == Mission.MissionState.HAVE_GET), HasNotCompleteAllMission)
        val nextLvTbl = GIndex.mission.missionLvTblByLevel(data.level + 1)
        ctx.knapsackManager.subItem(Item(2, nextLvTbl.trophyRequire))
        data.level += 1
        data.mission = Map.empty
        checkMissionInit()
        data.mission.foreach(_._2.syncProgress(ctx))
    }

    @Handle(path = "completeMission")
    def completeMission(id: Int): Unit = {
        data.mission.get(id) match {
            case Some(m) => m.obtainReward()
            case None => crash(s"mission not found $id")
        }
    }

    @Handle(path = "completeAchievementMission")
    def completeAchievementMission(): Array[Item] = {
        val reward = data.achievementMission.obtainReward()
        nextAchievementMission()
        reward
    }

    @Handle(path = "completeDailyMission")
    def completeDailyMission(id: Int): Array[Item] = {
        data.dailyMission.get(id) match {
            case Some(m) => m.obtainReward()
            case None => crash(s"daily mission not found $id")
        }
    }
    @Update(path = "level")
    def level: Int = data.level

    def levelTbl: MissionLvTbl = GIndex.mission.missionLvTblByLevel(data.level)

    @PartialUpdate(path = "mission")
    def missionData: Map[Int, Mission] = data.mission
    @PartialUpdate(path = "dailyMission")
    def dailyMissionData: Map[Int, Mission] = data.dailyMission
    @Update(path = "achievementMission")
    def achievementMissionData: Mission = data.achievementMission


}
