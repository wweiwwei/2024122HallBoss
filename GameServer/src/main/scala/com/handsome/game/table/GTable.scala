
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.table
import com.handsome.game.util.JsonUtil

import scala.io.Source

object GTable {

    private val json = {
        val fileSource = Source.fromFile("src/main/resources/table/table.json")
        val str = fileSource.mkString
        fileSource.close()
		JsonUtil.parseJsonNode(str)
    }
    
	val areanaDailyRewardTblList:Seq[AreanaDailyRewardTbl] = json.get("AreanaDailyRewardTbl").asText().split("\n").map(row=>AreanaDailyRewardTbl(row))
	val areanaDailyRewardTblMap:Map[Int,AreanaDailyRewardTbl] = json.get("AreanaDailyRewardTbl").asText().split("\n").map(row=>{val tbl = AreanaDailyRewardTbl(row);(tbl.id,tbl)}).toMap
	val areanaRankRewardTblList:Seq[AreanaRankRewardTbl] = json.get("AreanaRankRewardTbl").asText().split("\n").map(row=>AreanaRankRewardTbl(row))
	val areanaRankRewardTblMap:Map[Int,AreanaRankRewardTbl] = json.get("AreanaRankRewardTbl").asText().split("\n").map(row=>{val tbl = AreanaRankRewardTbl(row);(tbl.id,tbl)}).toMap
	val areanaShopTblList:Seq[AreanaShopTbl] = json.get("AreanaShopTbl").asText().split("\n").map(row=>AreanaShopTbl(row))
	val areanaShopTblMap:Map[Int,AreanaShopTbl] = json.get("AreanaShopTbl").asText().split("\n").map(row=>{val tbl = AreanaShopTbl(row);(tbl.id,tbl)}).toMap
	val arenaPointRewardTblList:Seq[ArenaPointRewardTbl] = json.get("ArenaPointRewardTbl").asText().split("\n").map(row=>ArenaPointRewardTbl(row))
	val arenaPointRewardTblMap:Map[Int,ArenaPointRewardTbl] = json.get("ArenaPointRewardTbl").asText().split("\n").map(row=>{val tbl = ArenaPointRewardTbl(row);(tbl.id,tbl)}).toMap
	val arenaDailyPointRewardTblList:Seq[ArenaDailyPointRewardTbl] = json.get("ArenaDailyPointRewardTbl").asText().split("\n").map(row=>ArenaDailyPointRewardTbl(row))
	val arenaDailyPointRewardTblMap:Map[Int,ArenaDailyPointRewardTbl] = json.get("ArenaDailyPointRewardTbl").asText().split("\n").map(row=>{val tbl = ArenaDailyPointRewardTbl(row);(tbl.id,tbl)}).toMap
	val peakArenaRewardTblList:Seq[PeakArenaRewardTbl] = json.get("PeakArenaRewardTbl").asText().split("\n").map(row=>PeakArenaRewardTbl(row))
	val peakArenaRewardTblMap:Map[Int,PeakArenaRewardTbl] = json.get("PeakArenaRewardTbl").asText().split("\n").map(row=>{val tbl = PeakArenaRewardTbl(row);(tbl.id,tbl)}).toMap
	val banquetLvRewardTblList:Seq[BanquetLvRewardTbl] = json.get("BanquetLvRewardTbl").asText().split("\n").map(row=>BanquetLvRewardTbl(row))
	val banquetLvRewardTblMap:Map[Int,BanquetLvRewardTbl] = json.get("BanquetLvRewardTbl").asText().split("\n").map(row=>{val tbl = BanquetLvRewardTbl(row);(tbl.id,tbl)}).toMap
	val banquetRankRewardTblList:Seq[BanquetRankRewardTbl] = json.get("BanquetRankRewardTbl").asText().split("\n").map(row=>BanquetRankRewardTbl(row))
	val banquetRankRewardTblMap:Map[Int,BanquetRankRewardTbl] = json.get("BanquetRankRewardTbl").asText().split("\n").map(row=>{val tbl = BanquetRankRewardTbl(row);(tbl.id,tbl)}).toMap
	val banquetShopTblList:Seq[BanquetShopTbl] = json.get("BanquetShopTbl").asText().split("\n").map(row=>BanquetShopTbl(row))
	val banquetShopTblMap:Map[Int,BanquetShopTbl] = json.get("BanquetShopTbl").asText().split("\n").map(row=>{val tbl = BanquetShopTbl(row);(tbl.id,tbl)}).toMap
	val banquetTaskTblList:Seq[BanquetTaskTbl] = json.get("BanquetTaskTbl").asText().split("\n").map(row=>BanquetTaskTbl(row))
	val banquetTaskTblMap:Map[Int,BanquetTaskTbl] = json.get("BanquetTaskTbl").asText().split("\n").map(row=>{val tbl = BanquetTaskTbl(row);(tbl.id,tbl)}).toMap
	val battleSkillTblList:Seq[BattleSkillTbl] = json.get("BattleSkillTbl").asText().split("\n").map(row=>BattleSkillTbl(row))
	val battleSkillTblMap:Map[Int,BattleSkillTbl] = json.get("BattleSkillTbl").asText().split("\n").map(row=>{val tbl = BattleSkillTbl(row);(tbl.id,tbl)}).toMap
	val challengeHangupTblList:Seq[ChallengeHangupTbl] = json.get("ChallengeHangupTbl").asText().split("\n").map(row=>ChallengeHangupTbl(row))
	val challengeHangupTblMap:Map[Int,ChallengeHangupTbl] = json.get("ChallengeHangupTbl").asText().split("\n").map(row=>{val tbl = ChallengeHangupTbl(row);(tbl.id,tbl)}).toMap
	val chargeTblList:Seq[ChargeTbl] = json.get("ChargeTbl").asText().split("\n").map(row=>ChargeTbl(row))
	val chargeTblMap:Map[Int,ChargeTbl] = json.get("ChargeTbl").asText().split("\n").map(row=>{val tbl = ChargeTbl(row);(tbl.id,tbl)}).toMap
	val collectionTblList:Seq[CollectionTbl] = json.get("CollectionTbl").asText().split("\n").map(row=>CollectionTbl(row))
	val collectionTblMap:Map[Int,CollectionTbl] = json.get("CollectionTbl").asText().split("\n").map(row=>{val tbl = CollectionTbl(row);(tbl.id,tbl)}).toMap
	val collectionBuffTblList:Seq[CollectionBuffTbl] = json.get("CollectionBuffTbl").asText().split("\n").map(row=>CollectionBuffTbl(row))
	val collectionBuffTblMap:Map[Int,CollectionBuffTbl] = json.get("CollectionBuffTbl").asText().split("\n").map(row=>{val tbl = CollectionBuffTbl(row);(tbl.id,tbl)}).toMap
	val collectionExpTblList:Seq[CollectionExpTbl] = json.get("CollectionExpTbl").asText().split("\n").map(row=>CollectionExpTbl(row))
	val collectionExpTblMap:Map[Int,CollectionExpTbl] = json.get("CollectionExpTbl").asText().split("\n").map(row=>{val tbl = CollectionExpTbl(row);(tbl.id,tbl)}).toMap
	val configTblList:Seq[ConfigTbl] = json.get("ConfigTbl").asText().split("\n").map(row=>ConfigTbl(row))
	val configTblMap:Map[Int,ConfigTbl] = json.get("ConfigTbl").asText().split("\n").map(row=>{val tbl = ConfigTbl(row);(tbl.id,tbl)}).toMap
	val gameConfigTblList:Seq[GameConfigTbl] = json.get("GameConfigTbl").asText().split("\n").map(row=>GameConfigTbl(row))
	val gameConfigTblMap:Map[Int,GameConfigTbl] = json.get("GameConfigTbl").asText().split("\n").map(row=>{val tbl = GameConfigTbl(row);(tbl.id,tbl)}).toMap
	val buffConfigTblList:Seq[BuffConfigTbl] = json.get("BuffConfigTbl").asText().split("\n").map(row=>BuffConfigTbl(row))
	val buffConfigTblMap:Map[Int,BuffConfigTbl] = json.get("BuffConfigTbl").asText().split("\n").map(row=>{val tbl = BuffConfigTbl(row);(tbl.id,tbl)}).toMap
	val cumulativeRechargeTblList:Seq[CumulativeRechargeTbl] = json.get("CumulativeRechargeTbl").asText().split("\n").map(row=>CumulativeRechargeTbl(row))
	val cumulativeRechargeTblMap:Map[Int,CumulativeRechargeTbl] = json.get("CumulativeRechargeTbl").asText().split("\n").map(row=>{val tbl = CumulativeRechargeTbl(row);(tbl.id,tbl)}).toMap
	val activityGatherTblList:Seq[ActivityGatherTbl] = json.get("ActivityGatherTbl").asText().split("\n").map(row=>ActivityGatherTbl(row))
	val activityGatherTblMap:Map[Int,ActivityGatherTbl] = json.get("ActivityGatherTbl").asText().split("\n").map(row=>{val tbl = ActivityGatherTbl(row);(tbl.id,tbl)}).toMap
	val activityGatherFreeTblList:Seq[ActivityGatherFreeTbl] = json.get("ActivityGatherFreeTbl").asText().split("\n").map(row=>ActivityGatherFreeTbl(row))
	val activityGatherFreeTblMap:Map[Int,ActivityGatherFreeTbl] = json.get("ActivityGatherFreeTbl").asText().split("\n").map(row=>{val tbl = ActivityGatherFreeTbl(row);(tbl.id,tbl)}).toMap
	val newActivityTblList:Seq[NewActivityTbl] = json.get("NewActivityTbl").asText().split("\n").map(row=>NewActivityTbl(row))
	val newActivityTblMap:Map[Int,NewActivityTbl] = json.get("NewActivityTbl").asText().split("\n").map(row=>{val tbl = NewActivityTbl(row);(tbl.id,tbl)}).toMap
	val employeeTblList:Seq[EmployeeTbl] = json.get("EmployeeTbl").asText().split("\n").map(row=>EmployeeTbl(row))
	val employeeTblMap:Map[Int,EmployeeTbl] = json.get("EmployeeTbl").asText().split("\n").map(row=>{val tbl = EmployeeTbl(row);(tbl.id,tbl)}).toMap
	val skillsTblList:Seq[SkillsTbl] = json.get("SkillsTbl").asText().split("\n").map(row=>SkillsTbl(row))
	val skillsTblMap:Map[Int,SkillsTbl] = json.get("SkillsTbl").asText().split("\n").map(row=>{val tbl = SkillsTbl(row);(tbl.id,tbl)}).toMap
	val employeeExpTblList:Seq[EmployeeExpTbl] = json.get("EmployeeExpTbl").asText().split("\n").map(row=>EmployeeExpTbl(row))
	val employeeExpTblMap:Map[Int,EmployeeExpTbl] = json.get("EmployeeExpTbl").asText().split("\n").map(row=>{val tbl = EmployeeExpTbl(row);(tbl.id,tbl)}).toMap
	val employeePrefixTblList:Seq[EmployeePrefixTbl] = json.get("EmployeePrefixTbl").asText().split("\n").map(row=>EmployeePrefixTbl(row))
	val employeePrefixTblMap:Map[Int,EmployeePrefixTbl] = json.get("EmployeePrefixTbl").asText().split("\n").map(row=>{val tbl = EmployeePrefixTbl(row);(tbl.id,tbl)}).toMap
	val employeeFragTblList:Seq[EmployeeFragTbl] = json.get("EmployeeFragTbl").asText().split("\n").map(row=>EmployeeFragTbl(row))
	val employeeFragTblMap:Map[Int,EmployeeFragTbl] = json.get("EmployeeFragTbl").asText().split("\n").map(row=>{val tbl = EmployeeFragTbl(row);(tbl.id,tbl)}).toMap
	val upStarTblList:Seq[UpStarTbl] = json.get("UpStarTbl").asText().split("\n").map(row=>UpStarTbl(row))
	val upStarTblMap:Map[Int,UpStarTbl] = json.get("UpStarTbl").asText().split("\n").map(row=>{val tbl = UpStarTbl(row);(tbl.id,tbl)}).toMap
	val starBattleTblList:Seq[StarBattleTbl] = json.get("StarBattleTbl").asText().split("\n").map(row=>StarBattleTbl(row))
	val starBattleTblMap:Map[Int,StarBattleTbl] = json.get("StarBattleTbl").asText().split("\n").map(row=>{val tbl = StarBattleTbl(row);(tbl.id,tbl)}).toMap
	val enemyBattleTblList:Seq[EnemyBattleTbl] = json.get("EnemyBattleTbl").asText().split("\n").map(row=>EnemyBattleTbl(row))
	val enemyBattleTblMap:Map[Int,EnemyBattleTbl] = json.get("EnemyBattleTbl").asText().split("\n").map(row=>{val tbl = EnemyBattleTbl(row);(tbl.id,tbl)}).toMap
	val enemyShopTblList:Seq[EnemyShopTbl] = json.get("EnemyShopTbl").asText().split("\n").map(row=>EnemyShopTbl(row))
	val enemyShopTblMap:Map[Int,EnemyShopTbl] = json.get("EnemyShopTbl").asText().split("\n").map(row=>{val tbl = EnemyShopTbl(row);(tbl.id,tbl)}).toMap
	val forceGuideTblList:Seq[ForceGuideTbl] = json.get("ForceGuideTbl").asText().split("\n").map(row=>ForceGuideTbl(row))
	val forceGuideTblMap:Map[Int,ForceGuideTbl] = json.get("ForceGuideTbl").asText().split("\n").map(row=>{val tbl = ForceGuideTbl(row);(tbl.id,tbl)}).toMap
	val globalActivityGatherTblList:Seq[GlobalActivityGatherTbl] = json.get("GlobalActivityGatherTbl").asText().split("\n").map(row=>GlobalActivityGatherTbl(row))
	val globalActivityGatherTblMap:Map[Int,GlobalActivityGatherTbl] = json.get("GlobalActivityGatherTbl").asText().split("\n").map(row=>{val tbl = GlobalActivityGatherTbl(row);(tbl.id,tbl)}).toMap
	val integralRewardTblList:Seq[IntegralRewardTbl] = json.get("IntegralRewardTbl").asText().split("\n").map(row=>IntegralRewardTbl(row))
	val integralRewardTblMap:Map[Int,IntegralRewardTbl] = json.get("IntegralRewardTbl").asText().split("\n").map(row=>{val tbl = IntegralRewardTbl(row);(tbl.id,tbl)}).toMap
	val integralTaskTblList:Seq[IntegralTaskTbl] = json.get("IntegralTaskTbl").asText().split("\n").map(row=>IntegralTaskTbl(row))
	val integralTaskTblMap:Map[Int,IntegralTaskTbl] = json.get("IntegralTaskTbl").asText().split("\n").map(row=>{val tbl = IntegralTaskTbl(row);(tbl.id,tbl)}).toMap
	val integralChestTblList:Seq[IntegralChestTbl] = json.get("IntegralChestTbl").asText().split("\n").map(row=>IntegralChestTbl(row))
	val integralChestTblMap:Map[Int,IntegralChestTbl] = json.get("IntegralChestTbl").asText().split("\n").map(row=>{val tbl = IntegralChestTbl(row);(tbl.id,tbl)}).toMap
	val materialShopTblList:Seq[MaterialShopTbl] = json.get("MaterialShopTbl").asText().split("\n").map(row=>MaterialShopTbl(row))
	val materialShopTblMap:Map[Int,MaterialShopTbl] = json.get("MaterialShopTbl").asText().split("\n").map(row=>{val tbl = MaterialShopTbl(row);(tbl.id,tbl)}).toMap
	val mineRewardTblList:Seq[MineRewardTbl] = json.get("MineRewardTbl").asText().split("\n").map(row=>MineRewardTbl(row))
	val mineRewardTblMap:Map[Int,MineRewardTbl] = json.get("MineRewardTbl").asText().split("\n").map(row=>{val tbl = MineRewardTbl(row);(tbl.id,tbl)}).toMap
	val mineMapAreaTblList:Seq[MineMapAreaTbl] = json.get("MineMapAreaTbl").asText().split("\n").map(row=>MineMapAreaTbl(row))
	val mineMapAreaTblMap:Map[Int,MineMapAreaTbl] = json.get("MineMapAreaTbl").asText().split("\n").map(row=>{val tbl = MineMapAreaTbl(row);(tbl.id,tbl)}).toMap
	val mineBattleMapTblList:Seq[MineBattleMapTbl] = json.get("MineBattleMapTbl").asText().split("\n").map(row=>MineBattleMapTbl(row))
	val mineBattleMapTblMap:Map[Int,MineBattleMapTbl] = json.get("MineBattleMapTbl").asText().split("\n").map(row=>{val tbl = MineBattleMapTbl(row);(tbl.id,tbl)}).toMap
	val mineMonsterTblList:Seq[MineMonsterTbl] = json.get("MineMonsterTbl").asText().split("\n").map(row=>MineMonsterTbl(row))
	val mineMonsterTblMap:Map[Int,MineMonsterTbl] = json.get("MineMonsterTbl").asText().split("\n").map(row=>{val tbl = MineMonsterTbl(row);(tbl.id,tbl)}).toMap
	val mineShopTblList:Seq[MineShopTbl] = json.get("MineShopTbl").asText().split("\n").map(row=>MineShopTbl(row))
	val mineShopTblMap:Map[Int,MineShopTbl] = json.get("MineShopTbl").asText().split("\n").map(row=>{val tbl = MineShopTbl(row);(tbl.id,tbl)}).toMap
	val achievementMissionTblList:Seq[AchievementMissionTbl] = json.get("AchievementMissionTbl").asText().split("\n").map(row=>AchievementMissionTbl(row))
	val achievementMissionTblMap:Map[Int,AchievementMissionTbl] = json.get("AchievementMissionTbl").asText().split("\n").map(row=>{val tbl = AchievementMissionTbl(row);(tbl.id,tbl)}).toMap
	val subAchievementMissionTblList:Seq[SubAchievementMissionTbl] = json.get("SubAchievementMissionTbl").asText().split("\n").map(row=>SubAchievementMissionTbl(row))
	val subAchievementMissionTblMap:Map[Int,SubAchievementMissionTbl] = json.get("SubAchievementMissionTbl").asText().split("\n").map(row=>{val tbl = SubAchievementMissionTbl(row);(tbl.id,tbl)}).toMap
	val missionTblList:Seq[MissionTbl] = json.get("MissionTbl").asText().split("\n").map(row=>MissionTbl(row))
	val missionTblMap:Map[Int,MissionTbl] = json.get("MissionTbl").asText().split("\n").map(row=>{val tbl = MissionTbl(row);(tbl.id,tbl)}).toMap
	val missionLvTblList:Seq[MissionLvTbl] = json.get("MissionLvTbl").asText().split("\n").map(row=>MissionLvTbl(row))
	val missionLvTblMap:Map[Int,MissionLvTbl] = json.get("MissionLvTbl").asText().split("\n").map(row=>{val tbl = MissionLvTbl(row);(tbl.id,tbl)}).toMap
	val dailyMissionTblList:Seq[DailyMissionTbl] = json.get("DailyMissionTbl").asText().split("\n").map(row=>DailyMissionTbl(row))
	val dailyMissionTblMap:Map[Int,DailyMissionTbl] = json.get("DailyMissionTbl").asText().split("\n").map(row=>{val tbl = DailyMissionTbl(row);(tbl.id,tbl)}).toMap
	val newbieTaskTblList:Seq[NewbieTaskTbl] = json.get("NewbieTaskTbl").asText().split("\n").map(row=>NewbieTaskTbl(row))
	val newbieTaskTblMap:Map[Int,NewbieTaskTbl] = json.get("NewbieTaskTbl").asText().split("\n").map(row=>{val tbl = NewbieTaskTbl(row);(tbl.id,tbl)}).toMap
	val newbieTaskAwardTblList:Seq[NewbieTaskAwardTbl] = json.get("NewbieTaskAwardTbl").asText().split("\n").map(row=>NewbieTaskAwardTbl(row))
	val newbieTaskAwardTblMap:Map[Int,NewbieTaskAwardTbl] = json.get("NewbieTaskAwardTbl").asText().split("\n").map(row=>{val tbl = NewbieTaskAwardTbl(row);(tbl.id,tbl)}).toMap
	val bossOrderRewardTblList:Seq[BossOrderRewardTbl] = json.get("BossOrderRewardTbl").asText().split("\n").map(row=>BossOrderRewardTbl(row))
	val bossOrderRewardTblMap:Map[Int,BossOrderRewardTbl] = json.get("BossOrderRewardTbl").asText().split("\n").map(row=>{val tbl = BossOrderRewardTbl(row);(tbl.id,tbl)}).toMap
	val newYearMissionTblList:Seq[NewYearMissionTbl] = json.get("NewYearMissionTbl").asText().split("\n").map(row=>NewYearMissionTbl(row))
	val newYearMissionTblMap:Map[Int,NewYearMissionTbl] = json.get("NewYearMissionTbl").asText().split("\n").map(row=>{val tbl = NewYearMissionTbl(row);(tbl.id,tbl)}).toMap
	val newYearjigsawTblList:Seq[NewYearjigsawTbl] = json.get("NewYearjigsawTbl").asText().split("\n").map(row=>NewYearjigsawTbl(row))
	val newYearjigsawTblMap:Map[Int,NewYearjigsawTbl] = json.get("NewYearjigsawTbl").asText().split("\n").map(row=>{val tbl = NewYearjigsawTbl(row);(tbl.id,tbl)}).toMap
	val jigsawPngTblList:Seq[JigsawPngTbl] = json.get("JigsawPngTbl").asText().split("\n").map(row=>JigsawPngTbl(row))
	val jigsawPngTblMap:Map[Int,JigsawPngTbl] = json.get("JigsawPngTbl").asText().split("\n").map(row=>{val tbl = JigsawPngTbl(row);(tbl.id,tbl)}).toMap
	val raceMissionTblList:Seq[RaceMissionTbl] = json.get("RaceMissionTbl").asText().split("\n").map(row=>RaceMissionTbl(row))
	val raceMissionTblMap:Map[Int,RaceMissionTbl] = json.get("RaceMissionTbl").asText().split("\n").map(row=>{val tbl = RaceMissionTbl(row);(tbl.id,tbl)}).toMap
	val raceRankRewardTblList:Seq[RaceRankRewardTbl] = json.get("RaceRankRewardTbl").asText().split("\n").map(row=>RaceRankRewardTbl(row))
	val raceRankRewardTblMap:Map[Int,RaceRankRewardTbl] = json.get("RaceRankRewardTbl").asText().split("\n").map(row=>{val tbl = RaceRankRewardTbl(row);(tbl.id,tbl)}).toMap
	val raceShopTblList:Seq[RaceShopTbl] = json.get("RaceShopTbl").asText().split("\n").map(row=>RaceShopTbl(row))
	val raceShopTblMap:Map[Int,RaceShopTbl] = json.get("RaceShopTbl").asText().split("\n").map(row=>{val tbl = RaceShopTbl(row);(tbl.id,tbl)}).toMap
	val raceCaveTblList:Seq[RaceCaveTbl] = json.get("RaceCaveTbl").asText().split("\n").map(row=>RaceCaveTbl(row))
	val raceCaveTblMap:Map[Int,RaceCaveTbl] = json.get("RaceCaveTbl").asText().split("\n").map(row=>{val tbl = RaceCaveTbl(row);(tbl.id,tbl)}).toMap
	val raceMonsterTblList:Seq[RaceMonsterTbl] = json.get("RaceMonsterTbl").asText().split("\n").map(row=>RaceMonsterTbl(row))
	val raceMonsterTblMap:Map[Int,RaceMonsterTbl] = json.get("RaceMonsterTbl").asText().split("\n").map(row=>{val tbl = RaceMonsterTbl(row);(tbl.id,tbl)}).toMap
	val raceFacilityAttrTblList:Seq[RaceFacilityAttrTbl] = json.get("RaceFacilityAttrTbl").asText().split("\n").map(row=>RaceFacilityAttrTbl(row))
	val raceFacilityAttrTblMap:Map[Int,RaceFacilityAttrTbl] = json.get("RaceFacilityAttrTbl").asText().split("\n").map(row=>{val tbl = RaceFacilityAttrTbl(row);(tbl.id,tbl)}).toMap
	val raceFormulaAttrTblList:Seq[RaceFormulaAttrTbl] = json.get("RaceFormulaAttrTbl").asText().split("\n").map(row=>RaceFormulaAttrTbl(row))
	val raceFormulaAttrTblMap:Map[Int,RaceFormulaAttrTbl] = json.get("RaceFormulaAttrTbl").asText().split("\n").map(row=>{val tbl = RaceFormulaAttrTbl(row);(tbl.id,tbl)}).toMap
	val raceChallengeRankingTblList:Seq[RaceChallengeRankingTbl] = json.get("RaceChallengeRankingTbl").asText().split("\n").map(row=>RaceChallengeRankingTbl(row))
	val raceChallengeRankingTblMap:Map[Int,RaceChallengeRankingTbl] = json.get("RaceChallengeRankingTbl").asText().split("\n").map(row=>{val tbl = RaceChallengeRankingTbl(row);(tbl.id,tbl)}).toMap
	val raceTeamRewardTblList:Seq[RaceTeamRewardTbl] = json.get("RaceTeamRewardTbl").asText().split("\n").map(row=>RaceTeamRewardTbl(row))
	val raceTeamRewardTblMap:Map[Int,RaceTeamRewardTbl] = json.get("RaceTeamRewardTbl").asText().split("\n").map(row=>{val tbl = RaceTeamRewardTbl(row);(tbl.id,tbl)}).toMap
	val radarConfigTblList:Seq[RadarConfigTbl] = json.get("RadarConfigTbl").asText().split("\n").map(row=>RadarConfigTbl(row))
	val radarConfigTblMap:Map[Int,RadarConfigTbl] = json.get("RadarConfigTbl").asText().split("\n").map(row=>{val tbl = RadarConfigTbl(row);(tbl.id,tbl)}).toMap
	val radarBattleTblList:Seq[RadarBattleTbl] = json.get("RadarBattleTbl").asText().split("\n").map(row=>RadarBattleTbl(row))
	val radarBattleTblMap:Map[Int,RadarBattleTbl] = json.get("RadarBattleTbl").asText().split("\n").map(row=>{val tbl = RadarBattleTbl(row);(tbl.id,tbl)}).toMap
	val radarDialogueTblList:Seq[RadarDialogueTbl] = json.get("RadarDialogueTbl").asText().split("\n").map(row=>RadarDialogueTbl(row))
	val radarDialogueTblMap:Map[Int,RadarDialogueTbl] = json.get("RadarDialogueTbl").asText().split("\n").map(row=>{val tbl = RadarDialogueTbl(row);(tbl.id,tbl)}).toMap
	val radarDialogueRequireTblList:Seq[RadarDialogueRequireTbl] = json.get("RadarDialogueRequireTbl").asText().split("\n").map(row=>RadarDialogueRequireTbl(row))
	val radarDialogueRequireTblMap:Map[Int,RadarDialogueRequireTbl] = json.get("RadarDialogueRequireTbl").asText().split("\n").map(row=>{val tbl = RadarDialogueRequireTbl(row);(tbl.id,tbl)}).toMap
	val radarOrderTblList:Seq[RadarOrderTbl] = json.get("RadarOrderTbl").asText().split("\n").map(row=>RadarOrderTbl(row))
	val radarOrderTblMap:Map[Int,RadarOrderTbl] = json.get("RadarOrderTbl").asText().split("\n").map(row=>{val tbl = RadarOrderTbl(row);(tbl.id,tbl)}).toMap
	val radarOrderTextTblList:Seq[RadarOrderTextTbl] = json.get("RadarOrderTextTbl").asText().split("\n").map(row=>RadarOrderTextTbl(row))
	val radarOrderTextTblMap:Map[Int,RadarOrderTextTbl] = json.get("RadarOrderTextTbl").asText().split("\n").map(row=>{val tbl = RadarOrderTextTbl(row);(tbl.id,tbl)}).toMap
	val recruitMissionTblList:Seq[RecruitMissionTbl] = json.get("RecruitMissionTbl").asText().split("\n").map(row=>RecruitMissionTbl(row))
	val recruitMissionTblMap:Map[Int,RecruitMissionTbl] = json.get("RecruitMissionTbl").asText().split("\n").map(row=>{val tbl = RecruitMissionTbl(row);(tbl.id,tbl)}).toMap
	val reShopTblList:Seq[ReShopTbl] = json.get("ReShopTbl").asText().split("\n").map(row=>ReShopTbl(row))
	val reShopTblMap:Map[Int,ReShopTbl] = json.get("ReShopTbl").asText().split("\n").map(row=>{val tbl = ReShopTbl(row);(tbl.id,tbl)}).toMap
	val rubbishRewardTblList:Seq[RubbishRewardTbl] = json.get("RubbishRewardTbl").asText().split("\n").map(row=>RubbishRewardTbl(row))
	val rubbishRewardTblMap:Map[Int,RubbishRewardTbl] = json.get("RubbishRewardTbl").asText().split("\n").map(row=>{val tbl = RubbishRewardTbl(row);(tbl.id,tbl)}).toMap
	val saleStationConfigTblList:Seq[SaleStationConfigTbl] = json.get("SaleStationConfigTbl").asText().split("\n").map(row=>SaleStationConfigTbl(row))
	val saleStationConfigTblMap:Map[Int,SaleStationConfigTbl] = json.get("SaleStationConfigTbl").asText().split("\n").map(row=>{val tbl = SaleStationConfigTbl(row);(tbl.id,tbl)}).toMap
	val saleStationBuffTblList:Seq[SaleStationBuffTbl] = json.get("SaleStationBuffTbl").asText().split("\n").map(row=>SaleStationBuffTbl(row))
	val saleStationBuffTblMap:Map[Int,SaleStationBuffTbl] = json.get("SaleStationBuffTbl").asText().split("\n").map(row=>{val tbl = SaleStationBuffTbl(row);(tbl.id,tbl)}).toMap
	val saleStationJobTblList:Seq[SaleStationJobTbl] = json.get("SaleStationJobTbl").asText().split("\n").map(row=>SaleStationJobTbl(row))
	val saleStationJobTblMap:Map[Int,SaleStationJobTbl] = json.get("SaleStationJobTbl").asText().split("\n").map(row=>{val tbl = SaleStationJobTbl(row);(tbl.id,tbl)}).toMap
	val saleStationTechTblList:Seq[SaleStationTechTbl] = json.get("SaleStationTechTbl").asText().split("\n").map(row=>SaleStationTechTbl(row))
	val saleStationTechTblMap:Map[Int,SaleStationTechTbl] = json.get("SaleStationTechTbl").asText().split("\n").map(row=>{val tbl = SaleStationTechTbl(row);(tbl.id,tbl)}).toMap
	val saleStationTechBuffTblList:Seq[SaleStationTechBuffTbl] = json.get("SaleStationTechBuffTbl").asText().split("\n").map(row=>SaleStationTechBuffTbl(row))
	val saleStationTechBuffTblMap:Map[Int,SaleStationTechBuffTbl] = json.get("SaleStationTechBuffTbl").asText().split("\n").map(row=>{val tbl = SaleStationTechBuffTbl(row);(tbl.id,tbl)}).toMap
	val saleStationComboTblList:Seq[SaleStationComboTbl] = json.get("SaleStationComboTbl").asText().split("\n").map(row=>SaleStationComboTbl(row))
	val saleStationComboTblMap:Map[Int,SaleStationComboTbl] = json.get("SaleStationComboTbl").asText().split("\n").map(row=>{val tbl = SaleStationComboTbl(row);(tbl.id,tbl)}).toMap
	val facilityTblList:Seq[FacilityTbl] = json.get("FacilityTbl").asText().split("\n").map(row=>FacilityTbl(row))
	val facilityTblMap:Map[Int,FacilityTbl] = json.get("FacilityTbl").asText().split("\n").map(row=>{val tbl = FacilityTbl(row);(tbl.id,tbl)}).toMap
	val facilityAttrTblList:Seq[FacilityAttrTbl] = json.get("FacilityAttrTbl").asText().split("\n").map(row=>FacilityAttrTbl(row))
	val facilityAttrTblMap:Map[Int,FacilityAttrTbl] = json.get("FacilityAttrTbl").asText().split("\n").map(row=>{val tbl = FacilityAttrTbl(row);(tbl.id,tbl)}).toMap
	val formulaAttrTblList:Seq[FormulaAttrTbl] = json.get("FormulaAttrTbl").asText().split("\n").map(row=>FormulaAttrTbl(row))
	val formulaAttrTblMap:Map[Int,FormulaAttrTbl] = json.get("FormulaAttrTbl").asText().split("\n").map(row=>{val tbl = FormulaAttrTbl(row);(tbl.id,tbl)}).toMap
	val eventMapTblList:Seq[EventMapTbl] = json.get("EventMapTbl").asText().split("\n").map(row=>EventMapTbl(row))
	val eventMapTblMap:Map[Int,EventMapTbl] = json.get("EventMapTbl").asText().split("\n").map(row=>{val tbl = EventMapTbl(row);(tbl.id,tbl)}).toMap
	val eventTblList:Seq[EventTbl] = json.get("EventTbl").asText().split("\n").map(row=>EventTbl(row))
	val eventTblMap:Map[Int,EventTbl] = json.get("EventTbl").asText().split("\n").map(row=>{val tbl = EventTbl(row);(tbl.id,tbl)}).toMap
	val signInTblList:Seq[SignInTbl] = json.get("SignInTbl").asText().split("\n").map(row=>SignInTbl(row))
	val signInTblMap:Map[Int,SignInTbl] = json.get("SignInTbl").asText().split("\n").map(row=>{val tbl = SignInTbl(row);(tbl.id,tbl)}).toMap
	val statueTblList:Seq[StatueTbl] = json.get("StatueTbl").asText().split("\n").map(row=>StatueTbl(row))
	val statueTblMap:Map[Int,StatueTbl] = json.get("StatueTbl").asText().split("\n").map(row=>{val tbl = StatueTbl(row);(tbl.id,tbl)}).toMap
	val statueItemTblList:Seq[StatueItemTbl] = json.get("StatueItemTbl").asText().split("\n").map(row=>StatueItemTbl(row))
	val statueItemTblMap:Map[Int,StatueItemTbl] = json.get("StatueItemTbl").asText().split("\n").map(row=>{val tbl = StatueItemTbl(row);(tbl.id,tbl)}).toMap
	val statueUpLevelTblList:Seq[StatueUpLevelTbl] = json.get("StatueUpLevelTbl").asText().split("\n").map(row=>StatueUpLevelTbl(row))
	val statueUpLevelTblMap:Map[Int,StatueUpLevelTbl] = json.get("StatueUpLevelTbl").asText().split("\n").map(row=>{val tbl = StatueUpLevelTbl(row);(tbl.id,tbl)}).toMap
	val statueQualityTblList:Seq[StatueQualityTbl] = json.get("StatueQualityTbl").asText().split("\n").map(row=>StatueQualityTbl(row))
	val statueQualityTblMap:Map[Int,StatueQualityTbl] = json.get("StatueQualityTbl").asText().split("\n").map(row=>{val tbl = StatueQualityTbl(row);(tbl.id,tbl)}).toMap
	val employeeStatueSlotTblList:Seq[EmployeeStatueSlotTbl] = json.get("EmployeeStatueSlotTbl").asText().split("\n").map(row=>EmployeeStatueSlotTbl(row))
	val employeeStatueSlotTblMap:Map[Int,EmployeeStatueSlotTbl] = json.get("EmployeeStatueSlotTbl").asText().split("\n").map(row=>{val tbl = EmployeeStatueSlotTbl(row);(tbl.id,tbl)}).toMap
	val surmountTblList:Seq[SurmountTbl] = json.get("SurmountTbl").asText().split("\n").map(row=>SurmountTbl(row))
	val surmountTblMap:Map[Int,SurmountTbl] = json.get("SurmountTbl").asText().split("\n").map(row=>{val tbl = SurmountTbl(row);(tbl.id,tbl)}).toMap
	val surmountConsumeTblList:Seq[SurmountConsumeTbl] = json.get("SurmountConsumeTbl").asText().split("\n").map(row=>SurmountConsumeTbl(row))
	val surmountConsumeTblMap:Map[Int,SurmountConsumeTbl] = json.get("SurmountConsumeTbl").asText().split("\n").map(row=>{val tbl = SurmountConsumeTbl(row);(tbl.id,tbl)}).toMap
	val systemUnlockTblList:Seq[SystemUnlockTbl] = json.get("SystemUnlockTbl").asText().split("\n").map(row=>SystemUnlockTbl(row))
	val systemUnlockTblMap:Map[Int,SystemUnlockTbl] = json.get("SystemUnlockTbl").asText().split("\n").map(row=>{val tbl = SystemUnlockTbl(row);(tbl.id,tbl)}).toMap
	val talentEffectTblList:Seq[TalentEffectTbl] = json.get("TalentEffectTbl").asText().split("\n").map(row=>TalentEffectTbl(row))
	val talentEffectTblMap:Map[Int,TalentEffectTbl] = json.get("TalentEffectTbl").asText().split("\n").map(row=>{val tbl = TalentEffectTbl(row);(tbl.id,tbl)}).toMap
	val thiefRewardTblList:Seq[ThiefRewardTbl] = json.get("ThiefRewardTbl").asText().split("\n").map(row=>ThiefRewardTbl(row))
	val thiefRewardTblMap:Map[Int,ThiefRewardTbl] = json.get("ThiefRewardTbl").asText().split("\n").map(row=>{val tbl = ThiefRewardTbl(row);(tbl.id,tbl)}).toMap
	val towerChallengeTblList:Seq[TowerChallengeTbl] = json.get("TowerChallengeTbl").asText().split("\n").map(row=>TowerChallengeTbl(row))
	val towerChallengeTblMap:Map[Int,TowerChallengeTbl] = json.get("TowerChallengeTbl").asText().split("\n").map(row=>{val tbl = TowerChallengeTbl(row);(tbl.id,tbl)}).toMap
	val towerMonsterTblList:Seq[TowerMonsterTbl] = json.get("TowerMonsterTbl").asText().split("\n").map(row=>TowerMonsterTbl(row))
	val towerMonsterTblMap:Map[Int,TowerMonsterTbl] = json.get("TowerMonsterTbl").asText().split("\n").map(row=>{val tbl = TowerMonsterTbl(row);(tbl.id,tbl)}).toMap
	val treasureChestTblList:Seq[TreasureChestTbl] = json.get("TreasureChestTbl").asText().split("\n").map(row=>TreasureChestTbl(row))
	val treasureChestTblMap:Map[Int,TreasureChestTbl] = json.get("TreasureChestTbl").asText().split("\n").map(row=>{val tbl = TreasureChestTbl(row);(tbl.id,tbl)}).toMap
	val treasureChestPointTblList:Seq[TreasureChestPointTbl] = json.get("TreasureChestPointTbl").asText().split("\n").map(row=>TreasureChestPointTbl(row))
	val treasureChestPointTblMap:Map[Int,TreasureChestPointTbl] = json.get("TreasureChestPointTbl").asText().split("\n").map(row=>{val tbl = TreasureChestPointTbl(row);(tbl.id,tbl)}).toMap
	val videoRewardTblList:Seq[VideoRewardTbl] = json.get("VideoRewardTbl").asText().split("\n").map(row=>VideoRewardTbl(row))
	val videoRewardTblMap:Map[Int,VideoRewardTbl] = json.get("VideoRewardTbl").asText().split("\n").map(row=>{val tbl = VideoRewardTbl(row);(tbl.id,tbl)}).toMap
	val warOrderTblList:Seq[WarOrderTbl] = json.get("WarOrderTbl").asText().split("\n").map(row=>WarOrderTbl(row))
	val warOrderTblMap:Map[Int,WarOrderTbl] = json.get("WarOrderTbl").asText().split("\n").map(row=>{val tbl = WarOrderTbl(row);(tbl.id,tbl)}).toMap
	val warOrderConfigTblList:Seq[WarOrderConfigTbl] = json.get("WarOrderConfigTbl").asText().split("\n").map(row=>WarOrderConfigTbl(row))
	val warOrderConfigTblMap:Map[Int,WarOrderConfigTbl] = json.get("WarOrderConfigTbl").asText().split("\n").map(row=>{val tbl = WarOrderConfigTbl(row);(tbl.id,tbl)}).toMap
	val yearBeastTblList:Seq[YearBeastTbl] = json.get("YearBeastTbl").asText().split("\n").map(row=>YearBeastTbl(row))
	val yearBeastTblMap:Map[Int,YearBeastTbl] = json.get("YearBeastTbl").asText().split("\n").map(row=>{val tbl = YearBeastTbl(row);(tbl.id,tbl)}).toMap
	val yearMonsterTblList:Seq[YearMonsterTbl] = json.get("YearMonsterTbl").asText().split("\n").map(row=>YearMonsterTbl(row))
	val yearMonsterTblMap:Map[Int,YearMonsterTbl] = json.get("YearMonsterTbl").asText().split("\n").map(row=>{val tbl = YearMonsterTbl(row);(tbl.id,tbl)}).toMap
	val peakArenaShopTblList:Seq[PeakArenaShopTbl] = json.get("PeakArenaShopTbl").asText().split("\n").map(row=>PeakArenaShopTbl(row))
	val peakArenaShopTblMap:Map[Int,PeakArenaShopTbl] = json.get("PeakArenaShopTbl").asText().split("\n").map(row=>{val tbl = PeakArenaShopTbl(row);(tbl.id,tbl)}).toMap
	val exchangeTaskTblList:Seq[ExchangeTaskTbl] = json.get("ExchangeTaskTbl").asText().split("\n").map(row=>ExchangeTaskTbl(row))
	val exchangeTaskTblMap:Map[Int,ExchangeTaskTbl] = json.get("ExchangeTaskTbl").asText().split("\n").map(row=>{val tbl = ExchangeTaskTbl(row);(tbl.id,tbl)}).toMap
	val exchangeShopTblList:Seq[ExchangeShopTbl] = json.get("ExchangeShopTbl").asText().split("\n").map(row=>ExchangeShopTbl(row))
	val exchangeShopTblMap:Map[Int,ExchangeShopTbl] = json.get("ExchangeShopTbl").asText().split("\n").map(row=>{val tbl = ExchangeShopTbl(row);(tbl.id,tbl)}).toMap
	val battleMapTblList:Seq[BattleMapTbl] = json.get("BattleMapTbl").asText().split("\n").map(row=>BattleMapTbl(row))
	val battleMapTblMap:Map[Int,BattleMapTbl] = json.get("BattleMapTbl").asText().split("\n").map(row=>{val tbl = BattleMapTbl(row);(tbl.id,tbl)}).toMap
	val monsterTblList:Seq[MonsterTbl] = json.get("MonsterTbl").asText().split("\n").map(row=>MonsterTbl(row))
	val monsterTblMap:Map[Int,MonsterTbl] = json.get("MonsterTbl").asText().split("\n").map(row=>{val tbl = MonsterTbl(row);(tbl.id,tbl)}).toMap
	val challengePassMapTblList:Seq[ChallengePassMapTbl] = json.get("ChallengePassMapTbl").asText().split("\n").map(row=>ChallengePassMapTbl(row))
	val challengePassMapTblMap:Map[Int,ChallengePassMapTbl] = json.get("ChallengePassMapTbl").asText().split("\n").map(row=>{val tbl = ChallengePassMapTbl(row);(tbl.id,tbl)}).toMap
	val challengePassInfoTblList:Seq[ChallengePassInfoTbl] = json.get("ChallengePassInfoTbl").asText().split("\n").map(row=>ChallengePassInfoTbl(row))
	val challengePassInfoTblMap:Map[Int,ChallengePassInfoTbl] = json.get("ChallengePassInfoTbl").asText().split("\n").map(row=>{val tbl = ChallengePassInfoTbl(row);(tbl.id,tbl)}).toMap
	val challengePassMonsterTblList:Seq[ChallengePassMonsterTbl] = json.get("ChallengePassMonsterTbl").asText().split("\n").map(row=>ChallengePassMonsterTbl(row))
	val challengePassMonsterTblMap:Map[Int,ChallengePassMonsterTbl] = json.get("ChallengePassMonsterTbl").asText().split("\n").map(row=>{val tbl = ChallengePassMonsterTbl(row);(tbl.id,tbl)}).toMap
	val newsTblList:Seq[NewsTbl] = json.get("NewsTbl").asText().split("\n").map(row=>NewsTbl(row))
	val newsTblMap:Map[Int,NewsTbl] = json.get("NewsTbl").asText().split("\n").map(row=>{val tbl = NewsTbl(row);(tbl.id,tbl)}).toMap
	val dialogueTblList:Seq[DialogueTbl] = json.get("DialogueTbl").asText().split("\n").map(row=>DialogueTbl(row))
	val dialogueTblMap:Map[Int,DialogueTbl] = json.get("DialogueTbl").asText().split("\n").map(row=>{val tbl = DialogueTbl(row);(tbl.id,tbl)}).toMap
	val miniGameAwardTblList:Seq[MiniGameAwardTbl] = json.get("MiniGameAwardTbl").asText().split("\n").map(row=>MiniGameAwardTbl(row))
	val miniGameAwardTblMap:Map[Int,MiniGameAwardTbl] = json.get("MiniGameAwardTbl").asText().split("\n").map(row=>{val tbl = MiniGameAwardTbl(row);(tbl.id,tbl)}).toMap
	val employeePropertyEffectTblList:Seq[EmployeePropertyEffectTbl] = json.get("EmployeePropertyEffectTbl").asText().split("\n").map(row=>EmployeePropertyEffectTbl(row))
	val employeePropertyEffectTblMap:Map[Int,EmployeePropertyEffectTbl] = json.get("EmployeePropertyEffectTbl").asText().split("\n").map(row=>{val tbl = EmployeePropertyEffectTbl(row);(tbl.id,tbl)}).toMap
	val luckySpinTblList:Seq[LuckySpinTbl] = json.get("LuckySpinTbl").asText().split("\n").map(row=>LuckySpinTbl(row))
	val luckySpinTblMap:Map[Int,LuckySpinTbl] = json.get("LuckySpinTbl").asText().split("\n").map(row=>{val tbl = LuckySpinTbl(row);(tbl.id,tbl)}).toMap
	val luckySpinshopTblList:Seq[LuckySpinshopTbl] = json.get("LuckySpinshopTbl").asText().split("\n").map(row=>LuckySpinshopTbl(row))
	val luckySpinshopTblMap:Map[Int,LuckySpinshopTbl] = json.get("LuckySpinshopTbl").asText().split("\n").map(row=>{val tbl = LuckySpinshopTbl(row);(tbl.id,tbl)}).toMap
	val recruitActivityRewardTblList:Seq[RecruitActivityRewardTbl] = json.get("RecruitActivityRewardTbl").asText().split("\n").map(row=>RecruitActivityRewardTbl(row))
	val recruitActivityRewardTblMap:Map[Int,RecruitActivityRewardTbl] = json.get("RecruitActivityRewardTbl").asText().split("\n").map(row=>{val tbl = RecruitActivityRewardTbl(row);(tbl.id,tbl)}).toMap
	val recruitActivityConfigTblList:Seq[RecruitActivityConfigTbl] = json.get("RecruitActivityConfigTbl").asText().split("\n").map(row=>RecruitActivityConfigTbl(row))
	val recruitActivityConfigTblMap:Map[Int,RecruitActivityConfigTbl] = json.get("RecruitActivityConfigTbl").asText().split("\n").map(row=>{val tbl = RecruitActivityConfigTbl(row);(tbl.id,tbl)}).toMap
	val newPlayerSevenDayMissionTblList:Seq[NewPlayerSevenDayMissionTbl] = json.get("NewPlayerSevenDayMissionTbl").asText().split("\n").map(row=>NewPlayerSevenDayMissionTbl(row))
	val newPlayerSevenDayMissionTblMap:Map[Int,NewPlayerSevenDayMissionTbl] = json.get("NewPlayerSevenDayMissionTbl").asText().split("\n").map(row=>{val tbl = NewPlayerSevenDayMissionTbl(row);(tbl.id,tbl)}).toMap
	val newPlayerSevenDayRewardTblList:Seq[NewPlayerSevenDayRewardTbl] = json.get("NewPlayerSevenDayRewardTbl").asText().split("\n").map(row=>NewPlayerSevenDayRewardTbl(row))
	val newPlayerSevenDayRewardTblMap:Map[Int,NewPlayerSevenDayRewardTbl] = json.get("NewPlayerSevenDayRewardTbl").asText().split("\n").map(row=>{val tbl = NewPlayerSevenDayRewardTbl(row);(tbl.id,tbl)}).toMap
	val newPlayerSevenDayConfigTblList:Seq[NewPlayerSevenDayConfigTbl] = json.get("NewPlayerSevenDayConfigTbl").asText().split("\n").map(row=>NewPlayerSevenDayConfigTbl(row))
	val newPlayerSevenDayConfigTblMap:Map[Int,NewPlayerSevenDayConfigTbl] = json.get("NewPlayerSevenDayConfigTbl").asText().split("\n").map(row=>{val tbl = NewPlayerSevenDayConfigTbl(row);(tbl.id,tbl)}).toMap
	val newPlayerRisePackageTblList:Seq[NewPlayerRisePackageTbl] = json.get("NewPlayerRisePackageTbl").asText().split("\n").map(row=>NewPlayerRisePackageTbl(row))
	val newPlayerRisePackageTblMap:Map[Int,NewPlayerRisePackageTbl] = json.get("NewPlayerRisePackageTbl").asText().split("\n").map(row=>{val tbl = NewPlayerRisePackageTbl(row);(tbl.id,tbl)}).toMap
	val firstpackageTblList:Seq[FirstpackageTbl] = json.get("FirstpackageTbl").asText().split("\n").map(row=>FirstpackageTbl(row))
	val firstpackageTblMap:Map[Int,FirstpackageTbl] = json.get("FirstpackageTbl").asText().split("\n").map(row=>{val tbl = FirstpackageTbl(row);(tbl.id,tbl)}).toMap
	val raceEnemyTblList:Seq[RaceEnemyTbl] = json.get("RaceEnemyTbl").asText().split("\n").map(row=>RaceEnemyTbl(row))
	val raceEnemyTblMap:Map[Int,RaceEnemyTbl] = json.get("RaceEnemyTbl").asText().split("\n").map(row=>{val tbl = RaceEnemyTbl(row);(tbl.id,tbl)}).toMap
	val seedTblList:Seq[SeedTbl] = json.get("SeedTbl").asText().split("\n").map(row=>SeedTbl(row))
	val seedTblMap:Map[Int,SeedTbl] = json.get("SeedTbl").asText().split("\n").map(row=>{val tbl = SeedTbl(row);(tbl.id,tbl)}).toMap
	val plantSeedlingTblList:Seq[PlantSeedlingTbl] = json.get("PlantSeedlingTbl").asText().split("\n").map(row=>PlantSeedlingTbl(row))
	val plantSeedlingTblMap:Map[Int,PlantSeedlingTbl] = json.get("PlantSeedlingTbl").asText().split("\n").map(row=>{val tbl = PlantSeedlingTbl(row);(tbl.id,tbl)}).toMap
	val flowerTblList:Seq[FlowerTbl] = json.get("FlowerTbl").asText().split("\n").map(row=>FlowerTbl(row))
	val flowerTblMap:Map[Int,FlowerTbl] = json.get("FlowerTbl").asText().split("\n").map(row=>{val tbl = FlowerTbl(row);(tbl.id,tbl)}).toMap
	val petEggsTblList:Seq[PetEggsTbl] = json.get("PetEggsTbl").asText().split("\n").map(row=>PetEggsTbl(row))
	val petEggsTblMap:Map[Int,PetEggsTbl] = json.get("PetEggsTbl").asText().split("\n").map(row=>{val tbl = PetEggsTbl(row);(tbl.id,tbl)}).toMap
	val petSeedlingTblList:Seq[PetSeedlingTbl] = json.get("PetSeedlingTbl").asText().split("\n").map(row=>PetSeedlingTbl(row))
	val petSeedlingTblMap:Map[Int,PetSeedlingTbl] = json.get("PetSeedlingTbl").asText().split("\n").map(row=>{val tbl = PetSeedlingTbl(row);(tbl.id,tbl)}).toMap
	val petTblList:Seq[PetTbl] = json.get("PetTbl").asText().split("\n").map(row=>PetTbl(row))
	val petTblMap:Map[Int,PetTbl] = json.get("PetTbl").asText().split("\n").map(row=>{val tbl = PetTbl(row);(tbl.id,tbl)}).toMap
	val plantUnlockTblList:Seq[PlantUnlockTbl] = json.get("PlantUnlockTbl").asText().split("\n").map(row=>PlantUnlockTbl(row))
	val plantUnlockTblMap:Map[Int,PlantUnlockTbl] = json.get("PlantUnlockTbl").asText().split("\n").map(row=>{val tbl = PlantUnlockTbl(row);(tbl.id,tbl)}).toMap
	val manorMakeFormulaTblList:Seq[ManorMakeFormulaTbl] = json.get("ManorMakeFormulaTbl").asText().split("\n").map(row=>ManorMakeFormulaTbl(row))
	val manorMakeFormulaTblMap:Map[Int,ManorMakeFormulaTbl] = json.get("ManorMakeFormulaTbl").asText().split("\n").map(row=>{val tbl = ManorMakeFormulaTbl(row);(tbl.id,tbl)}).toMap
	val materialTblList:Seq[MaterialTbl] = json.get("MaterialTbl").asText().split("\n").map(row=>MaterialTbl(row))
	val materialTblMap:Map[Int,MaterialTbl] = json.get("MaterialTbl").asText().split("\n").map(row=>{val tbl = MaterialTbl(row);(tbl.id,tbl)}).toMap
	val ancientTreeLevelTblList:Seq[AncientTreeLevelTbl] = json.get("AncientTreeLevelTbl").asText().split("\n").map(row=>AncientTreeLevelTbl(row))
	val ancientTreeLevelTblMap:Map[Int,AncientTreeLevelTbl] = json.get("AncientTreeLevelTbl").asText().split("\n").map(row=>{val tbl = AncientTreeLevelTbl(row);(tbl.id,tbl)}).toMap
	val ancientTreePeriodTblList:Seq[AncientTreePeriodTbl] = json.get("AncientTreePeriodTbl").asText().split("\n").map(row=>AncientTreePeriodTbl(row))
	val ancientTreePeriodTblMap:Map[Int,AncientTreePeriodTbl] = json.get("AncientTreePeriodTbl").asText().split("\n").map(row=>{val tbl = AncientTreePeriodTbl(row);(tbl.id,tbl)}).toMap
	val packRuleTblList:Seq[PackRuleTbl] = json.get("PackRuleTbl").asText().split("\n").map(row=>PackRuleTbl(row))
	val packRuleTblMap:Map[Int,PackRuleTbl] = json.get("PackRuleTbl").asText().split("\n").map(row=>{val tbl = PackRuleTbl(row);(tbl.id,tbl)}).toMap
	val levelPackageTblList:Seq[LevelPackageTbl] = json.get("LevelPackageTbl").asText().split("\n").map(row=>LevelPackageTbl(row))
	val levelPackageTblMap:Map[Int,LevelPackageTbl] = json.get("LevelPackageTbl").asText().split("\n").map(row=>{val tbl = LevelPackageTbl(row);(tbl.id,tbl)}).toMap
	val ruleTextTblList:Seq[RuleTextTbl] = json.get("RuleTextTbl").asText().split("\n").map(row=>RuleTextTbl(row))
	val ruleTextTblMap:Map[Int,RuleTextTbl] = json.get("RuleTextTbl").asText().split("\n").map(row=>{val tbl = RuleTextTbl(row);(tbl.id,tbl)}).toMap
	val newPlayerPackageTblList:Seq[NewPlayerPackageTbl] = json.get("NewPlayerPackageTbl").asText().split("\n").map(row=>NewPlayerPackageTbl(row))
	val newPlayerPackageTblMap:Map[Int,NewPlayerPackageTbl] = json.get("NewPlayerPackageTbl").asText().split("\n").map(row=>{val tbl = NewPlayerPackageTbl(row);(tbl.id,tbl)}).toMap
	val fundtableTblList:Seq[FundtableTbl] = json.get("FundtableTbl").asText().split("\n").map(row=>FundtableTbl(row))
	val fundtableTblMap:Map[Int,FundtableTbl] = json.get("FundtableTbl").asText().split("\n").map(row=>{val tbl = FundtableTbl(row);(tbl.id,tbl)}).toMap
	val fundtable2TblList:Seq[Fundtable2Tbl] = json.get("Fundtable2Tbl").asText().split("\n").map(row=>Fundtable2Tbl(row))
	val fundtable2TblMap:Map[Int,Fundtable2Tbl] = json.get("Fundtable2Tbl").asText().split("\n").map(row=>{val tbl = Fundtable2Tbl(row);(tbl.id,tbl)}).toMap
	val newYearFundTblList:Seq[NewYearFundTbl] = json.get("NewYearFundTbl").asText().split("\n").map(row=>NewYearFundTbl(row))
	val newYearFundTblMap:Map[Int,NewYearFundTbl] = json.get("NewYearFundTbl").asText().split("\n").map(row=>{val tbl = NewYearFundTbl(row);(tbl.id,tbl)}).toMap
	val fundRewardTblList:Seq[FundRewardTbl] = json.get("FundRewardTbl").asText().split("\n").map(row=>FundRewardTbl(row))
	val fundRewardTblMap:Map[Int,FundRewardTbl] = json.get("FundRewardTbl").asText().split("\n").map(row=>{val tbl = FundRewardTbl(row);(tbl.id,tbl)}).toMap
	val fundConfigTblList:Seq[FundConfigTbl] = json.get("FundConfigTbl").asText().split("\n").map(row=>FundConfigTbl(row))
	val fundConfigTblMap:Map[Int,FundConfigTbl] = json.get("FundConfigTbl").asText().split("\n").map(row=>{val tbl = FundConfigTbl(row);(tbl.id,tbl)}).toMap
}

object TblTool{
	def toInt(str:String): Int ={
		if(str=="?") -1 else str.trim.toInt
		// try{
		// 	if(str=="?") -1 else str.trim.toInt
		// }catch {
		// 	case e: Throwable => {
		// 		-1
		// 	}
		// }
	}

	def toLong(str:String): Long ={
		if(str=="?") -1 else str.trim.toLong
		// try{
		// 	if(str=="?") -1 else str.trim.toLong
		// }catch {
		// 	case e: Throwable => {
		// 		-1L
		// 	}
		// }
	}

	def toIntList(str:String): Seq[Int] ={
		val res:Array[Int] = try{
			if(str=="?") Array() else str.split("\\|").map(_.trim.toInt)
		}catch {
			case e: Throwable => {
				Array()
			}
		}
		res
	}

	def toLongList(str:String): Seq[Long] ={
		val res:Array[Long] = try{
			if(str=="?") Array() else str.split("\\|").map(_.trim.toLong)
		}catch {
			case e: Throwable => {
				Array()
			}
		}
		res
	}

	def toString(str:String): String ={
		try{
			if(str=="?") "" else str.trim
		}catch {
			case e: Throwable => {
				""
			}
		}
	}

	def toStringList(str:String): Seq[String] ={
		val res:Array[String] = try{
			if(str=="?") Array() else str.split("\\|").map(_.trim)
		}catch {
			case e: Throwable => {
				Array()
			}
		}
		res
	}
}

sealed trait BaseMonsterTbl{
	val id:Int
	val name:String
	val img:String
	val attack:Int
	val negotiation:Int
	val quality:Int
	val hit:Int
	val agility:Int
	val crit:Int
	val crit_immune:Int
	val damage_enforce:Int
	val defend:Int
	val crit_damage:Int
	val cirt_resistance:Int
	val skills:Seq[Int]
}
sealed trait BaseMissionTbl{
	val id:Int
	val demandType:Int
	val targetId:Int
	val require:Int
	val extraRequire:Seq[Int]
	val description:String
}

final case class AreanaDailyRewardTbl private (id:Int,rank:Seq[Int],coin:Int,diamond:Int,item:Seq[Int])
final case class AreanaRankRewardTbl private (id:Int,rank:Seq[Int],coin:Int,diamond:Int,item:Seq[Int])
final case class AreanaShopTbl private (id:Int,kind:Int,rewardId:Int,count:Int,limit:Int,price:Int,condition:Int,costId:Int,coin:Int)
final case class ArenaPointRewardTbl private (id:Int,point:Seq[Int],coin:Int,diamond:Int,item:Seq[Int])
final case class ArenaDailyPointRewardTbl private (id:Int,point:Seq[Int],coin:Int,diamond:Int,item:Seq[Int])
final case class PeakArenaRewardTbl private (id:Int,season:Int,win:Int,coin:Int,diamond:Int,item:Seq[Int])
final case class BanquetLvRewardTbl private (id:Int,lv:Int,exp:Int,reward:Seq[Int],img:String)
final case class BanquetRankRewardTbl private (id:Int,point:Seq[Int],reward:Seq[Int])
final case class BanquetShopTbl private (id:Int,shopType:Int,materiai:Seq[Int],unlock:Int,integral:Int,diamond:Int,pinkDiamond:Int,limit:Int,tip:String)
final case class BanquetTaskTbl private (id:Int,day:Int,demandType:Int,targetId:Int,require:Int,extraRequire:Seq[Int],description:String,rewardCount:Seq[Int],score:Int) extends BaseMissionTbl
final case class BattleSkillTbl private (id:Int,tip:String,triggerType:Seq[Int],triggerParams:Seq[Int],triggerProbability:String,targetType:Int,skillType:Int,skillValueType:Int,skillValue:Int,buffLifeCycleType:Int,buffMaxLayer:Int,extraParams:Seq[Int],buffBaseTarget:Int)
final case class ChallengeHangupTbl private (id:Int,challengeLv:Int,hangupReward:Seq[Int],randomReward:Seq[Int],randomProbability:Seq[Int])
final case class ChargeTbl private (id:Int,kind:Int,originPrice:Int,price:Int,coin:Int,diamond:Int,extraDiamond:Int,material:Seq[Int],priceLabel:String,sku:String,name:String,currencyCode:String,desc:String,pngName:String,youYiExtendParams:String,marIOS:String)
final case class CollectionTbl private (id:Int,name:String,img:String,quality:Int,description:String,treasureChest:Seq[Int],weight:Seq[Int])
final case class CollectionBuffTbl private (id:Int,collectionId:Int,lv:Int,buff1:Seq[Int],buffDescription1:String,buff2:Seq[Int],buffDescription2:String,buff3:Seq[Int],buffDescription3:String)
final case class CollectionExpTbl private (id:Int,quality:Int,lv:Int,exp:Int)
final case class ConfigTbl private (id:Int,name:String,cfg:Seq[Int])
final case class GameConfigTbl private (id:Int,tip:String,config:Seq[String],configPath:String,adaptor:String)
final case class BuffConfigTbl private (id:Int,buffType:Int,tip:String,config:String,raceConfig:String,finalType:String)
final case class CumulativeRechargeTbl private (id:Int,lv:Int,lvName:String,chargeCumulative:Int,chargeRewardIdList:Seq[Int],chargeRewardCountList:Seq[Int],skills:Seq[Int],tips:String)
final case class ActivityGatherTbl private (id:Int,activityCode:Int,coin:Int,diamond:Int,material:Seq[Int],priceLabel:String,name:String,originPrice:Int)
final case class ActivityGatherFreeTbl private (id:Int,activityCode:Int,coin:Int,diamond:Int,material:Seq[Int],priceLabel:String,name:String,originPrice:Int)
final case class NewActivityTbl private (id:Int,activityCode:Int,coin:Int,diamond:Int,material:Seq[Int],priceLabel:String,name:String,originPrice:Int)
final case class EmployeeTbl private (id:Int,name:String,isShow:Int,img:String,frag:Seq[Int],quality:Int,unique:Int,apearWeight:Int,fragWeightTip:String,skillGet:Seq[Int],specialSkill:Seq[Int],skills:Seq[Int],descriptions:Seq[String],priceType:Int,price:Int,propertyOffset:Seq[Int],baseProperty:Seq[Int],propertyGrowMin:Seq[Int],propertyGrowMax:Seq[Int],accessPath:String,fragWeight:Int)
final case class SkillsTbl private (id:Int,name:String,img:String,quality:Int,buffType:Seq[Int],description:Seq[String],negotiation:Int,explore:Int,show:Int)
final case class EmployeeExpTbl private (id:Int,level:Int,expRequire:Int)
final case class EmployeePrefixTbl private (id:Int,propertyType:Int,qualityRequire:Int,prefix:String)
final case class EmployeeFragTbl private (id:Int,quality:Int,lv:Seq[Int],require:Seq[Int],grow:Seq[Int],fragReturn:Int)
final case class UpStarTbl private (id:Int,star:Int,number:Int,ups:Int,upss:Int)
final case class StarBattleTbl private (id:Int,star:Int,quality:Int,hit:Int,agility:Int,crit:Int,damage_enforce:Int,defend:Int,negotiation:Int)
final case class EnemyBattleTbl private (id:Int,rank:Int,coin:Int,diamond:Int,item:Seq[Int],chest:Seq[Int],score:Int)
final case class EnemyShopTbl private (id:Int,kind:Int,rewardId:Int,frag:Int,count:Int,price:Int)
final case class ForceGuideTbl private (id:Int,next:Int,back:Int,tip:String,triggerCondition:Seq[String],guideEnd:Seq[String],pending:Int,saveData:Int,closeGuideWindow:Int,hideGuide:Int,node:String,specialDeal:String,xOffset:Int,yOffset:Int,tipInBottom:Int,unBlock:Int)
final case class GlobalActivityGatherTbl private (id:Int,kind:Int,pakageIds:Seq[Int],activityCode:Int,item:Int,employee:Int,bannerImg:String,entranceImg:String,tip:String,max:Int,maxBuy:Int,time:Seq[String],activityGatherDes:Seq[String],timeStr:Seq[String],weight_1:Seq[Int],weight_2:Seq[Int],weight_3:Seq[Int],weight_4:Seq[Int],weight_5:Seq[Int],weight_6:Seq[Int],weight_7:Seq[Int],weight_8:Seq[Int],weight_9:Seq[Int],weight_10:Seq[Int])
final case class IntegralRewardTbl private (id:Int,lv:Int,exp:Int,reward:Seq[Int])
final case class IntegralTaskTbl private (id:Int,demandType:Int,startRequire:Int,step:Seq[Int],require:Int,extraRequire:Seq[Int],description:String,rewardCount:Seq[Int],targetId:Int)
final case class IntegralChestTbl private (id:Int,name:String,img:String,openTime:Int,openDiamond:Int,quality:Int,rewardText:Seq[String],rewardPng:Seq[String],materialProbability:Seq[Int],materialId:Seq[Int],materialMin:Seq[Int],materialMax:Seq[Int],lvCoefficient:Seq[Int],description:String,point:Int)
final case class MaterialShopTbl private (id:Int,materialId:Int,moneyPrice:Int,diamondPrice:Int,weight:Int,countRange:Seq[Int],qiwang:String)
final case class MineRewardTbl private (id:Int,rewardType:Int,rewardId:Int,weight:Int,count:Seq[Int],qiwang:String)
final case class MineMapAreaTbl private (id:Int,areaID:Int,unlockFloor:Seq[Int],col1:Int,col2:Int,col3:Int,col4:Int,col5:Int,col6:Int,weight:Seq[Int])
final case class MineBattleMapTbl private (id:Int,name:String,unlockFloor:Seq[Int],weight:Int,guard:Int,staff:Seq[Int],coin:Int,diamond:Int,item:Seq[Int],chest:Seq[Int],point:Int,powerCost:Int)
final case class MineMonsterTbl private (id:Int,name:String,img:String,quality:Int,floor:Seq[Int],attack:Int,negotiation:Int,hit:Int,agility:Int,crit:Int,crit_immune:Int,defend:Int,damage_enforce:Int,crit_damage:Int,cirt_resistance:Int,skills:Seq[Int])
final case class MineShopTbl private (id:Int,kind:Int,rewardId:Int,count:Int,limit:Int,price:Int,condition:Int,costId:Int,coin:Int)
final case class AchievementMissionTbl private (id:Int,demandType:Int,targetId:Int,require:Int,rewardFacility:Seq[Int],extraRequire:Seq[Int],description:String,rewardCount:Seq[Int],specialEvent:String) extends BaseMissionTbl
final case class SubAchievementMissionTbl private (id:Int,demandType:Int,targetId:Int,require:Int,rewardFacility:Seq[Int],extraRequire:Seq[Int],description:String,rewardCount:Seq[Int],specialEvent:String,insertAfter:Int) extends BaseMissionTbl
final case class MissionTbl private (id:Int,icon:String,level:Int,levelName:String,color:Int,grid:Seq[Int],pre:Seq[Int],demandType:Int,targetId:Int,require:Int,extraRequire:Seq[Int],description:String,unlockFomulaId:Int,unlockFacilityId:Seq[Int],unlockEmployee:Seq[Int],unlockFloor:Int,buffReward:Seq[Int],trophyRequire:Int,coinRequire:Int,scienceDescription:String,buffDescription:String) extends BaseMissionTbl
final case class MissionLvTbl private (id:Int,level:Int,levelName:String,icon:String,txt:String,facilityLv:Int,fomulaLv:Int,bossOrderFormula:Seq[Int],bossOrderRequire:Seq[Int],yearBeastFormula:Seq[Int],yearBeastCount:Seq[Int],unlockMission:Seq[Int],trophyRequire:Int,orderCount:Seq[Int],hamsterCount:Int,takeAwayOrderCount:Seq[Int],unlockFloor:Int,unlockFacilityId:Seq[Int],materialReduce:Int,trophyMax:Long,levelMax:Int,coinFacility:Int,skillPoint:Int,salesStationOrderCount:Seq[Int])
final case class DailyMissionTbl private (id:Int,demandType:Int,unlock:Int,require:Int,description:String,rewardCount:Seq[Int],targetId:Int,extraRequire:Seq[Int]) extends BaseMissionTbl
final case class NewbieTaskTbl private (id:Int,demandType:Int,targetId:Int,require:Int,extraRequire:Seq[Int],description:String,progressAward:Int) extends BaseMissionTbl
final case class NewbieTaskAwardTbl private (id:Int,progressDemand:Int,freeRewardCount:Seq[Int],chargeRewardCount:Seq[Int])
final case class BossOrderRewardTbl private (id:Int,activity:Int,rewardType:Seq[Int],rewardCount:Seq[String])
final case class NewYearMissionTbl private (id:Int,day:Int,demandType:Int,targetId:Int,require:Int,extraRequire:Seq[Int],description:String,rewardCount:Seq[Int],score:Int) extends BaseMissionTbl
final case class NewYearjigsawTbl private (id:Int,index:Int,achieve:Int,rewardCount:Seq[Int])
final case class JigsawPngTbl private (id:Int,index:Int,cost:Int,pngName:String,rewardCount:Seq[Int])
final case class RaceMissionTbl private (id:Int,name:String,kind:Int,missionLv:Int,require:Int,coin:Int,point:Int,stage:Int,formula:Seq[Int])
final case class RaceRankRewardTbl private (id:Int,level:Int,point:Seq[Int],coin:Int,diamond:Int,item:Seq[Int])
final case class RaceShopTbl private (id:Int,kind:Int,rewardId:Int,count:Int,limit:Int,price:Int,condition:Int,costId:Int,coin:Int)
final case class RaceCaveTbl private (id:Int,level:Int,quality:Int,name:String,img:String,itemId:Int,produce:Int,guard:Int,point:Int)
final case class RaceMonsterTbl private (id:Int,name:String,img:String,quality:Int,attack:Int,negotiation:Int,hit:Int,agility:Int,crit:Int,crit_immune:Int,damage_enforce:Int,defend:Int,crit_damage:Int,cirt_resistance:Int,skills:Seq[Int],skillPow:Int,level:Int,name01:String)
final case class RaceFacilityAttrTbl private (id:Int,facilityId:Int,kind:Int,upgradeCoin:Seq[Int],upgradeReward:Seq[Int],attribute:Seq[String])
final case class RaceFormulaAttrTbl private (id:Int,formulaID:Int,name:String,level:Int,point:Int,condition:Seq[Int],time:Int,inputMaterial:Seq[Int],inputQuantity:Seq[Int],price:Int)
final case class RaceChallengeRankingTbl private (id:Int,ranking:Int,point:Int)
final case class RaceTeamRewardTbl private (id:Int,level:Int,teamPoint:Seq[Int],personPointRequire:Int,coin:Int,diamond:Int,item:Seq[Int])
final case class RadarConfigTbl private (id:Int,config:Seq[Int],tip:String,field:String,singleValue:Int)
final case class RadarBattleTbl private (id:Int,name:String,attackRate:Int,lifeRate:Int,enemyStaff:Seq[Int],limit:Int,rewards:Seq[Int],star:Int,weight:Int)
final case class RadarDialogueTbl private (id:Int,img:String,animation:Int,roleName:String,text:String,beginWeight:Int,option1:Seq[String],option2:Seq[String],rewards:Int,isEnd:Int)
final case class RadarDialogueRequireTbl private (id:Int,tip:String,star1Require:Seq[Int],star2Require:Seq[Int],star3Require:Seq[Int],star4Require:Seq[Int],star5Require:Seq[Int],star1Reward:Seq[Int],star2Reward:Seq[Int],star3Reward:Seq[Int],star4Reward:Seq[Int],star5Reward:Seq[Int])
final case class RadarOrderTbl private (id:Int,starWeight:Seq[Int],rewards:Seq[Int],rewardRate:Seq[Int],requireRate:Seq[Int],rewardNum:Seq[Int])
final case class RadarOrderTextTbl private (id:Int,img:String,title:String,text:String)
final case class RecruitMissionTbl private (id:Int,reward:Seq[Int],require:Int,text:String)
final case class ReShopTbl private (id:Int,packageId:Int,day:Int,items:Seq[Int],dayText:String)
final case class RubbishRewardTbl private (id:Int,rewardType:Int,rewardId:Int,weight:Int,count:Seq[Int],qiwang:String)
final case class SaleStationConfigTbl private (id:Int,tip:String,field:String,config:Seq[String],isNumber:Int,isArray:Int)
final case class SaleStationBuffTbl private (id:Int,buffType:Int,valueType:Int,buffText:String)
final case class SaleStationJobTbl private (id:Int,jobType:Int,propertyRequire:Int,jobBuff:Seq[Int],propertyBuff:Seq[Int],propertyStep:Int)
final case class SaleStationTechTbl private (id:Int,jobType:Int,name:String,img:String)
final case class SaleStationTechBuffTbl private (id:Int,unlockLevel:Int,techId:Int,techLv:Int,techLvConvert:Long,require:Seq[Int],desc:String,techBuff:Seq[Int],unlockCombo:Int,unlockFormulaInCombo:Seq[Int],unlockComboLvLimit:Int)
final case class SaleStationComboTbl private (id:Int,name:String,kind:Int,unlockLevel:Int,formulas:Seq[Int],unlockRequire:Seq[Int],unlockCost:Seq[Int],expRequire:String,coinBuff:String,trophyBuff:String)
final case class FacilityTbl private (id:Int,name:String,prefab:Seq[String],image:String,kind:Int,area:Int,unlockLevel:Int,condition:Seq[Int],tagImg:String,formula:Seq[Int],description:String,zIndex:Int)
final case class FacilityAttrTbl private (id:Int,facilityId:Int,kind:Int,upgradeCoin:Seq[Int],upgradeDiamond:Seq[Int],upgradeMaterial:Seq[Int],upgradeCount:Seq[Int],upgradeReward:Seq[Int],condition:Seq[Int],powerRecover:Seq[Int],attribute:Seq[String],vedioCount:Seq[String])
final case class FormulaAttrTbl private (id:Int,formulaID:Int,name:String,level:Int,trophy:Int,condition:Seq[Int],time:Int,inputMaterial:Seq[Int],inputQuantity:Seq[Int],price:Int)
final case class EventMapTbl private (id:Int,name:String,mapType:Int,mapLevel:Int,condition:Int,eventIds:Seq[Int],time:Int,reward:Seq[Int],randomReward:Seq[Int],randomProbability:Seq[Int],lvRequire:Int,weight:Int,pic:String,quality:Int)
final case class EventTbl private (id:Int,name:String,description:String,tpye:Int,triggerCondition:Seq[Int],probability:Int,demand:Seq[Int],coinReward:String,diamondReward:Int,materialReward:Seq[Int])
final case class SignInTbl private (id:Int,rewardID:Int,rewardCount:Int)
final case class StatueTbl private (id:Int,level:Int,coin:Long,items:Seq[Int],statueLevel:Int)
final case class StatueItemTbl private (id:Int,name:String,img:String,smailImg:String,buffType:Int,buffTargetId:Int,valueType:Int,buffValue:Seq[Int],buffDescription:String,products:String,oldMakeRequireCoin:Int,makeRequireCoin:Int,makeRequireItems:Seq[Int],unlockLevel:Int)
final case class StatueUpLevelTbl private (id:Int,level:Int,requireCoin:Int,upgradeItems_1:Seq[Int],upgradeItems_2:Seq[Int],upgradeItems_3:Seq[Int],upgradeItems_4:Seq[Int])
final case class StatueQualityTbl private (id:Int,quality:Int,level:Int)
final case class EmployeeStatueSlotTbl private (id:Int,statueSlot:Int,unlockLv:Int)
final case class SurmountTbl private (id:Int,lv:Int,employeeQuality:Int,attack:Int,max_Life:Int,crit:Int,crit_Damage:Int,crit_Immune:Int,agility:Int,hit:Int,consume:Int)
final case class SurmountConsumeTbl private (id:Int,lv:Int,employeeQuality:Int,attackConsume:Int,max_LifeConsume:Int,critConsume:Int,crit_DamageConsume:Int,crit_ImmuneConsume:Int,agilityConsume:Int,hitConsume:Int,goldConsume:Int)
final case class SystemUnlockTbl private (id:Int,kind:Seq[String],missionId:Seq[Int],isShow:Int,title:String,node:String)
final case class TalentEffectTbl private (id:Int,skillCode:String,buffLevel:Int,bufftype:Int,buffDes:String,buffVal:Int,buffCost:Int,coinCost:Int)
final case class ThiefRewardTbl private (id:Int,rewardType:Int,rewardId:Int,weight:Int,count:Seq[Int],qiwang:String)
final case class TowerChallengeTbl private (id:Int,towerLv:Int,staff:Seq[Int],item:Seq[Int],hangupReward:Seq[Int],randomReward:Seq[Int],randomProbability:Seq[Int],limit:Int)
final case class TowerMonsterTbl private (id:Int,name:String,img:String,attack:Int,negotiation:Int,quality:Int,hit:Int,agility:Int,crit:Int,crit_immune:Int,damage_enforce:Int,defend:Int,crit_damage:Int,cirt_resistance:Int,skills:Seq[Int],skillPow:Int)
final case class TreasureChestTbl private (id:Int,name:String,img:String,openTime:Int,openDiamond:Int,quality:Int,rewardText:Seq[String],rewardPng:Seq[String],coin:Seq[Int],diamond:Seq[Int],collection:Seq[Int],materialProbability:Seq[Int],materialId:Seq[Int],materialMin:Seq[Int],materialMax:Seq[Int],description:String,point:Int)
final case class TreasureChestPointTbl private (id:Int,point:Int,reward:Seq[Int])
final case class VideoRewardTbl private (id:Int,reward:Seq[Int],employee:Int,video:Int,point:Int,packImg:String)
final case class WarOrderTbl private (id:Int,name:String,lv:Int,condition:Seq[Int],reward:Seq[Int],description:String)
final case class WarOrderConfigTbl private (id:Int,warOrderName:String,packageId:Int,bannerImg:String,valueTxt:Seq[String],imgs:Seq[String],fundTime:Seq[String],unlockTip:String)
final case class YearBeastTbl private (id:Int,need:Seq[Int],coin:Int,diamond:Int,item:Seq[Int],chest:Seq[Int],limit:Int,times:Int,level:Int,staff:Seq[Int])
final case class YearMonsterTbl private (id:Int,name:String,img:String,negotiation:Int,quality:Int,hit:Int,agility:Int,crit:Int,defend:Int,attack:Int)
final case class PeakArenaShopTbl private (id:Int,kind:Int,rewardId:Int,count:Int,limit:Int,price:Int,condition:Int,costId:Int,coin:Int)
final case class ExchangeTaskTbl private (id:Int,day:Int,demandType:Int,targetId:Int,require:Int,extraRequire:Seq[Int],description:String,rewardCount:Seq[Int])
final case class ExchangeShopTbl private (id:Int,materiai:Seq[Int],money:Int,limit:Int,tip:String)
final case class BattleMapTbl private (id:Int,staff:Seq[Int],floor:Seq[Int],facility:Int,coin:Int,diamond:Int,item:Seq[Int],chest:Seq[Int])
final case class MonsterTbl private (id:Int,name:String,img:String,attack:Int,negotiation:Int,quality:Int,floor:Seq[Int],hit:Int,agility:Int,crit:Int,crit_immune:Int,damage_enforce:Int,defend:Int,crit_damage:Int,cirt_resistance:Int,skills:Seq[Int],negotiation05:Int) extends BaseMonsterTbl
final case class ChallengePassMapTbl private (id:Int,chapter:Int,col00:String,col01:String,col02:String,col03:String,col04:String)
final case class ChallengePassInfoTbl private (id:Int,chapter:Int,name:String,staff:Seq[Int],mapName:String,coin:Int,diamond:Int,item:Seq[Int],chest:Seq[Int],missionLevel:Int,all:Int)
final case class ChallengePassMonsterTbl private (id:Int,name:String,img:String,attack:Int,negotiation:Int,quality:Int,hit:Int,agility:Int,crit:Int,crit_immune:Int,damage_enforce:Int,defend:Int,crit_damage:Int,cirt_resistance:Int,skills:Seq[Int],skillPow:Int)
final case class NewsTbl private (id:Int,weight:Int,description:String,scaleType:Seq[Int],targetId:Seq[Int],scale1:Seq[Int],scale2:Seq[Int],scale3:Seq[Int],scale4:Seq[Int],scale5:Seq[Int],start:Int,duration:Int)
final case class DialogueTbl private (id:Int,using:String,triggerCondition:Seq[Int],triggerEvent:String,guide:Seq[Int],count:Int,roleId:Seq[Int],images:Seq[String],content:Seq[String])
final case class MiniGameAwardTbl private (id:Int,material:Seq[Int])
final case class EmployeePropertyEffectTbl private (id:Int,section:Int,facilityCapacity:Int,exploreProduce:Int,facilityCrit:Int,makeCrit:Int,exploreProbability:Int,facilityTimeReduce:Int,makeTimeReduce:Int,exploreTimeReduce:Int)
final case class LuckySpinTbl private (id:Int,name:String,reward:Seq[Int],weight:Int)
final case class LuckySpinshopTbl private (id:Int,kind:Int,rewardId:Int,count:Int,limit:Int,price:Int,condition:Int,costId:Int,coin:Int)
final case class RecruitActivityRewardTbl private (id:Int,activityCode:Int,reward:Seq[Int],count:Int)
final case class RecruitActivityConfigTbl private (id:Int,activityCode:Int,kind:Int,time:Seq[Long])
final case class NewPlayerSevenDayMissionTbl private (id:Int,activityCode:Int,day:Int,packageId:Int,demandType:Int,targetId:Int,require:Int,extraRequire:Seq[Int],description:String,reward:Seq[Int]) extends BaseMissionTbl
final case class NewPlayerSevenDayRewardTbl private (id:Int,activityCode:Int,pointRequire:Int,reward:Seq[Int])
final case class NewPlayerSevenDayConfigTbl private (id:Int,activityCode:Int,pointItem:Int,kind:String,fundTime:Seq[String],title:String,desc:String,entrance:String,theme:String)
final case class NewPlayerRisePackageTbl private (id:Int,nextPackage:Int,duration:Int,reward:Seq[Int],packageId:Int,basePurchaseCount:Int,groupPerHour:Int,price:Int)
final case class FirstpackageTbl private (id:Int,day:Int,material:Seq[Int],coin:Int,diamond:Int)
final case class RaceEnemyTbl private (id:Int,level:Int,role:Seq[Int],negotiation:Seq[Int])
final case class SeedTbl private (id:Int,name:String,quality:Int,qualityWeight:Seq[Int],consume:Seq[Int],consumeCout:Seq[Int],growthTime:Int,addQualityWeight:Seq[Int],plantSeedlingId:Seq[Int],costGold:Int,img:String,spine:String,description:String,acquisitionPath:String)
final case class PlantSeedlingTbl private (id:Int,name:String,quality:Int,aptitudes:Seq[Int],yieldCount:Seq[Int],growthTime:Seq[Int],madeUpArticlesID:Seq[Int],img:String,spine:String,description:String)
final case class FlowerTbl private (id:Int,name:String,quality:Int,flowerQualifications:Seq[Int],sellingPrice:Seq[Int],img:String,spine:String,description:String,colour:Int)
final case class PetEggsTbl private (id:Int,name:String,quality:Int,qualityWeight:Seq[Int],consume:Seq[Int],consumeCout:Seq[Int],growthTime:Int,addQualityWeight:Seq[Int],plantSeedlingId:Seq[Int],costGold:Long,img:String,spine:String,description:String,acquisitionPath:String)
final case class PetSeedlingTbl private (id:Int,name:String,quality:Int,aptitudes:Seq[Int],yieldCount:Seq[Int],growthTime:Seq[Int],madeUpArticlesID:Int,img:String,spine:String,description:String)
final case class PetTbl private (id:Int,name:String,quality:Int,sellingPrice:Seq[Int],skils:Seq[Int],skilsWeight:Seq[Int],img:String,spine:String,description:String)
final case class PlantUnlockTbl private (id:Int,plantId:Int,kind:Int,precondition:Int,unlicklv:Int,unlickCondition:Seq[Int])
final case class ManorMakeFormulaTbl private (id:Int,kind:Int,allPurposeWeight:Int,name:String,quality:Seq[Int],aptitudes:Seq[Int],materialArr:Seq[Int],sellingPrice:Seq[Int],qualitySelling:Seq[Int],skill:Seq[Int],skillWeight:Seq[Int],img:String,description:String)
final case class MaterialTbl private (id:Int,name:String,image:String,kind:Int,quality:Int,condition:Seq[Int],facilityLevel:Seq[Int],price:Int,description:String,descriptionX:String,descriptionY:String,employeeId:Int,comp:Seq[Int],compReverse:Seq[Int],selectableReward:Seq[Int])
final case class AncientTreeLevelTbl private (id:Int,period:Int,rank:Int,star:Int,dewRequire:Int,require:Seq[Int],reward:Seq[Int],selectableReward:Seq[Int],selectableCount:Int,afkReward1:Seq[Int],afkReward2:Seq[Int],afkReward3:Seq[Int],waterCost:Seq[Int],waterReward:Seq[Int])
final case class AncientTreePeriodTbl private (id:Int,period:Int,img:String,name:String)
final case class PackRuleTbl private (id:Int,tip:String,ruleCode:Int,triggerEvent:Seq[String],triggerPredicate:Seq[String],playerClass:Seq[Int],packageId:Seq[Int],duration:Int,limit:Int,group:Int,entranceImg:String,titleImg:String)
final case class LevelPackageTbl private (id:Int,packName:String,missionLv:Int,duration:Int,reward:Seq[Int],packageId:Int,showType:Int,img:String,price:Int)
final case class RuleTextTbl private (id:Int,config:Seq[String],tip:String,field:String)
final case class NewPlayerPackageTbl private (id:Int,packName:String,reward:Seq[Int],packageId:Int,compatibleMark:String,showType:Int,img:String)
final case class FundtableTbl private (id:Int,day:Int,freeGet:Seq[Int],freeDiamond:Int,freeCoin:Int,topupGet:Seq[Int],topupDiamond:Int,topupCoin:Int)
final case class Fundtable2Tbl private (id:Int,day:Int,freeGet:Seq[Int],freeDiamond:Int,freeCoin:Int,topupGet:Seq[Int],topupDiamond:Int,topupCoin:Int)
final case class NewYearFundTbl private (id:Int,day:Int,freeGet:Seq[Int],freeDiamond:Int,freeCoin:Int,topupGet:Seq[Int],topupDiamond:Int,topupCoin:Int)
final case class FundRewardTbl private (id:Int,fundCode:Int,day:Int,freeItem:Seq[Int],rechargeItem:Seq[Int])
final case class FundConfigTbl private (id:Int,fundCode:Int,kind:String,packageId:Int,valueTxt:String,toggleImg:String,fundName:String,entranceImg:String,imgs:Seq[String],fundTime:Seq[String],fundTimeStr:String)

object AreanaDailyRewardTbl{
	def apply(tblRow:String): AreanaDailyRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rank= TblTool.toIntList(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val item= TblTool.toIntList(col(4))
		AreanaDailyRewardTbl(id,rank,coin,diamond,item)
    }
}
object AreanaRankRewardTbl{
	def apply(tblRow:String): AreanaRankRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rank= TblTool.toIntList(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val item= TblTool.toIntList(col(4))
		AreanaRankRewardTbl(id,rank,coin,diamond,item)
    }
}
object AreanaShopTbl{
	def apply(tblRow:String): AreanaShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val count= TblTool.toInt(col(3))
		val limit= TblTool.toInt(col(4))
		val price= TblTool.toInt(col(5))
		val condition= TblTool.toInt(col(6))
		val costId= TblTool.toInt(col(7))
		val coin= TblTool.toInt(col(8))
		AreanaShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
    }
}
object ArenaPointRewardTbl{
	def apply(tblRow:String): ArenaPointRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val point= TblTool.toIntList(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val item= TblTool.toIntList(col(4))
		ArenaPointRewardTbl(id,point,coin,diamond,item)
    }
}
object ArenaDailyPointRewardTbl{
	def apply(tblRow:String): ArenaDailyPointRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val point= TblTool.toIntList(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val item= TblTool.toIntList(col(4))
		ArenaDailyPointRewardTbl(id,point,coin,diamond,item)
    }
}
object PeakArenaRewardTbl{
	def apply(tblRow:String): PeakArenaRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val season= TblTool.toInt(col(1))
		val win= TblTool.toInt(col(2))
		val coin= TblTool.toInt(col(3))
		val diamond= TblTool.toInt(col(4))
		val item= TblTool.toIntList(col(5))
		PeakArenaRewardTbl(id,season,win,coin,diamond,item)
    }
}
object BanquetLvRewardTbl{
	def apply(tblRow:String): BanquetLvRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val lv= TblTool.toInt(col(1))
		val exp= TblTool.toInt(col(2))
		val reward= TblTool.toIntList(col(3))
		val img= TblTool.toString(col(4))
		BanquetLvRewardTbl(id,lv,exp,reward,img)
    }
}
object BanquetRankRewardTbl{
	def apply(tblRow:String): BanquetRankRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val point= TblTool.toIntList(col(1))
		val reward= TblTool.toIntList(col(2))
		BanquetRankRewardTbl(id,point,reward)
    }
}
object BanquetShopTbl{
	def apply(tblRow:String): BanquetShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val shopType= TblTool.toInt(col(1))
		val materiai= TblTool.toIntList(col(2))
		val unlock= TblTool.toInt(col(3))
		val integral= TblTool.toInt(col(4))
		val diamond= TblTool.toInt(col(5))
		val pinkDiamond= TblTool.toInt(col(6))
		val limit= TblTool.toInt(col(7))
		val tip= TblTool.toString(col(8))
		BanquetShopTbl(id,shopType,materiai,unlock,integral,diamond,pinkDiamond,limit,tip)
    }
}
object BanquetTaskTbl{
	def apply(tblRow:String): BanquetTaskTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val demandType= TblTool.toInt(col(2))
		val targetId= TblTool.toInt(col(3))
		val require= TblTool.toInt(col(4))
		val extraRequire= TblTool.toIntList(col(5))
		val description= TblTool.toString(col(6))
		val rewardCount= TblTool.toIntList(col(7))
		val score= TblTool.toInt(col(8))
		BanquetTaskTbl(id,day,demandType,targetId,require,extraRequire,description,rewardCount,score)
    }
}
object BattleSkillTbl{
	def apply(tblRow:String): BattleSkillTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val tip= TblTool.toString(col(1))
		val triggerType= TblTool.toIntList(col(2))
		val triggerParams= TblTool.toIntList(col(3))
		val triggerProbability= TblTool.toString(col(4))
		val targetType= TblTool.toInt(col(5))
		val skillType= TblTool.toInt(col(6))
		val skillValueType= TblTool.toInt(col(7))
		val skillValue= TblTool.toInt(col(8))
		val buffLifeCycleType= TblTool.toInt(col(9))
		val buffMaxLayer= TblTool.toInt(col(10))
		val extraParams= TblTool.toIntList(col(11))
		val buffBaseTarget= TblTool.toInt(col(12))
		BattleSkillTbl(id,tip,triggerType,triggerParams,triggerProbability,targetType,skillType,skillValueType,skillValue,buffLifeCycleType,buffMaxLayer,extraParams,buffBaseTarget)
    }
}
object ChallengeHangupTbl{
	def apply(tblRow:String): ChallengeHangupTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val challengeLv= TblTool.toInt(col(1))
		val hangupReward= TblTool.toIntList(col(2))
		val randomReward= TblTool.toIntList(col(3))
		val randomProbability= TblTool.toIntList(col(4))
		ChallengeHangupTbl(id,challengeLv,hangupReward,randomReward,randomProbability)
    }
}
object ChargeTbl{
	def apply(tblRow:String): ChargeTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val originPrice= TblTool.toInt(col(2))
		val price= TblTool.toInt(col(3))
		val coin= TblTool.toInt(col(4))
		val diamond= TblTool.toInt(col(5))
		val extraDiamond= TblTool.toInt(col(6))
		val material= TblTool.toIntList(col(7))
		val priceLabel= TblTool.toString(col(8))
		val sku= TblTool.toString(col(9))
		val name= TblTool.toString(col(10))
		val currencyCode= TblTool.toString(col(11))
		val desc= TblTool.toString(col(12))
		val pngName= TblTool.toString(col(13))
		val youYiExtendParams= TblTool.toString(col(14))
		val marIOS= TblTool.toString(col(15))
		ChargeTbl(id,kind,originPrice,price,coin,diamond,extraDiamond,material,priceLabel,sku,name,currencyCode,desc,pngName,youYiExtendParams,marIOS)
    }
}
object CollectionTbl{
	def apply(tblRow:String): CollectionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val quality= TblTool.toInt(col(3))
		val description= TblTool.toString(col(4))
		val treasureChest= TblTool.toIntList(col(5))
		val weight= TblTool.toIntList(col(6))
		CollectionTbl(id,name,img,quality,description,treasureChest,weight)
    }
}
object CollectionBuffTbl{
	def apply(tblRow:String): CollectionBuffTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val collectionId= TblTool.toInt(col(1))
		val lv= TblTool.toInt(col(2))
		val buff1= TblTool.toIntList(col(3))
		val buffDescription1= TblTool.toString(col(4))
		val buff2= TblTool.toIntList(col(5))
		val buffDescription2= TblTool.toString(col(6))
		val buff3= TblTool.toIntList(col(7))
		val buffDescription3= TblTool.toString(col(8))
		CollectionBuffTbl(id,collectionId,lv,buff1,buffDescription1,buff2,buffDescription2,buff3,buffDescription3)
    }
}
object CollectionExpTbl{
	def apply(tblRow:String): CollectionExpTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val quality= TblTool.toInt(col(1))
		val lv= TblTool.toInt(col(2))
		val exp= TblTool.toInt(col(3))
		CollectionExpTbl(id,quality,lv,exp)
    }
}
object ConfigTbl{
	def apply(tblRow:String): ConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val cfg= TblTool.toIntList(col(2))
		ConfigTbl(id,name,cfg)
    }
}
object GameConfigTbl{
	def apply(tblRow:String): GameConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val tip= TblTool.toString(col(1))
		val config= TblTool.toStringList(col(2))
		val configPath= TblTool.toString(col(3))
		val adaptor= TblTool.toString(col(4))
		GameConfigTbl(id,tip,config,configPath,adaptor)
    }
}
object BuffConfigTbl{
	def apply(tblRow:String): BuffConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val buffType= TblTool.toInt(col(1))
		val tip= TblTool.toString(col(2))
		val config= TblTool.toString(col(3))
		val raceConfig= TblTool.toString(col(4))
		val finalType= TblTool.toString(col(5))
		BuffConfigTbl(id,buffType,tip,config,raceConfig,finalType)
    }
}
object CumulativeRechargeTbl{
	def apply(tblRow:String): CumulativeRechargeTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val lv= TblTool.toInt(col(1))
		val lvName= TblTool.toString(col(2))
		val chargeCumulative= TblTool.toInt(col(3))
		val chargeRewardIdList= TblTool.toIntList(col(4))
		val chargeRewardCountList= TblTool.toIntList(col(5))
		val skills= TblTool.toIntList(col(6))
		val tips= TblTool.toString(col(7))
		CumulativeRechargeTbl(id,lv,lvName,chargeCumulative,chargeRewardIdList,chargeRewardCountList,skills,tips)
    }
}
object ActivityGatherTbl{
	def apply(tblRow:String): ActivityGatherTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val material= TblTool.toIntList(col(4))
		val priceLabel= TblTool.toString(col(5))
		val name= TblTool.toString(col(6))
		val originPrice= TblTool.toInt(col(7))
		ActivityGatherTbl(id,activityCode,coin,diamond,material,priceLabel,name,originPrice)
    }
}
object ActivityGatherFreeTbl{
	def apply(tblRow:String): ActivityGatherFreeTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val material= TblTool.toIntList(col(4))
		val priceLabel= TblTool.toString(col(5))
		val name= TblTool.toString(col(6))
		val originPrice= TblTool.toInt(col(7))
		ActivityGatherFreeTbl(id,activityCode,coin,diamond,material,priceLabel,name,originPrice)
    }
}
object NewActivityTbl{
	def apply(tblRow:String): NewActivityTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val material= TblTool.toIntList(col(4))
		val priceLabel= TblTool.toString(col(5))
		val name= TblTool.toString(col(6))
		val originPrice= TblTool.toInt(col(7))
		NewActivityTbl(id,activityCode,coin,diamond,material,priceLabel,name,originPrice)
    }
}
object EmployeeTbl{
	def apply(tblRow:String): EmployeeTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val isShow= TblTool.toInt(col(2))
		val img= TblTool.toString(col(3))
		val frag= TblTool.toIntList(col(4))
		val quality= TblTool.toInt(col(5))
		val unique= TblTool.toInt(col(6))
		val apearWeight= TblTool.toInt(col(7))
		val fragWeightTip= TblTool.toString(col(8))
		val skillGet= TblTool.toIntList(col(9))
		val specialSkill= TblTool.toIntList(col(10))
		val skills= TblTool.toIntList(col(11))
		val descriptions= TblTool.toStringList(col(12))
		val priceType= TblTool.toInt(col(13))
		val price= TblTool.toInt(col(14))
		val propertyOffset= TblTool.toIntList(col(15))
		val baseProperty= TblTool.toIntList(col(16))
		val propertyGrowMin= TblTool.toIntList(col(17))
		val propertyGrowMax= TblTool.toIntList(col(18))
		val accessPath= TblTool.toString(col(19))
		val fragWeight= TblTool.toInt(col(20))
		EmployeeTbl(id,name,isShow,img,frag,quality,unique,apearWeight,fragWeightTip,skillGet,specialSkill,skills,descriptions,priceType,price,propertyOffset,baseProperty,propertyGrowMin,propertyGrowMax,accessPath,fragWeight)
    }
}
object SkillsTbl{
	def apply(tblRow:String): SkillsTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val quality= TblTool.toInt(col(3))
		val buffType= TblTool.toIntList(col(4))
		val description= TblTool.toStringList(col(5))
		val negotiation= TblTool.toInt(col(6))
		val explore= TblTool.toInt(col(7))
		val show= TblTool.toInt(col(8))
		SkillsTbl(id,name,img,quality,buffType,description,negotiation,explore,show)
    }
}
object EmployeeExpTbl{
	def apply(tblRow:String): EmployeeExpTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val expRequire= TblTool.toInt(col(2))
		EmployeeExpTbl(id,level,expRequire)
    }
}
object EmployeePrefixTbl{
	def apply(tblRow:String): EmployeePrefixTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val propertyType= TblTool.toInt(col(1))
		val qualityRequire= TblTool.toInt(col(2))
		val prefix= TblTool.toString(col(3))
		EmployeePrefixTbl(id,propertyType,qualityRequire,prefix)
    }
}
object EmployeeFragTbl{
	def apply(tblRow:String): EmployeeFragTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val quality= TblTool.toInt(col(1))
		val lv= TblTool.toIntList(col(2))
		val require= TblTool.toIntList(col(3))
		val grow= TblTool.toIntList(col(4))
		val fragReturn= TblTool.toInt(col(5))
		EmployeeFragTbl(id,quality,lv,require,grow,fragReturn)
    }
}
object UpStarTbl{
	def apply(tblRow:String): UpStarTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val star= TblTool.toInt(col(1))
		val number= TblTool.toInt(col(2))
		val ups= TblTool.toInt(col(3))
		val upss= TblTool.toInt(col(4))
		UpStarTbl(id,star,number,ups,upss)
    }
}
object StarBattleTbl{
	def apply(tblRow:String): StarBattleTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val star= TblTool.toInt(col(1))
		val quality= TblTool.toInt(col(2))
		val hit= TblTool.toInt(col(3))
		val agility= TblTool.toInt(col(4))
		val crit= TblTool.toInt(col(5))
		val damage_enforce= TblTool.toInt(col(6))
		val defend= TblTool.toInt(col(7))
		val negotiation= TblTool.toInt(col(8))
		StarBattleTbl(id,star,quality,hit,agility,crit,damage_enforce,defend,negotiation)
    }
}
object EnemyBattleTbl{
	def apply(tblRow:String): EnemyBattleTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rank= TblTool.toInt(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val item= TblTool.toIntList(col(4))
		val chest= TblTool.toIntList(col(5))
		val score= TblTool.toInt(col(6))
		EnemyBattleTbl(id,rank,coin,diamond,item,chest,score)
    }
}
object EnemyShopTbl{
	def apply(tblRow:String): EnemyShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val frag= TblTool.toInt(col(3))
		val count= TblTool.toInt(col(4))
		val price= TblTool.toInt(col(5))
		EnemyShopTbl(id,kind,rewardId,frag,count,price)
    }
}
object ForceGuideTbl{
	def apply(tblRow:String): ForceGuideTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val next= TblTool.toInt(col(1))
		val back= TblTool.toInt(col(2))
		val tip= TblTool.toString(col(3))
		val triggerCondition= TblTool.toStringList(col(4))
		val guideEnd= TblTool.toStringList(col(5))
		val pending= TblTool.toInt(col(6))
		val saveData= TblTool.toInt(col(7))
		val closeGuideWindow= TblTool.toInt(col(8))
		val hideGuide= TblTool.toInt(col(9))
		val node= TblTool.toString(col(10))
		val specialDeal= TblTool.toString(col(11))
		val xOffset= TblTool.toInt(col(12))
		val yOffset= TblTool.toInt(col(13))
		val tipInBottom= TblTool.toInt(col(14))
		val unBlock= TblTool.toInt(col(15))
		ForceGuideTbl(id,next,back,tip,triggerCondition,guideEnd,pending,saveData,closeGuideWindow,hideGuide,node,specialDeal,xOffset,yOffset,tipInBottom,unBlock)
    }
}
object GlobalActivityGatherTbl{
	def apply(tblRow:String): GlobalActivityGatherTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val pakageIds= TblTool.toIntList(col(2))
		val activityCode= TblTool.toInt(col(3))
		val item= TblTool.toInt(col(4))
		val employee= TblTool.toInt(col(5))
		val bannerImg= TblTool.toString(col(6))
		val entranceImg= TblTool.toString(col(7))
		val tip= TblTool.toString(col(8))
		val max= TblTool.toInt(col(9))
		val maxBuy= TblTool.toInt(col(10))
		val time= TblTool.toStringList(col(11))
		val activityGatherDes= TblTool.toStringList(col(12))
		val timeStr= TblTool.toStringList(col(13))
		val weight_1= TblTool.toIntList(col(14))
		val weight_2= TblTool.toIntList(col(15))
		val weight_3= TblTool.toIntList(col(16))
		val weight_4= TblTool.toIntList(col(17))
		val weight_5= TblTool.toIntList(col(18))
		val weight_6= TblTool.toIntList(col(19))
		val weight_7= TblTool.toIntList(col(20))
		val weight_8= TblTool.toIntList(col(21))
		val weight_9= TblTool.toIntList(col(22))
		val weight_10= TblTool.toIntList(col(23))
		GlobalActivityGatherTbl(id,kind,pakageIds,activityCode,item,employee,bannerImg,entranceImg,tip,max,maxBuy,time,activityGatherDes,timeStr,weight_1,weight_2,weight_3,weight_4,weight_5,weight_6,weight_7,weight_8,weight_9,weight_10)
    }
}
object IntegralRewardTbl{
	def apply(tblRow:String): IntegralRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val lv= TblTool.toInt(col(1))
		val exp= TblTool.toInt(col(2))
		val reward= TblTool.toIntList(col(3))
		IntegralRewardTbl(id,lv,exp,reward)
    }
}
object IntegralTaskTbl{
	def apply(tblRow:String): IntegralTaskTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val demandType= TblTool.toInt(col(1))
		val startRequire= TblTool.toInt(col(2))
		val step= TblTool.toIntList(col(3))
		val require= TblTool.toInt(col(4))
		val extraRequire= TblTool.toIntList(col(5))
		val description= TblTool.toString(col(6))
		val rewardCount= TblTool.toIntList(col(7))
		val targetId= TblTool.toInt(col(8))
		IntegralTaskTbl(id,demandType,startRequire,step,require,extraRequire,description,rewardCount,targetId)
    }
}
object IntegralChestTbl{
	def apply(tblRow:String): IntegralChestTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val openTime= TblTool.toInt(col(3))
		val openDiamond= TblTool.toInt(col(4))
		val quality= TblTool.toInt(col(5))
		val rewardText= TblTool.toStringList(col(6))
		val rewardPng= TblTool.toStringList(col(7))
		val materialProbability= TblTool.toIntList(col(8))
		val materialId= TblTool.toIntList(col(9))
		val materialMin= TblTool.toIntList(col(10))
		val materialMax= TblTool.toIntList(col(11))
		val lvCoefficient= TblTool.toIntList(col(12))
		val description= TblTool.toString(col(13))
		val point= TblTool.toInt(col(14))
		IntegralChestTbl(id,name,img,openTime,openDiamond,quality,rewardText,rewardPng,materialProbability,materialId,materialMin,materialMax,lvCoefficient,description,point)
    }
}
object MaterialShopTbl{
	def apply(tblRow:String): MaterialShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val materialId= TblTool.toInt(col(1))
		val moneyPrice= TblTool.toInt(col(2))
		val diamondPrice= TblTool.toInt(col(3))
		val weight= TblTool.toInt(col(4))
		val countRange= TblTool.toIntList(col(5))
		val qiwang= TblTool.toString(col(6))
		MaterialShopTbl(id,materialId,moneyPrice,diamondPrice,weight,countRange,qiwang)
    }
}
object MineRewardTbl{
	def apply(tblRow:String): MineRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rewardType= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val weight= TblTool.toInt(col(3))
		val count= TblTool.toIntList(col(4))
		val qiwang= TblTool.toString(col(5))
		MineRewardTbl(id,rewardType,rewardId,weight,count,qiwang)
    }
}
object MineMapAreaTbl{
	def apply(tblRow:String): MineMapAreaTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val areaID= TblTool.toInt(col(1))
		val unlockFloor= TblTool.toIntList(col(2))
		val col1= TblTool.toInt(col(3))
		val col2= TblTool.toInt(col(4))
		val col3= TblTool.toInt(col(5))
		val col4= TblTool.toInt(col(6))
		val col5= TblTool.toInt(col(7))
		val col6= TblTool.toInt(col(8))
		val weight= TblTool.toIntList(col(9))
		MineMapAreaTbl(id,areaID,unlockFloor,col1,col2,col3,col4,col5,col6,weight)
    }
}
object MineBattleMapTbl{
	def apply(tblRow:String): MineBattleMapTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val unlockFloor= TblTool.toIntList(col(2))
		val weight= TblTool.toInt(col(3))
		val guard= TblTool.toInt(col(4))
		val staff= TblTool.toIntList(col(5))
		val coin= TblTool.toInt(col(6))
		val diamond= TblTool.toInt(col(7))
		val item= TblTool.toIntList(col(8))
		val chest= TblTool.toIntList(col(9))
		val point= TblTool.toInt(col(10))
		val powerCost= TblTool.toInt(col(11))
		MineBattleMapTbl(id,name,unlockFloor,weight,guard,staff,coin,diamond,item,chest,point,powerCost)
    }
}
object MineMonsterTbl{
	def apply(tblRow:String): MineMonsterTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val quality= TblTool.toInt(col(3))
		val floor= TblTool.toIntList(col(4))
		val attack= TblTool.toInt(col(5))
		val negotiation= TblTool.toInt(col(6))
		val hit= TblTool.toInt(col(7))
		val agility= TblTool.toInt(col(8))
		val crit= TblTool.toInt(col(9))
		val crit_immune= TblTool.toInt(col(10))
		val defend= TblTool.toInt(col(11))
		val damage_enforce= TblTool.toInt(col(12))
		val crit_damage= TblTool.toInt(col(13))
		val cirt_resistance= TblTool.toInt(col(14))
		val skills= TblTool.toIntList(col(15))
		MineMonsterTbl(id,name,img,quality,floor,attack,negotiation,hit,agility,crit,crit_immune,defend,damage_enforce,crit_damage,cirt_resistance,skills)
    }
}
object MineShopTbl{
	def apply(tblRow:String): MineShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val count= TblTool.toInt(col(3))
		val limit= TblTool.toInt(col(4))
		val price= TblTool.toInt(col(5))
		val condition= TblTool.toInt(col(6))
		val costId= TblTool.toInt(col(7))
		val coin= TblTool.toInt(col(8))
		MineShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
    }
}
object AchievementMissionTbl{
	def apply(tblRow:String): AchievementMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val demandType= TblTool.toInt(col(1))
		val targetId= TblTool.toInt(col(2))
		val require= TblTool.toInt(col(3))
		val rewardFacility= TblTool.toIntList(col(4))
		val extraRequire= TblTool.toIntList(col(5))
		val description= TblTool.toString(col(6))
		val rewardCount= TblTool.toIntList(col(7))
		val specialEvent= TblTool.toString(col(8))
		AchievementMissionTbl(id,demandType,targetId,require,rewardFacility,extraRequire,description,rewardCount,specialEvent)
    }
}
object SubAchievementMissionTbl{
	def apply(tblRow:String): SubAchievementMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val demandType= TblTool.toInt(col(1))
		val targetId= TblTool.toInt(col(2))
		val require= TblTool.toInt(col(3))
		val rewardFacility= TblTool.toIntList(col(4))
		val extraRequire= TblTool.toIntList(col(5))
		val description= TblTool.toString(col(6))
		val rewardCount= TblTool.toIntList(col(7))
		val specialEvent= TblTool.toString(col(8))
		val insertAfter= TblTool.toInt(col(9))
		SubAchievementMissionTbl(id,demandType,targetId,require,rewardFacility,extraRequire,description,rewardCount,specialEvent,insertAfter)
    }
}
object MissionTbl{
	def apply(tblRow:String): MissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val icon= TblTool.toString(col(1))
		val level= TblTool.toInt(col(2))
		val levelName= TblTool.toString(col(3))
		val color= TblTool.toInt(col(4))
		val grid= TblTool.toIntList(col(5))
		val pre= TblTool.toIntList(col(6))
		val demandType= TblTool.toInt(col(7))
		val targetId= TblTool.toInt(col(8))
		val require= TblTool.toInt(col(9))
		val extraRequire= TblTool.toIntList(col(10))
		val description= TblTool.toString(col(11))
		val unlockFomulaId= TblTool.toInt(col(12))
		val unlockFacilityId= TblTool.toIntList(col(13))
		val unlockEmployee= TblTool.toIntList(col(14))
		val unlockFloor= TblTool.toInt(col(15))
		val buffReward= TblTool.toIntList(col(16))
		val trophyRequire= TblTool.toInt(col(17))
		val coinRequire= TblTool.toInt(col(18))
		val scienceDescription= TblTool.toString(col(19))
		val buffDescription= TblTool.toString(col(20))
		MissionTbl(id,icon,level,levelName,color,grid,pre,demandType,targetId,require,extraRequire,description,unlockFomulaId,unlockFacilityId,unlockEmployee,unlockFloor,buffReward,trophyRequire,coinRequire,scienceDescription,buffDescription)
    }
}
object MissionLvTbl{
	def apply(tblRow:String): MissionLvTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val levelName= TblTool.toString(col(2))
		val icon= TblTool.toString(col(3))
		val txt= TblTool.toString(col(4))
		val facilityLv= TblTool.toInt(col(5))
		val fomulaLv= TblTool.toInt(col(6))
		val bossOrderFormula= TblTool.toIntList(col(7))
		val bossOrderRequire= TblTool.toIntList(col(8))
		val yearBeastFormula= TblTool.toIntList(col(9))
		val yearBeastCount= TblTool.toIntList(col(10))
		val unlockMission= TblTool.toIntList(col(11))
		val trophyRequire= TblTool.toInt(col(12))
		val orderCount= TblTool.toIntList(col(13))
		val hamsterCount= TblTool.toInt(col(14))
		val takeAwayOrderCount= TblTool.toIntList(col(15))
		val unlockFloor= TblTool.toInt(col(16))
		val unlockFacilityId= TblTool.toIntList(col(17))
		val materialReduce= TblTool.toInt(col(18))
		val trophyMax= TblTool.toLong(col(19))
		val levelMax= TblTool.toInt(col(20))
		val coinFacility= TblTool.toInt(col(21))
		val skillPoint= TblTool.toInt(col(22))
		val salesStationOrderCount= TblTool.toIntList(col(23))
		MissionLvTbl(id,level,levelName,icon,txt,facilityLv,fomulaLv,bossOrderFormula,bossOrderRequire,yearBeastFormula,yearBeastCount,unlockMission,trophyRequire,orderCount,hamsterCount,takeAwayOrderCount,unlockFloor,unlockFacilityId,materialReduce,trophyMax,levelMax,coinFacility,skillPoint,salesStationOrderCount)
    }
}
object DailyMissionTbl{
	def apply(tblRow:String): DailyMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val demandType= TblTool.toInt(col(1))
		val unlock= TblTool.toInt(col(2))
		val require= TblTool.toInt(col(3))
		val description= TblTool.toString(col(4))
		val rewardCount= TblTool.toIntList(col(5))
		val targetId= TblTool.toInt(col(6))
		val extraRequire= TblTool.toIntList(col(7))
		DailyMissionTbl(id,demandType,unlock,require,description,rewardCount,targetId,extraRequire)
    }
}
object NewbieTaskTbl{
	def apply(tblRow:String): NewbieTaskTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val demandType= TblTool.toInt(col(1))
		val targetId= TblTool.toInt(col(2))
		val require= TblTool.toInt(col(3))
		val extraRequire= TblTool.toIntList(col(4))
		val description= TblTool.toString(col(5))
		val progressAward= TblTool.toInt(col(6))
		NewbieTaskTbl(id,demandType,targetId,require,extraRequire,description,progressAward)
    }
}
object NewbieTaskAwardTbl{
	def apply(tblRow:String): NewbieTaskAwardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val progressDemand= TblTool.toInt(col(1))
		val freeRewardCount= TblTool.toIntList(col(2))
		val chargeRewardCount= TblTool.toIntList(col(3))
		NewbieTaskAwardTbl(id,progressDemand,freeRewardCount,chargeRewardCount)
    }
}
object BossOrderRewardTbl{
	def apply(tblRow:String): BossOrderRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activity= TblTool.toInt(col(1))
		val rewardType= TblTool.toIntList(col(2))
		val rewardCount= TblTool.toStringList(col(3))
		BossOrderRewardTbl(id,activity,rewardType,rewardCount)
    }
}
object NewYearMissionTbl{
	def apply(tblRow:String): NewYearMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val demandType= TblTool.toInt(col(2))
		val targetId= TblTool.toInt(col(3))
		val require= TblTool.toInt(col(4))
		val extraRequire= TblTool.toIntList(col(5))
		val description= TblTool.toString(col(6))
		val rewardCount= TblTool.toIntList(col(7))
		val score= TblTool.toInt(col(8))
		NewYearMissionTbl(id,day,demandType,targetId,require,extraRequire,description,rewardCount,score)
    }
}
object NewYearjigsawTbl{
	def apply(tblRow:String): NewYearjigsawTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val index= TblTool.toInt(col(1))
		val achieve= TblTool.toInt(col(2))
		val rewardCount= TblTool.toIntList(col(3))
		NewYearjigsawTbl(id,index,achieve,rewardCount)
    }
}
object JigsawPngTbl{
	def apply(tblRow:String): JigsawPngTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val index= TblTool.toInt(col(1))
		val cost= TblTool.toInt(col(2))
		val pngName= TblTool.toString(col(3))
		val rewardCount= TblTool.toIntList(col(4))
		JigsawPngTbl(id,index,cost,pngName,rewardCount)
    }
}
object RaceMissionTbl{
	def apply(tblRow:String): RaceMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val kind= TblTool.toInt(col(2))
		val missionLv= TblTool.toInt(col(3))
		val require= TblTool.toInt(col(4))
		val coin= TblTool.toInt(col(5))
		val point= TblTool.toInt(col(6))
		val stage= TblTool.toInt(col(7))
		val formula= TblTool.toIntList(col(8))
		RaceMissionTbl(id,name,kind,missionLv,require,coin,point,stage,formula)
    }
}
object RaceRankRewardTbl{
	def apply(tblRow:String): RaceRankRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val point= TblTool.toIntList(col(2))
		val coin= TblTool.toInt(col(3))
		val diamond= TblTool.toInt(col(4))
		val item= TblTool.toIntList(col(5))
		RaceRankRewardTbl(id,level,point,coin,diamond,item)
    }
}
object RaceShopTbl{
	def apply(tblRow:String): RaceShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val count= TblTool.toInt(col(3))
		val limit= TblTool.toInt(col(4))
		val price= TblTool.toInt(col(5))
		val condition= TblTool.toInt(col(6))
		val costId= TblTool.toInt(col(7))
		val coin= TblTool.toInt(col(8))
		RaceShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
    }
}
object RaceCaveTbl{
	def apply(tblRow:String): RaceCaveTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val quality= TblTool.toInt(col(2))
		val name= TblTool.toString(col(3))
		val img= TblTool.toString(col(4))
		val itemId= TblTool.toInt(col(5))
		val produce= TblTool.toInt(col(6))
		val guard= TblTool.toInt(col(7))
		val point= TblTool.toInt(col(8))
		RaceCaveTbl(id,level,quality,name,img,itemId,produce,guard,point)
    }
}
object RaceMonsterTbl{
	def apply(tblRow:String): RaceMonsterTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val quality= TblTool.toInt(col(3))
		val attack= TblTool.toInt(col(4))
		val negotiation= TblTool.toInt(col(5))
		val hit= TblTool.toInt(col(6))
		val agility= TblTool.toInt(col(7))
		val crit= TblTool.toInt(col(8))
		val crit_immune= TblTool.toInt(col(9))
		val damage_enforce= TblTool.toInt(col(10))
		val defend= TblTool.toInt(col(11))
		val crit_damage= TblTool.toInt(col(12))
		val cirt_resistance= TblTool.toInt(col(13))
		val skills= TblTool.toIntList(col(14))
		val skillPow= TblTool.toInt(col(15))
		val level= TblTool.toInt(col(16))
		val name01= TblTool.toString(col(17))
		RaceMonsterTbl(id,name,img,quality,attack,negotiation,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,skillPow,level,name01)
    }
}
object RaceFacilityAttrTbl{
	def apply(tblRow:String): RaceFacilityAttrTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val facilityId= TblTool.toInt(col(1))
		val kind= TblTool.toInt(col(2))
		val upgradeCoin= TblTool.toIntList(col(3))
		val upgradeReward= TblTool.toIntList(col(4))
		val attribute= TblTool.toStringList(col(5))
		RaceFacilityAttrTbl(id,facilityId,kind,upgradeCoin,upgradeReward,attribute)
    }
}
object RaceFormulaAttrTbl{
	def apply(tblRow:String): RaceFormulaAttrTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val formulaID= TblTool.toInt(col(1))
		val name= TblTool.toString(col(2))
		val level= TblTool.toInt(col(3))
		val point= TblTool.toInt(col(4))
		val condition= TblTool.toIntList(col(5))
		val time= TblTool.toInt(col(6))
		val inputMaterial= TblTool.toIntList(col(7))
		val inputQuantity= TblTool.toIntList(col(8))
		val price= TblTool.toInt(col(9))
		RaceFormulaAttrTbl(id,formulaID,name,level,point,condition,time,inputMaterial,inputQuantity,price)
    }
}
object RaceChallengeRankingTbl{
	def apply(tblRow:String): RaceChallengeRankingTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val ranking= TblTool.toInt(col(1))
		val point= TblTool.toInt(col(2))
		RaceChallengeRankingTbl(id,ranking,point)
    }
}
object RaceTeamRewardTbl{
	def apply(tblRow:String): RaceTeamRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val teamPoint= TblTool.toIntList(col(2))
		val personPointRequire= TblTool.toInt(col(3))
		val coin= TblTool.toInt(col(4))
		val diamond= TblTool.toInt(col(5))
		val item= TblTool.toIntList(col(6))
		RaceTeamRewardTbl(id,level,teamPoint,personPointRequire,coin,diamond,item)
    }
}
object RadarConfigTbl{
	def apply(tblRow:String): RadarConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val config= TblTool.toIntList(col(1))
		val tip= TblTool.toString(col(2))
		val field= TblTool.toString(col(3))
		val singleValue= TblTool.toInt(col(4))
		RadarConfigTbl(id,config,tip,field,singleValue)
    }
}
object RadarBattleTbl{
	def apply(tblRow:String): RadarBattleTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val attackRate= TblTool.toInt(col(2))
		val lifeRate= TblTool.toInt(col(3))
		val enemyStaff= TblTool.toIntList(col(4))
		val limit= TblTool.toInt(col(5))
		val rewards= TblTool.toIntList(col(6))
		val star= TblTool.toInt(col(7))
		val weight= TblTool.toInt(col(8))
		RadarBattleTbl(id,name,attackRate,lifeRate,enemyStaff,limit,rewards,star,weight)
    }
}
object RadarDialogueTbl{
	def apply(tblRow:String): RadarDialogueTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val img= TblTool.toString(col(1))
		val animation= TblTool.toInt(col(2))
		val roleName= TblTool.toString(col(3))
		val text= TblTool.toString(col(4))
		val beginWeight= TblTool.toInt(col(5))
		val option1= TblTool.toStringList(col(6))
		val option2= TblTool.toStringList(col(7))
		val rewards= TblTool.toInt(col(8))
		val isEnd= TblTool.toInt(col(9))
		RadarDialogueTbl(id,img,animation,roleName,text,beginWeight,option1,option2,rewards,isEnd)
    }
}
object RadarDialogueRequireTbl{
	def apply(tblRow:String): RadarDialogueRequireTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val tip= TblTool.toString(col(1))
		val star1Require= TblTool.toIntList(col(2))
		val star2Require= TblTool.toIntList(col(3))
		val star3Require= TblTool.toIntList(col(4))
		val star4Require= TblTool.toIntList(col(5))
		val star5Require= TblTool.toIntList(col(6))
		val star1Reward= TblTool.toIntList(col(7))
		val star2Reward= TblTool.toIntList(col(8))
		val star3Reward= TblTool.toIntList(col(9))
		val star4Reward= TblTool.toIntList(col(10))
		val star5Reward= TblTool.toIntList(col(11))
		RadarDialogueRequireTbl(id,tip,star1Require,star2Require,star3Require,star4Require,star5Require,star1Reward,star2Reward,star3Reward,star4Reward,star5Reward)
    }
}
object RadarOrderTbl{
	def apply(tblRow:String): RadarOrderTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val starWeight= TblTool.toIntList(col(1))
		val rewards= TblTool.toIntList(col(2))
		val rewardRate= TblTool.toIntList(col(3))
		val requireRate= TblTool.toIntList(col(4))
		val rewardNum= TblTool.toIntList(col(5))
		RadarOrderTbl(id,starWeight,rewards,rewardRate,requireRate,rewardNum)
    }
}
object RadarOrderTextTbl{
	def apply(tblRow:String): RadarOrderTextTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val img= TblTool.toString(col(1))
		val title= TblTool.toString(col(2))
		val text= TblTool.toString(col(3))
		RadarOrderTextTbl(id,img,title,text)
    }
}
object RecruitMissionTbl{
	def apply(tblRow:String): RecruitMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val reward= TblTool.toIntList(col(1))
		val require= TblTool.toInt(col(2))
		val text= TblTool.toString(col(3))
		RecruitMissionTbl(id,reward,require,text)
    }
}
object ReShopTbl{
	def apply(tblRow:String): ReShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val packageId= TblTool.toInt(col(1))
		val day= TblTool.toInt(col(2))
		val items= TblTool.toIntList(col(3))
		val dayText= TblTool.toString(col(4))
		ReShopTbl(id,packageId,day,items,dayText)
    }
}
object RubbishRewardTbl{
	def apply(tblRow:String): RubbishRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rewardType= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val weight= TblTool.toInt(col(3))
		val count= TblTool.toIntList(col(4))
		val qiwang= TblTool.toString(col(5))
		RubbishRewardTbl(id,rewardType,rewardId,weight,count,qiwang)
    }
}
object SaleStationConfigTbl{
	def apply(tblRow:String): SaleStationConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val tip= TblTool.toString(col(1))
		val field= TblTool.toString(col(2))
		val config= TblTool.toStringList(col(3))
		val isNumber= TblTool.toInt(col(4))
		val isArray= TblTool.toInt(col(5))
		SaleStationConfigTbl(id,tip,field,config,isNumber,isArray)
    }
}
object SaleStationBuffTbl{
	def apply(tblRow:String): SaleStationBuffTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val buffType= TblTool.toInt(col(1))
		val valueType= TblTool.toInt(col(2))
		val buffText= TblTool.toString(col(3))
		SaleStationBuffTbl(id,buffType,valueType,buffText)
    }
}
object SaleStationJobTbl{
	def apply(tblRow:String): SaleStationJobTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val jobType= TblTool.toInt(col(1))
		val propertyRequire= TblTool.toInt(col(2))
		val jobBuff= TblTool.toIntList(col(3))
		val propertyBuff= TblTool.toIntList(col(4))
		val propertyStep= TblTool.toInt(col(5))
		SaleStationJobTbl(id,jobType,propertyRequire,jobBuff,propertyBuff,propertyStep)
    }
}
object SaleStationTechTbl{
	def apply(tblRow:String): SaleStationTechTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val jobType= TblTool.toInt(col(1))
		val name= TblTool.toString(col(2))
		val img= TblTool.toString(col(3))
		SaleStationTechTbl(id,jobType,name,img)
    }
}
object SaleStationTechBuffTbl{
	def apply(tblRow:String): SaleStationTechBuffTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val unlockLevel= TblTool.toInt(col(1))
		val techId= TblTool.toInt(col(2))
		val techLv= TblTool.toInt(col(3))
		val techLvConvert= TblTool.toLong(col(4))
		val require= TblTool.toIntList(col(5))
		val desc= TblTool.toString(col(6))
		val techBuff= TblTool.toIntList(col(7))
		val unlockCombo= TblTool.toInt(col(8))
		val unlockFormulaInCombo= TblTool.toIntList(col(9))
		val unlockComboLvLimit= TblTool.toInt(col(10))
		SaleStationTechBuffTbl(id,unlockLevel,techId,techLv,techLvConvert,require,desc,techBuff,unlockCombo,unlockFormulaInCombo,unlockComboLvLimit)
    }
}
object SaleStationComboTbl{
	def apply(tblRow:String): SaleStationComboTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val kind= TblTool.toInt(col(2))
		val unlockLevel= TblTool.toInt(col(3))
		val formulas= TblTool.toIntList(col(4))
		val unlockRequire= TblTool.toIntList(col(5))
		val unlockCost= TblTool.toIntList(col(6))
		val expRequire= TblTool.toString(col(7))
		val coinBuff= TblTool.toString(col(8))
		val trophyBuff= TblTool.toString(col(9))
		SaleStationComboTbl(id,name,kind,unlockLevel,formulas,unlockRequire,unlockCost,expRequire,coinBuff,trophyBuff)
    }
}
object FacilityTbl{
	def apply(tblRow:String): FacilityTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val prefab= TblTool.toStringList(col(2))
		val image= TblTool.toString(col(3))
		val kind= TblTool.toInt(col(4))
		val area= TblTool.toInt(col(5))
		val unlockLevel= TblTool.toInt(col(6))
		val condition= TblTool.toIntList(col(7))
		val tagImg= TblTool.toString(col(8))
		val formula= TblTool.toIntList(col(9))
		val description= TblTool.toString(col(10))
		val zIndex= TblTool.toInt(col(11))
		FacilityTbl(id,name,prefab,image,kind,area,unlockLevel,condition,tagImg,formula,description,zIndex)
    }
}
object FacilityAttrTbl{
	def apply(tblRow:String): FacilityAttrTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val facilityId= TblTool.toInt(col(1))
		val kind= TblTool.toInt(col(2))
		val upgradeCoin= TblTool.toIntList(col(3))
		val upgradeDiamond= TblTool.toIntList(col(4))
		val upgradeMaterial= TblTool.toIntList(col(5))
		val upgradeCount= TblTool.toIntList(col(6))
		val upgradeReward= TblTool.toIntList(col(7))
		val condition= TblTool.toIntList(col(8))
		val powerRecover= TblTool.toIntList(col(9))
		val attribute= TblTool.toStringList(col(10))
		val vedioCount= TblTool.toStringList(col(11))
		FacilityAttrTbl(id,facilityId,kind,upgradeCoin,upgradeDiamond,upgradeMaterial,upgradeCount,upgradeReward,condition,powerRecover,attribute,vedioCount)
    }
}
object FormulaAttrTbl{
	def apply(tblRow:String): FormulaAttrTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val formulaID= TblTool.toInt(col(1))
		val name= TblTool.toString(col(2))
		val level= TblTool.toInt(col(3))
		val trophy= TblTool.toInt(col(4))
		val condition= TblTool.toIntList(col(5))
		val time= TblTool.toInt(col(6))
		val inputMaterial= TblTool.toIntList(col(7))
		val inputQuantity= TblTool.toIntList(col(8))
		val price= TblTool.toInt(col(9))
		FormulaAttrTbl(id,formulaID,name,level,trophy,condition,time,inputMaterial,inputQuantity,price)
    }
}
object EventMapTbl{
	def apply(tblRow:String): EventMapTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val mapType= TblTool.toInt(col(2))
		val mapLevel= TblTool.toInt(col(3))
		val condition= TblTool.toInt(col(4))
		val eventIds= TblTool.toIntList(col(5))
		val time= TblTool.toInt(col(6))
		val reward= TblTool.toIntList(col(7))
		val randomReward= TblTool.toIntList(col(8))
		val randomProbability= TblTool.toIntList(col(9))
		val lvRequire= TblTool.toInt(col(10))
		val weight= TblTool.toInt(col(11))
		val pic= TblTool.toString(col(12))
		val quality= TblTool.toInt(col(13))
		EventMapTbl(id,name,mapType,mapLevel,condition,eventIds,time,reward,randomReward,randomProbability,lvRequire,weight,pic,quality)
    }
}
object EventTbl{
	def apply(tblRow:String): EventTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val description= TblTool.toString(col(2))
		val tpye= TblTool.toInt(col(3))
		val triggerCondition= TblTool.toIntList(col(4))
		val probability= TblTool.toInt(col(5))
		val demand= TblTool.toIntList(col(6))
		val coinReward= TblTool.toString(col(7))
		val diamondReward= TblTool.toInt(col(8))
		val materialReward= TblTool.toIntList(col(9))
		EventTbl(id,name,description,tpye,triggerCondition,probability,demand,coinReward,diamondReward,materialReward)
    }
}
object SignInTbl{
	def apply(tblRow:String): SignInTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rewardID= TblTool.toInt(col(1))
		val rewardCount= TblTool.toInt(col(2))
		SignInTbl(id,rewardID,rewardCount)
    }
}
object StatueTbl{
	def apply(tblRow:String): StatueTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val coin= TblTool.toLong(col(2))
		val items= TblTool.toIntList(col(3))
		val statueLevel= TblTool.toInt(col(4))
		StatueTbl(id,level,coin,items,statueLevel)
    }
}
object StatueItemTbl{
	def apply(tblRow:String): StatueItemTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val smailImg= TblTool.toString(col(3))
		val buffType= TblTool.toInt(col(4))
		val buffTargetId= TblTool.toInt(col(5))
		val valueType= TblTool.toInt(col(6))
		val buffValue= TblTool.toIntList(col(7))
		val buffDescription= TblTool.toString(col(8))
		val products= TblTool.toString(col(9))
		val oldMakeRequireCoin= TblTool.toInt(col(10))
		val makeRequireCoin= TblTool.toInt(col(11))
		val makeRequireItems= TblTool.toIntList(col(12))
		val unlockLevel= TblTool.toInt(col(13))
		StatueItemTbl(id,name,img,smailImg,buffType,buffTargetId,valueType,buffValue,buffDescription,products,oldMakeRequireCoin,makeRequireCoin,makeRequireItems,unlockLevel)
    }
}
object StatueUpLevelTbl{
	def apply(tblRow:String): StatueUpLevelTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val requireCoin= TblTool.toInt(col(2))
		val upgradeItems_1= TblTool.toIntList(col(3))
		val upgradeItems_2= TblTool.toIntList(col(4))
		val upgradeItems_3= TblTool.toIntList(col(5))
		val upgradeItems_4= TblTool.toIntList(col(6))
		StatueUpLevelTbl(id,level,requireCoin,upgradeItems_1,upgradeItems_2,upgradeItems_3,upgradeItems_4)
    }
}
object StatueQualityTbl{
	def apply(tblRow:String): StatueQualityTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val quality= TblTool.toInt(col(1))
		val level= TblTool.toInt(col(2))
		StatueQualityTbl(id,quality,level)
    }
}
object EmployeeStatueSlotTbl{
	def apply(tblRow:String): EmployeeStatueSlotTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val statueSlot= TblTool.toInt(col(1))
		val unlockLv= TblTool.toInt(col(2))
		EmployeeStatueSlotTbl(id,statueSlot,unlockLv)
    }
}
object SurmountTbl{
	def apply(tblRow:String): SurmountTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val lv= TblTool.toInt(col(1))
		val employeeQuality= TblTool.toInt(col(2))
		val attack= TblTool.toInt(col(3))
		val max_Life= TblTool.toInt(col(4))
		val crit= TblTool.toInt(col(5))
		val crit_Damage= TblTool.toInt(col(6))
		val crit_Immune= TblTool.toInt(col(7))
		val agility= TblTool.toInt(col(8))
		val hit= TblTool.toInt(col(9))
		val consume= TblTool.toInt(col(10))
		SurmountTbl(id,lv,employeeQuality,attack,max_Life,crit,crit_Damage,crit_Immune,agility,hit,consume)
    }
}
object SurmountConsumeTbl{
	def apply(tblRow:String): SurmountConsumeTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val lv= TblTool.toInt(col(1))
		val employeeQuality= TblTool.toInt(col(2))
		val attackConsume= TblTool.toInt(col(3))
		val max_LifeConsume= TblTool.toInt(col(4))
		val critConsume= TblTool.toInt(col(5))
		val crit_DamageConsume= TblTool.toInt(col(6))
		val crit_ImmuneConsume= TblTool.toInt(col(7))
		val agilityConsume= TblTool.toInt(col(8))
		val hitConsume= TblTool.toInt(col(9))
		val goldConsume= TblTool.toInt(col(10))
		SurmountConsumeTbl(id,lv,employeeQuality,attackConsume,max_LifeConsume,critConsume,crit_DamageConsume,crit_ImmuneConsume,agilityConsume,hitConsume,goldConsume)
    }
}
object SystemUnlockTbl{
	def apply(tblRow:String): SystemUnlockTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toStringList(col(1))
		val missionId= TblTool.toIntList(col(2))
		val isShow= TblTool.toInt(col(3))
		val title= TblTool.toString(col(4))
		val node= TblTool.toString(col(5))
		SystemUnlockTbl(id,kind,missionId,isShow,title,node)
    }
}
object TalentEffectTbl{
	def apply(tblRow:String): TalentEffectTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val skillCode= TblTool.toString(col(1))
		val buffLevel= TblTool.toInt(col(2))
		val bufftype= TblTool.toInt(col(3))
		val buffDes= TblTool.toString(col(4))
		val buffVal= TblTool.toInt(col(5))
		val buffCost= TblTool.toInt(col(6))
		val coinCost= TblTool.toInt(col(7))
		TalentEffectTbl(id,skillCode,buffLevel,bufftype,buffDes,buffVal,buffCost,coinCost)
    }
}
object ThiefRewardTbl{
	def apply(tblRow:String): ThiefRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val rewardType= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val weight= TblTool.toInt(col(3))
		val count= TblTool.toIntList(col(4))
		val qiwang= TblTool.toString(col(5))
		ThiefRewardTbl(id,rewardType,rewardId,weight,count,qiwang)
    }
}
object TowerChallengeTbl{
	def apply(tblRow:String): TowerChallengeTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val towerLv= TblTool.toInt(col(1))
		val staff= TblTool.toIntList(col(2))
		val item= TblTool.toIntList(col(3))
		val hangupReward= TblTool.toIntList(col(4))
		val randomReward= TblTool.toIntList(col(5))
		val randomProbability= TblTool.toIntList(col(6))
		val limit= TblTool.toInt(col(7))
		TowerChallengeTbl(id,towerLv,staff,item,hangupReward,randomReward,randomProbability,limit)
    }
}
object TowerMonsterTbl{
	def apply(tblRow:String): TowerMonsterTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val attack= TblTool.toInt(col(3))
		val negotiation= TblTool.toInt(col(4))
		val quality= TblTool.toInt(col(5))
		val hit= TblTool.toInt(col(6))
		val agility= TblTool.toInt(col(7))
		val crit= TblTool.toInt(col(8))
		val crit_immune= TblTool.toInt(col(9))
		val damage_enforce= TblTool.toInt(col(10))
		val defend= TblTool.toInt(col(11))
		val crit_damage= TblTool.toInt(col(12))
		val cirt_resistance= TblTool.toInt(col(13))
		val skills= TblTool.toIntList(col(14))
		val skillPow= TblTool.toInt(col(15))
		TowerMonsterTbl(id,name,img,attack,negotiation,quality,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,skillPow)
    }
}
object TreasureChestTbl{
	def apply(tblRow:String): TreasureChestTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val openTime= TblTool.toInt(col(3))
		val openDiamond= TblTool.toInt(col(4))
		val quality= TblTool.toInt(col(5))
		val rewardText= TblTool.toStringList(col(6))
		val rewardPng= TblTool.toStringList(col(7))
		val coin= TblTool.toIntList(col(8))
		val diamond= TblTool.toIntList(col(9))
		val collection= TblTool.toIntList(col(10))
		val materialProbability= TblTool.toIntList(col(11))
		val materialId= TblTool.toIntList(col(12))
		val materialMin= TblTool.toIntList(col(13))
		val materialMax= TblTool.toIntList(col(14))
		val description= TblTool.toString(col(15))
		val point= TblTool.toInt(col(16))
		TreasureChestTbl(id,name,img,openTime,openDiamond,quality,rewardText,rewardPng,coin,diamond,collection,materialProbability,materialId,materialMin,materialMax,description,point)
    }
}
object TreasureChestPointTbl{
	def apply(tblRow:String): TreasureChestPointTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val point= TblTool.toInt(col(1))
		val reward= TblTool.toIntList(col(2))
		TreasureChestPointTbl(id,point,reward)
    }
}
object VideoRewardTbl{
	def apply(tblRow:String): VideoRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val reward= TblTool.toIntList(col(1))
		val employee= TblTool.toInt(col(2))
		val video= TblTool.toInt(col(3))
		val point= TblTool.toInt(col(4))
		val packImg= TblTool.toString(col(5))
		VideoRewardTbl(id,reward,employee,video,point,packImg)
    }
}
object WarOrderTbl{
	def apply(tblRow:String): WarOrderTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val lv= TblTool.toInt(col(2))
		val condition= TblTool.toIntList(col(3))
		val reward= TblTool.toIntList(col(4))
		val description= TblTool.toString(col(5))
		WarOrderTbl(id,name,lv,condition,reward,description)
    }
}
object WarOrderConfigTbl{
	def apply(tblRow:String): WarOrderConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val warOrderName= TblTool.toString(col(1))
		val packageId= TblTool.toInt(col(2))
		val bannerImg= TblTool.toString(col(3))
		val valueTxt= TblTool.toStringList(col(4))
		val imgs= TblTool.toStringList(col(5))
		val fundTime= TblTool.toStringList(col(6))
		val unlockTip= TblTool.toString(col(7))
		WarOrderConfigTbl(id,warOrderName,packageId,bannerImg,valueTxt,imgs,fundTime,unlockTip)
    }
}
object YearBeastTbl{
	def apply(tblRow:String): YearBeastTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val need= TblTool.toIntList(col(1))
		val coin= TblTool.toInt(col(2))
		val diamond= TblTool.toInt(col(3))
		val item= TblTool.toIntList(col(4))
		val chest= TblTool.toIntList(col(5))
		val limit= TblTool.toInt(col(6))
		val times= TblTool.toInt(col(7))
		val level= TblTool.toInt(col(8))
		val staff= TblTool.toIntList(col(9))
		YearBeastTbl(id,need,coin,diamond,item,chest,limit,times,level,staff)
    }
}
object YearMonsterTbl{
	def apply(tblRow:String): YearMonsterTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val negotiation= TblTool.toInt(col(3))
		val quality= TblTool.toInt(col(4))
		val hit= TblTool.toInt(col(5))
		val agility= TblTool.toInt(col(6))
		val crit= TblTool.toInt(col(7))
		val defend= TblTool.toInt(col(8))
		val attack= TblTool.toInt(col(9))
		YearMonsterTbl(id,name,img,negotiation,quality,hit,agility,crit,defend,attack)
    }
}
object PeakArenaShopTbl{
	def apply(tblRow:String): PeakArenaShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val count= TblTool.toInt(col(3))
		val limit= TblTool.toInt(col(4))
		val price= TblTool.toInt(col(5))
		val condition= TblTool.toInt(col(6))
		val costId= TblTool.toInt(col(7))
		val coin= TblTool.toInt(col(8))
		PeakArenaShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
    }
}
object ExchangeTaskTbl{
	def apply(tblRow:String): ExchangeTaskTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val demandType= TblTool.toInt(col(2))
		val targetId= TblTool.toInt(col(3))
		val require= TblTool.toInt(col(4))
		val extraRequire= TblTool.toIntList(col(5))
		val description= TblTool.toString(col(6))
		val rewardCount= TblTool.toIntList(col(7))
		ExchangeTaskTbl(id,day,demandType,targetId,require,extraRequire,description,rewardCount)
    }
}
object ExchangeShopTbl{
	def apply(tblRow:String): ExchangeShopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val materiai= TblTool.toIntList(col(1))
		val money= TblTool.toInt(col(2))
		val limit= TblTool.toInt(col(3))
		val tip= TblTool.toString(col(4))
		ExchangeShopTbl(id,materiai,money,limit,tip)
    }
}
object BattleMapTbl{
	def apply(tblRow:String): BattleMapTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val staff= TblTool.toIntList(col(1))
		val floor= TblTool.toIntList(col(2))
		val facility= TblTool.toInt(col(3))
		val coin= TblTool.toInt(col(4))
		val diamond= TblTool.toInt(col(5))
		val item= TblTool.toIntList(col(6))
		val chest= TblTool.toIntList(col(7))
		BattleMapTbl(id,staff,floor,facility,coin,diamond,item,chest)
    }
}
object MonsterTbl{
	def apply(tblRow:String): MonsterTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val attack= TblTool.toInt(col(3))
		val negotiation= TblTool.toInt(col(4))
		val quality= TblTool.toInt(col(5))
		val floor= TblTool.toIntList(col(6))
		val hit= TblTool.toInt(col(7))
		val agility= TblTool.toInt(col(8))
		val crit= TblTool.toInt(col(9))
		val crit_immune= TblTool.toInt(col(10))
		val damage_enforce= TblTool.toInt(col(11))
		val defend= TblTool.toInt(col(12))
		val crit_damage= TblTool.toInt(col(13))
		val cirt_resistance= TblTool.toInt(col(14))
		val skills= TblTool.toIntList(col(15))
		val negotiation05= TblTool.toInt(col(16))
		MonsterTbl(id,name,img,attack,negotiation,quality,floor,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,negotiation05)
    }
}
object ChallengePassMapTbl{
	def apply(tblRow:String): ChallengePassMapTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val chapter= TblTool.toInt(col(1))
		val col00= TblTool.toString(col(2))
		val col01= TblTool.toString(col(3))
		val col02= TblTool.toString(col(4))
		val col03= TblTool.toString(col(5))
		val col04= TblTool.toString(col(6))
		ChallengePassMapTbl(id,chapter,col00,col01,col02,col03,col04)
    }
}
object ChallengePassInfoTbl{
	def apply(tblRow:String): ChallengePassInfoTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val chapter= TblTool.toInt(col(1))
		val name= TblTool.toString(col(2))
		val staff= TblTool.toIntList(col(3))
		val mapName= TblTool.toString(col(4))
		val coin= TblTool.toInt(col(5))
		val diamond= TblTool.toInt(col(6))
		val item= TblTool.toIntList(col(7))
		val chest= TblTool.toIntList(col(8))
		val missionLevel= TblTool.toInt(col(9))
		val all= TblTool.toInt(col(10))
		ChallengePassInfoTbl(id,chapter,name,staff,mapName,coin,diamond,item,chest,missionLevel,all)
    }
}
object ChallengePassMonsterTbl{
	def apply(tblRow:String): ChallengePassMonsterTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val img= TblTool.toString(col(2))
		val attack= TblTool.toInt(col(3))
		val negotiation= TblTool.toInt(col(4))
		val quality= TblTool.toInt(col(5))
		val hit= TblTool.toInt(col(6))
		val agility= TblTool.toInt(col(7))
		val crit= TblTool.toInt(col(8))
		val crit_immune= TblTool.toInt(col(9))
		val damage_enforce= TblTool.toInt(col(10))
		val defend= TblTool.toInt(col(11))
		val crit_damage= TblTool.toInt(col(12))
		val cirt_resistance= TblTool.toInt(col(13))
		val skills= TblTool.toIntList(col(14))
		val skillPow= TblTool.toInt(col(15))
		ChallengePassMonsterTbl(id,name,img,attack,negotiation,quality,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,skillPow)
    }
}
object NewsTbl{
	def apply(tblRow:String): NewsTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val weight= TblTool.toInt(col(1))
		val description= TblTool.toString(col(2))
		val scaleType= TblTool.toIntList(col(3))
		val targetId= TblTool.toIntList(col(4))
		val scale1= TblTool.toIntList(col(5))
		val scale2= TblTool.toIntList(col(6))
		val scale3= TblTool.toIntList(col(7))
		val scale4= TblTool.toIntList(col(8))
		val scale5= TblTool.toIntList(col(9))
		val start= TblTool.toInt(col(10))
		val duration= TblTool.toInt(col(11))
		NewsTbl(id,weight,description,scaleType,targetId,scale1,scale2,scale3,scale4,scale5,start,duration)
    }
}
object DialogueTbl{
	def apply(tblRow:String): DialogueTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val using= TblTool.toString(col(1))
		val triggerCondition= TblTool.toIntList(col(2))
		val triggerEvent= TblTool.toString(col(3))
		val guide= TblTool.toIntList(col(4))
		val count= TblTool.toInt(col(5))
		val roleId= TblTool.toIntList(col(6))
		val images= TblTool.toStringList(col(7))
		val content= TblTool.toStringList(col(8))
		DialogueTbl(id,using,triggerCondition,triggerEvent,guide,count,roleId,images,content)
    }
}
object MiniGameAwardTbl{
	def apply(tblRow:String): MiniGameAwardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val material= TblTool.toIntList(col(1))
		MiniGameAwardTbl(id,material)
    }
}
object EmployeePropertyEffectTbl{
	def apply(tblRow:String): EmployeePropertyEffectTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val section= TblTool.toInt(col(1))
		val facilityCapacity= TblTool.toInt(col(2))
		val exploreProduce= TblTool.toInt(col(3))
		val facilityCrit= TblTool.toInt(col(4))
		val makeCrit= TblTool.toInt(col(5))
		val exploreProbability= TblTool.toInt(col(6))
		val facilityTimeReduce= TblTool.toInt(col(7))
		val makeTimeReduce= TblTool.toInt(col(8))
		val exploreTimeReduce= TblTool.toInt(col(9))
		EmployeePropertyEffectTbl(id,section,facilityCapacity,exploreProduce,facilityCrit,makeCrit,exploreProbability,facilityTimeReduce,makeTimeReduce,exploreTimeReduce)
    }
}
object LuckySpinTbl{
	def apply(tblRow:String): LuckySpinTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val reward= TblTool.toIntList(col(2))
		val weight= TblTool.toInt(col(3))
		LuckySpinTbl(id,name,reward,weight)
    }
}
object LuckySpinshopTbl{
	def apply(tblRow:String): LuckySpinshopTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val rewardId= TblTool.toInt(col(2))
		val count= TblTool.toInt(col(3))
		val limit= TblTool.toInt(col(4))
		val price= TblTool.toInt(col(5))
		val condition= TblTool.toInt(col(6))
		val costId= TblTool.toInt(col(7))
		val coin= TblTool.toInt(col(8))
		LuckySpinshopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
    }
}
object RecruitActivityRewardTbl{
	def apply(tblRow:String): RecruitActivityRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val reward= TblTool.toIntList(col(2))
		val count= TblTool.toInt(col(3))
		RecruitActivityRewardTbl(id,activityCode,reward,count)
    }
}
object RecruitActivityConfigTbl{
	def apply(tblRow:String): RecruitActivityConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val kind= TblTool.toInt(col(2))
		val time= TblTool.toLongList(col(3))
		RecruitActivityConfigTbl(id,activityCode,kind,time)
    }
}
object NewPlayerSevenDayMissionTbl{
	def apply(tblRow:String): NewPlayerSevenDayMissionTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val day= TblTool.toInt(col(2))
		val packageId= TblTool.toInt(col(3))
		val demandType= TblTool.toInt(col(4))
		val targetId= TblTool.toInt(col(5))
		val require= TblTool.toInt(col(6))
		val extraRequire= TblTool.toIntList(col(7))
		val description= TblTool.toString(col(8))
		val reward= TblTool.toIntList(col(9))
		NewPlayerSevenDayMissionTbl(id,activityCode,day,packageId,demandType,targetId,require,extraRequire,description,reward)
    }
}
object NewPlayerSevenDayRewardTbl{
	def apply(tblRow:String): NewPlayerSevenDayRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val pointRequire= TblTool.toInt(col(2))
		val reward= TblTool.toIntList(col(3))
		NewPlayerSevenDayRewardTbl(id,activityCode,pointRequire,reward)
    }
}
object NewPlayerSevenDayConfigTbl{
	def apply(tblRow:String): NewPlayerSevenDayConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val activityCode= TblTool.toInt(col(1))
		val pointItem= TblTool.toInt(col(2))
		val kind= TblTool.toString(col(3))
		val fundTime= TblTool.toStringList(col(4))
		val title= TblTool.toString(col(5))
		val desc= TblTool.toString(col(6))
		val entrance= TblTool.toString(col(7))
		val theme= TblTool.toString(col(8))
		NewPlayerSevenDayConfigTbl(id,activityCode,pointItem,kind,fundTime,title,desc,entrance,theme)
    }
}
object NewPlayerRisePackageTbl{
	def apply(tblRow:String): NewPlayerRisePackageTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val nextPackage= TblTool.toInt(col(1))
		val duration= TblTool.toInt(col(2))
		val reward= TblTool.toIntList(col(3))
		val packageId= TblTool.toInt(col(4))
		val basePurchaseCount= TblTool.toInt(col(5))
		val groupPerHour= TblTool.toInt(col(6))
		val price= TblTool.toInt(col(7))
		NewPlayerRisePackageTbl(id,nextPackage,duration,reward,packageId,basePurchaseCount,groupPerHour,price)
    }
}
object FirstpackageTbl{
	def apply(tblRow:String): FirstpackageTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val material= TblTool.toIntList(col(2))
		val coin= TblTool.toInt(col(3))
		val diamond= TblTool.toInt(col(4))
		FirstpackageTbl(id,day,material,coin,diamond)
    }
}
object RaceEnemyTbl{
	def apply(tblRow:String): RaceEnemyTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val level= TblTool.toInt(col(1))
		val role= TblTool.toIntList(col(2))
		val negotiation= TblTool.toIntList(col(3))
		RaceEnemyTbl(id,level,role,negotiation)
    }
}
object SeedTbl{
	def apply(tblRow:String): SeedTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val quality= TblTool.toInt(col(2))
		val qualityWeight= TblTool.toIntList(col(3))
		val consume= TblTool.toIntList(col(4))
		val consumeCout= TblTool.toIntList(col(5))
		val growthTime= TblTool.toInt(col(6))
		val addQualityWeight= TblTool.toIntList(col(7))
		val plantSeedlingId= TblTool.toIntList(col(8))
		val costGold= TblTool.toInt(col(9))
		val img= TblTool.toString(col(10))
		val spine= TblTool.toString(col(11))
		val description= TblTool.toString(col(12))
		val acquisitionPath= TblTool.toString(col(13))
		SeedTbl(id,name,quality,qualityWeight,consume,consumeCout,growthTime,addQualityWeight,plantSeedlingId,costGold,img,spine,description,acquisitionPath)
    }
}
object PlantSeedlingTbl{
	def apply(tblRow:String): PlantSeedlingTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val quality= TblTool.toInt(col(2))
		val aptitudes= TblTool.toIntList(col(3))
		val yieldCount= TblTool.toIntList(col(4))
		val growthTime= TblTool.toIntList(col(5))
		val madeUpArticlesID= TblTool.toIntList(col(6))
		val img= TblTool.toString(col(7))
		val spine= TblTool.toString(col(8))
		val description= TblTool.toString(col(9))
		PlantSeedlingTbl(id,name,quality,aptitudes,yieldCount,growthTime,madeUpArticlesID,img,spine,description)
    }
}
object FlowerTbl{
	def apply(tblRow:String): FlowerTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val quality= TblTool.toInt(col(2))
		val flowerQualifications= TblTool.toIntList(col(3))
		val sellingPrice= TblTool.toIntList(col(4))
		val img= TblTool.toString(col(5))
		val spine= TblTool.toString(col(6))
		val description= TblTool.toString(col(7))
		val colour= TblTool.toInt(col(8))
		FlowerTbl(id,name,quality,flowerQualifications,sellingPrice,img,spine,description,colour)
    }
}
object PetEggsTbl{
	def apply(tblRow:String): PetEggsTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val quality= TblTool.toInt(col(2))
		val qualityWeight= TblTool.toIntList(col(3))
		val consume= TblTool.toIntList(col(4))
		val consumeCout= TblTool.toIntList(col(5))
		val growthTime= TblTool.toInt(col(6))
		val addQualityWeight= TblTool.toIntList(col(7))
		val plantSeedlingId= TblTool.toIntList(col(8))
		val costGold= TblTool.toLong(col(9))
		val img= TblTool.toString(col(10))
		val spine= TblTool.toString(col(11))
		val description= TblTool.toString(col(12))
		val acquisitionPath= TblTool.toString(col(13))
		PetEggsTbl(id,name,quality,qualityWeight,consume,consumeCout,growthTime,addQualityWeight,plantSeedlingId,costGold,img,spine,description,acquisitionPath)
    }
}
object PetSeedlingTbl{
	def apply(tblRow:String): PetSeedlingTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val quality= TblTool.toInt(col(2))
		val aptitudes= TblTool.toIntList(col(3))
		val yieldCount= TblTool.toIntList(col(4))
		val growthTime= TblTool.toIntList(col(5))
		val madeUpArticlesID= TblTool.toInt(col(6))
		val img= TblTool.toString(col(7))
		val spine= TblTool.toString(col(8))
		val description= TblTool.toString(col(9))
		PetSeedlingTbl(id,name,quality,aptitudes,yieldCount,growthTime,madeUpArticlesID,img,spine,description)
    }
}
object PetTbl{
	def apply(tblRow:String): PetTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val quality= TblTool.toInt(col(2))
		val sellingPrice= TblTool.toIntList(col(3))
		val skils= TblTool.toIntList(col(4))
		val skilsWeight= TblTool.toIntList(col(5))
		val img= TblTool.toString(col(6))
		val spine= TblTool.toString(col(7))
		val description= TblTool.toString(col(8))
		PetTbl(id,name,quality,sellingPrice,skils,skilsWeight,img,spine,description)
    }
}
object PlantUnlockTbl{
	def apply(tblRow:String): PlantUnlockTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val plantId= TblTool.toInt(col(1))
		val kind= TblTool.toInt(col(2))
		val precondition= TblTool.toInt(col(3))
		val unlicklv= TblTool.toInt(col(4))
		val unlickCondition= TblTool.toIntList(col(5))
		PlantUnlockTbl(id,plantId,kind,precondition,unlicklv,unlickCondition)
    }
}
object ManorMakeFormulaTbl{
	def apply(tblRow:String): ManorMakeFormulaTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val kind= TblTool.toInt(col(1))
		val allPurposeWeight= TblTool.toInt(col(2))
		val name= TblTool.toString(col(3))
		val quality= TblTool.toIntList(col(4))
		val aptitudes= TblTool.toIntList(col(5))
		val materialArr= TblTool.toIntList(col(6))
		val sellingPrice= TblTool.toIntList(col(7))
		val qualitySelling= TblTool.toIntList(col(8))
		val skill= TblTool.toIntList(col(9))
		val skillWeight= TblTool.toIntList(col(10))
		val img= TblTool.toString(col(11))
		val description= TblTool.toString(col(12))
		ManorMakeFormulaTbl(id,kind,allPurposeWeight,name,quality,aptitudes,materialArr,sellingPrice,qualitySelling,skill,skillWeight,img,description)
    }
}
object MaterialTbl{
	def apply(tblRow:String): MaterialTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val name= TblTool.toString(col(1))
		val image= TblTool.toString(col(2))
		val kind= TblTool.toInt(col(3))
		val quality= TblTool.toInt(col(4))
		val condition= TblTool.toIntList(col(5))
		val facilityLevel= TblTool.toIntList(col(6))
		val price= TblTool.toInt(col(7))
		val description= TblTool.toString(col(8))
		val descriptionX= TblTool.toString(col(9))
		val descriptionY= TblTool.toString(col(10))
		val employeeId= TblTool.toInt(col(11))
		val comp= TblTool.toIntList(col(12))
		val compReverse= TblTool.toIntList(col(13))
		val selectableReward= TblTool.toIntList(col(14))
		MaterialTbl(id,name,image,kind,quality,condition,facilityLevel,price,description,descriptionX,descriptionY,employeeId,comp,compReverse,selectableReward)
    }
}
object AncientTreeLevelTbl{
	def apply(tblRow:String): AncientTreeLevelTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val period= TblTool.toInt(col(1))
		val rank= TblTool.toInt(col(2))
		val star= TblTool.toInt(col(3))
		val dewRequire= TblTool.toInt(col(4))
		val require= TblTool.toIntList(col(5))
		val reward= TblTool.toIntList(col(6))
		val selectableReward= TblTool.toIntList(col(7))
		val selectableCount= TblTool.toInt(col(8))
		val afkReward1= TblTool.toIntList(col(9))
		val afkReward2= TblTool.toIntList(col(10))
		val afkReward3= TblTool.toIntList(col(11))
		val waterCost= TblTool.toIntList(col(12))
		val waterReward= TblTool.toIntList(col(13))
		AncientTreeLevelTbl(id,period,rank,star,dewRequire,require,reward,selectableReward,selectableCount,afkReward1,afkReward2,afkReward3,waterCost,waterReward)
    }
}
object AncientTreePeriodTbl{
	def apply(tblRow:String): AncientTreePeriodTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val period= TblTool.toInt(col(1))
		val img= TblTool.toString(col(2))
		val name= TblTool.toString(col(3))
		AncientTreePeriodTbl(id,period,img,name)
    }
}
object PackRuleTbl{
	def apply(tblRow:String): PackRuleTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val tip= TblTool.toString(col(1))
		val ruleCode= TblTool.toInt(col(2))
		val triggerEvent= TblTool.toStringList(col(3))
		val triggerPredicate= TblTool.toStringList(col(4))
		val playerClass= TblTool.toIntList(col(5))
		val packageId= TblTool.toIntList(col(6))
		val duration= TblTool.toInt(col(7))
		val limit= TblTool.toInt(col(8))
		val group= TblTool.toInt(col(9))
		val entranceImg= TblTool.toString(col(10))
		val titleImg= TblTool.toString(col(11))
		PackRuleTbl(id,tip,ruleCode,triggerEvent,triggerPredicate,playerClass,packageId,duration,limit,group,entranceImg,titleImg)
    }
}
object LevelPackageTbl{
	def apply(tblRow:String): LevelPackageTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val packName= TblTool.toString(col(1))
		val missionLv= TblTool.toInt(col(2))
		val duration= TblTool.toInt(col(3))
		val reward= TblTool.toIntList(col(4))
		val packageId= TblTool.toInt(col(5))
		val showType= TblTool.toInt(col(6))
		val img= TblTool.toString(col(7))
		val price= TblTool.toInt(col(8))
		LevelPackageTbl(id,packName,missionLv,duration,reward,packageId,showType,img,price)
    }
}
object RuleTextTbl{
	def apply(tblRow:String): RuleTextTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val config= TblTool.toStringList(col(1))
		val tip= TblTool.toString(col(2))
		val field= TblTool.toString(col(3))
		RuleTextTbl(id,config,tip,field)
    }
}
object NewPlayerPackageTbl{
	def apply(tblRow:String): NewPlayerPackageTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val packName= TblTool.toString(col(1))
		val reward= TblTool.toIntList(col(2))
		val packageId= TblTool.toInt(col(3))
		val compatibleMark= TblTool.toString(col(4))
		val showType= TblTool.toInt(col(5))
		val img= TblTool.toString(col(6))
		NewPlayerPackageTbl(id,packName,reward,packageId,compatibleMark,showType,img)
    }
}
object FundtableTbl{
	def apply(tblRow:String): FundtableTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val freeGet= TblTool.toIntList(col(2))
		val freeDiamond= TblTool.toInt(col(3))
		val freeCoin= TblTool.toInt(col(4))
		val topupGet= TblTool.toIntList(col(5))
		val topupDiamond= TblTool.toInt(col(6))
		val topupCoin= TblTool.toInt(col(7))
		FundtableTbl(id,day,freeGet,freeDiamond,freeCoin,topupGet,topupDiamond,topupCoin)
    }
}
object Fundtable2Tbl{
	def apply(tblRow:String): Fundtable2Tbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val freeGet= TblTool.toIntList(col(2))
		val freeDiamond= TblTool.toInt(col(3))
		val freeCoin= TblTool.toInt(col(4))
		val topupGet= TblTool.toIntList(col(5))
		val topupDiamond= TblTool.toInt(col(6))
		val topupCoin= TblTool.toInt(col(7))
		Fundtable2Tbl(id,day,freeGet,freeDiamond,freeCoin,topupGet,topupDiamond,topupCoin)
    }
}
object NewYearFundTbl{
	def apply(tblRow:String): NewYearFundTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val day= TblTool.toInt(col(1))
		val freeGet= TblTool.toIntList(col(2))
		val freeDiamond= TblTool.toInt(col(3))
		val freeCoin= TblTool.toInt(col(4))
		val topupGet= TblTool.toIntList(col(5))
		val topupDiamond= TblTool.toInt(col(6))
		val topupCoin= TblTool.toInt(col(7))
		NewYearFundTbl(id,day,freeGet,freeDiamond,freeCoin,topupGet,topupDiamond,topupCoin)
    }
}
object FundRewardTbl{
	def apply(tblRow:String): FundRewardTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val fundCode= TblTool.toInt(col(1))
		val day= TblTool.toInt(col(2))
		val freeItem= TblTool.toIntList(col(3))
		val rechargeItem= TblTool.toIntList(col(4))
		FundRewardTbl(id,fundCode,day,freeItem,rechargeItem)
    }
}
object FundConfigTbl{
	def apply(tblRow:String): FundConfigTbl = {
		val col = tblRow.split("\t")
		val id= TblTool.toInt(col(0))
		val fundCode= TblTool.toInt(col(1))
		val kind= TblTool.toString(col(2))
		val packageId= TblTool.toInt(col(3))
		val valueTxt= TblTool.toString(col(4))
		val toggleImg= TblTool.toString(col(5))
		val fundName= TblTool.toString(col(6))
		val entranceImg= TblTool.toString(col(7))
		val imgs= TblTool.toStringList(col(8))
		val fundTime= TblTool.toStringList(col(9))
		val fundTimeStr= TblTool.toString(col(10))
		FundConfigTbl(id,fundCode,kind,packageId,valueTxt,toggleImg,fundName,entranceImg,imgs,fundTime,fundTimeStr)
    }
}

