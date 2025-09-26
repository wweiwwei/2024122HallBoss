
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.table

import com.fasterxml.jackson.databind.JsonNode
import com.handsomegames.GameServer.CommonUtil.JsonUtil
import com.handsomegames.GameServer.Service.GameTableService

internal object TblTool {
    fun toInt(str: String): Int {
        return if (str == "?") -1 else str.trim().toInt()
    }

    fun toLong(str: String): Long {
        return if (str == "?") -1 else str.trim().toLong()
    }

    fun toIntList(str: String): List<Int> {
        return if (str == "?") ArrayList() else str.split("|").map { it.trim().toInt() }
    }

    fun toLongList(str: String): List<Long> {
        return if (str == "?") ArrayList() else str.split("|").map { it.trim().toLong() }
    }

    fun toString(str: String): String {
        return if (str == "?") "" else str
    }

    fun toStringList(str: String): List<String> {
        return if (str == "?") ArrayList() else str.split("|").map { it }
    }
}

object GTable {
    private var data: TableData = TableData(load()!!)
    private fun load(): JsonNode? {
        val str = GameTableService.getGameTable()
        return if (str == null) {
            null
        } else {
            JsonUtil.parseJsonNode(str)
        }
    }

    fun reload(newData: String): Boolean {
        data = TableData(JsonUtil.parseJsonNode(newData))
        GIndex.reload()
        return true
    }


    val areanaDailyRewardTblList: List<AreanaDailyRewardTbl>
    get() = data.areanaDailyRewardTblList
    val areanaDailyRewardTblMap: Map<Int,AreanaDailyRewardTbl>
    get() = data.areanaDailyRewardTblMap
    val areanaRankRewardTblList: List<AreanaRankRewardTbl>
    get() = data.areanaRankRewardTblList
    val areanaRankRewardTblMap: Map<Int,AreanaRankRewardTbl>
    get() = data.areanaRankRewardTblMap
    val areanaShopTblList: List<AreanaShopTbl>
    get() = data.areanaShopTblList
    val areanaShopTblMap: Map<Int,AreanaShopTbl>
    get() = data.areanaShopTblMap
    val arenaPointRewardTblList: List<ArenaPointRewardTbl>
    get() = data.arenaPointRewardTblList
    val arenaPointRewardTblMap: Map<Int,ArenaPointRewardTbl>
    get() = data.arenaPointRewardTblMap
    val arenaDailyPointRewardTblList: List<ArenaDailyPointRewardTbl>
    get() = data.arenaDailyPointRewardTblList
    val arenaDailyPointRewardTblMap: Map<Int,ArenaDailyPointRewardTbl>
    get() = data.arenaDailyPointRewardTblMap
    val peakArenaRewardTblList: List<PeakArenaRewardTbl>
    get() = data.peakArenaRewardTblList
    val peakArenaRewardTblMap: Map<Int,PeakArenaRewardTbl>
    get() = data.peakArenaRewardTblMap
    val banquetLvRewardTblList: List<BanquetLvRewardTbl>
    get() = data.banquetLvRewardTblList
    val banquetLvRewardTblMap: Map<Int,BanquetLvRewardTbl>
    get() = data.banquetLvRewardTblMap
    val banquetRankRewardTblList: List<BanquetRankRewardTbl>
    get() = data.banquetRankRewardTblList
    val banquetRankRewardTblMap: Map<Int,BanquetRankRewardTbl>
    get() = data.banquetRankRewardTblMap
    val banquetShopTblList: List<BanquetShopTbl>
    get() = data.banquetShopTblList
    val banquetShopTblMap: Map<Int,BanquetShopTbl>
    get() = data.banquetShopTblMap
    val banquetTaskTblList: List<BanquetTaskTbl>
    get() = data.banquetTaskTblList
    val banquetTaskTblMap: Map<Int,BanquetTaskTbl>
    get() = data.banquetTaskTblMap
    val battleSkillTblList: List<BattleSkillTbl>
    get() = data.battleSkillTblList
    val battleSkillTblMap: Map<Int,BattleSkillTbl>
    get() = data.battleSkillTblMap
    val battlePassiveTblList: List<BattlePassiveTbl>
    get() = data.battlePassiveTblList
    val battlePassiveTblMap: Map<Int,BattlePassiveTbl>
    get() = data.battlePassiveTblMap
    val battleAddBuffTblList: List<BattleAddBuffTbl>
    get() = data.battleAddBuffTblList
    val battleAddBuffTblMap: Map<Int,BattleAddBuffTbl>
    get() = data.battleAddBuffTblMap
    val battleRandomBuffTblList: List<BattleRandomBuffTbl>
    get() = data.battleRandomBuffTblList
    val battleRandomBuffTblMap: Map<Int,BattleRandomBuffTbl>
    get() = data.battleRandomBuffTblMap
    val battleRecoverTblList: List<BattleRecoverTbl>
    get() = data.battleRecoverTblList
    val battleRecoverTblMap: Map<Int,BattleRecoverTbl>
    get() = data.battleRecoverTblMap
    val battleDamageTblList: List<BattleDamageTbl>
    get() = data.battleDamageTblList
    val battleDamageTblMap: Map<Int,BattleDamageTbl>
    get() = data.battleDamageTblMap
    val battleAddMarkTblList: List<BattleAddMarkTbl>
    get() = data.battleAddMarkTblList
    val battleAddMarkTblMap: Map<Int,BattleAddMarkTbl>
    get() = data.battleAddMarkTblMap
    val battleAddStateTblList: List<BattleAddStateTbl>
    get() = data.battleAddStateTblList
    val battleAddStateTblMap: Map<Int,BattleAddStateTbl>
    get() = data.battleAddStateTblMap
    val challengeHangupTblList: List<ChallengeHangupTbl>
    get() = data.challengeHangupTblList
    val challengeHangupTblMap: Map<Int,ChallengeHangupTbl>
    get() = data.challengeHangupTblMap
    val chargeTblList: List<ChargeTbl>
    get() = data.chargeTblList
    val chargeTblMap: Map<Int,ChargeTbl>
    get() = data.chargeTblMap
    val collectionTblList: List<CollectionTbl>
    get() = data.collectionTblList
    val collectionTblMap: Map<Int,CollectionTbl>
    get() = data.collectionTblMap
    val collectionBuffTblList: List<CollectionBuffTbl>
    get() = data.collectionBuffTblList
    val collectionBuffTblMap: Map<Int,CollectionBuffTbl>
    get() = data.collectionBuffTblMap
    val collectionExpTblList: List<CollectionExpTbl>
    get() = data.collectionExpTblList
    val collectionExpTblMap: Map<Int,CollectionExpTbl>
    get() = data.collectionExpTblMap
    val gameConfigTblList: List<GameConfigTbl>
    get() = data.gameConfigTblList
    val gameConfigTblMap: Map<Int,GameConfigTbl>
    get() = data.gameConfigTblMap
    val buffConfigTblList: List<BuffConfigTbl>
    get() = data.buffConfigTblList
    val buffConfigTblMap: Map<Int,BuffConfigTbl>
    get() = data.buffConfigTblMap
    val cumulativeRechargeTblList: List<CumulativeRechargeTbl>
    get() = data.cumulativeRechargeTblList
    val cumulativeRechargeTblMap: Map<Int,CumulativeRechargeTbl>
    get() = data.cumulativeRechargeTblMap
    val activityGatherTblList: List<ActivityGatherTbl>
    get() = data.activityGatherTblList
    val activityGatherTblMap: Map<Int,ActivityGatherTbl>
    get() = data.activityGatherTblMap
    val activityGatherFreeTblList: List<ActivityGatherFreeTbl>
    get() = data.activityGatherFreeTblList
    val activityGatherFreeTblMap: Map<Int,ActivityGatherFreeTbl>
    get() = data.activityGatherFreeTblMap
    val newActivityTblList: List<NewActivityTbl>
    get() = data.newActivityTblList
    val newActivityTblMap: Map<Int,NewActivityTbl>
    get() = data.newActivityTblMap
    val employeeTblList: List<EmployeeTbl>
    get() = data.employeeTblList
    val employeeTblMap: Map<Int,EmployeeTbl>
    get() = data.employeeTblMap
    val skillsTblList: List<SkillsTbl>
    get() = data.skillsTblList
    val skillsTblMap: Map<Int,SkillsTbl>
    get() = data.skillsTblMap
    val employeeExpTblList: List<EmployeeExpTbl>
    get() = data.employeeExpTblList
    val employeeExpTblMap: Map<Int,EmployeeExpTbl>
    get() = data.employeeExpTblMap
    val employeePrefixTblList: List<EmployeePrefixTbl>
    get() = data.employeePrefixTblList
    val employeePrefixTblMap: Map<Int,EmployeePrefixTbl>
    get() = data.employeePrefixTblMap
    val employeeFragTblList: List<EmployeeFragTbl>
    get() = data.employeeFragTblList
    val employeeFragTblMap: Map<Int,EmployeeFragTbl>
    get() = data.employeeFragTblMap
    val upStarTblList: List<UpStarTbl>
    get() = data.upStarTblList
    val upStarTblMap: Map<Int,UpStarTbl>
    get() = data.upStarTblMap
    val starBattleTblList: List<StarBattleTbl>
    get() = data.starBattleTblList
    val starBattleTblMap: Map<Int,StarBattleTbl>
    get() = data.starBattleTblMap
    val enemyBattleTblList: List<EnemyBattleTbl>
    get() = data.enemyBattleTblList
    val enemyBattleTblMap: Map<Int,EnemyBattleTbl>
    get() = data.enemyBattleTblMap
    val enemyShopTblList: List<EnemyShopTbl>
    get() = data.enemyShopTblList
    val enemyShopTblMap: Map<Int,EnemyShopTbl>
    get() = data.enemyShopTblMap
    val forceGuideTblList: List<ForceGuideTbl>
    get() = data.forceGuideTblList
    val forceGuideTblMap: Map<Int,ForceGuideTbl>
    get() = data.forceGuideTblMap
    val globalActivityGatherTblList: List<GlobalActivityGatherTbl>
    get() = data.globalActivityGatherTblList
    val globalActivityGatherTblMap: Map<Int,GlobalActivityGatherTbl>
    get() = data.globalActivityGatherTblMap
    val integralRewardTblList: List<IntegralRewardTbl>
    get() = data.integralRewardTblList
    val integralRewardTblMap: Map<Int,IntegralRewardTbl>
    get() = data.integralRewardTblMap
    val integralTaskTblList: List<IntegralTaskTbl>
    get() = data.integralTaskTblList
    val integralTaskTblMap: Map<Int,IntegralTaskTbl>
    get() = data.integralTaskTblMap
    val integralChestTblList: List<IntegralChestTbl>
    get() = data.integralChestTblList
    val integralChestTblMap: Map<Int,IntegralChestTbl>
    get() = data.integralChestTblMap
    val materialShopTblList: List<MaterialShopTbl>
    get() = data.materialShopTblList
    val materialShopTblMap: Map<Int,MaterialShopTbl>
    get() = data.materialShopTblMap
    val mineRewardTblList: List<MineRewardTbl>
    get() = data.mineRewardTblList
    val mineRewardTblMap: Map<Int,MineRewardTbl>
    get() = data.mineRewardTblMap
    val mineMapAreaTblList: List<MineMapAreaTbl>
    get() = data.mineMapAreaTblList
    val mineMapAreaTblMap: Map<Int,MineMapAreaTbl>
    get() = data.mineMapAreaTblMap
    val mineBattleMapTblList: List<MineBattleMapTbl>
    get() = data.mineBattleMapTblList
    val mineBattleMapTblMap: Map<Int,MineBattleMapTbl>
    get() = data.mineBattleMapTblMap
    val mineMonsterTblList: List<MineMonsterTbl>
    get() = data.mineMonsterTblList
    val mineMonsterTblMap: Map<Int,MineMonsterTbl>
    get() = data.mineMonsterTblMap
    val mineShopTblList: List<MineShopTbl>
    get() = data.mineShopTblList
    val mineShopTblMap: Map<Int,MineShopTbl>
    get() = data.mineShopTblMap
    val achievementMissionTblList: List<AchievementMissionTbl>
    get() = data.achievementMissionTblList
    val achievementMissionTblMap: Map<Int,AchievementMissionTbl>
    get() = data.achievementMissionTblMap
    val subAchievementMissionTblList: List<SubAchievementMissionTbl>
    get() = data.subAchievementMissionTblList
    val subAchievementMissionTblMap: Map<Int,SubAchievementMissionTbl>
    get() = data.subAchievementMissionTblMap
    val missionTblList: List<MissionTbl>
    get() = data.missionTblList
    val missionTblMap: Map<Int,MissionTbl>
    get() = data.missionTblMap
    val missionLvTblList: List<MissionLvTbl>
    get() = data.missionLvTblList
    val missionLvTblMap: Map<Int,MissionLvTbl>
    get() = data.missionLvTblMap
    val dailyMissionTblList: List<DailyMissionTbl>
    get() = data.dailyMissionTblList
    val dailyMissionTblMap: Map<Int,DailyMissionTbl>
    get() = data.dailyMissionTblMap
    val newbieTaskTblList: List<NewbieTaskTbl>
    get() = data.newbieTaskTblList
    val newbieTaskTblMap: Map<Int,NewbieTaskTbl>
    get() = data.newbieTaskTblMap
    val newbieTaskAwardTblList: List<NewbieTaskAwardTbl>
    get() = data.newbieTaskAwardTblList
    val newbieTaskAwardTblMap: Map<Int,NewbieTaskAwardTbl>
    get() = data.newbieTaskAwardTblMap
    val bossOrderRewardTblList: List<BossOrderRewardTbl>
    get() = data.bossOrderRewardTblList
    val bossOrderRewardTblMap: Map<Int,BossOrderRewardTbl>
    get() = data.bossOrderRewardTblMap
    val newYearMissionTblList: List<NewYearMissionTbl>
    get() = data.newYearMissionTblList
    val newYearMissionTblMap: Map<Int,NewYearMissionTbl>
    get() = data.newYearMissionTblMap
    val newYearjigsawTblList: List<NewYearjigsawTbl>
    get() = data.newYearjigsawTblList
    val newYearjigsawTblMap: Map<Int,NewYearjigsawTbl>
    get() = data.newYearjigsawTblMap
    val jigsawPngTblList: List<JigsawPngTbl>
    get() = data.jigsawPngTblList
    val jigsawPngTblMap: Map<Int,JigsawPngTbl>
    get() = data.jigsawPngTblMap
    val raceMissionTblList: List<RaceMissionTbl>
    get() = data.raceMissionTblList
    val raceMissionTblMap: Map<Int,RaceMissionTbl>
    get() = data.raceMissionTblMap
    val raceRankRewardTblList: List<RaceRankRewardTbl>
    get() = data.raceRankRewardTblList
    val raceRankRewardTblMap: Map<Int,RaceRankRewardTbl>
    get() = data.raceRankRewardTblMap
    val raceShopTblList: List<RaceShopTbl>
    get() = data.raceShopTblList
    val raceShopTblMap: Map<Int,RaceShopTbl>
    get() = data.raceShopTblMap
    val raceCaveTblList: List<RaceCaveTbl>
    get() = data.raceCaveTblList
    val raceCaveTblMap: Map<Int,RaceCaveTbl>
    get() = data.raceCaveTblMap
    val raceMonsterTblList: List<RaceMonsterTbl>
    get() = data.raceMonsterTblList
    val raceMonsterTblMap: Map<Int,RaceMonsterTbl>
    get() = data.raceMonsterTblMap
    val raceFacilityAttrTblList: List<RaceFacilityAttrTbl>
    get() = data.raceFacilityAttrTblList
    val raceFacilityAttrTblMap: Map<Int,RaceFacilityAttrTbl>
    get() = data.raceFacilityAttrTblMap
    val raceFormulaAttrTblList: List<RaceFormulaAttrTbl>
    get() = data.raceFormulaAttrTblList
    val raceFormulaAttrTblMap: Map<Int,RaceFormulaAttrTbl>
    get() = data.raceFormulaAttrTblMap
    val raceChallengeRankingTblList: List<RaceChallengeRankingTbl>
    get() = data.raceChallengeRankingTblList
    val raceChallengeRankingTblMap: Map<Int,RaceChallengeRankingTbl>
    get() = data.raceChallengeRankingTblMap
    val raceTeamRewardTblList: List<RaceTeamRewardTbl>
    get() = data.raceTeamRewardTblList
    val raceTeamRewardTblMap: Map<Int,RaceTeamRewardTbl>
    get() = data.raceTeamRewardTblMap
    val radarConfigTblList: List<RadarConfigTbl>
    get() = data.radarConfigTblList
    val radarConfigTblMap: Map<Int,RadarConfigTbl>
    get() = data.radarConfigTblMap
    val radarBattleTblList: List<RadarBattleTbl>
    get() = data.radarBattleTblList
    val radarBattleTblMap: Map<Int,RadarBattleTbl>
    get() = data.radarBattleTblMap
    val radarDialogueTblList: List<RadarDialogueTbl>
    get() = data.radarDialogueTblList
    val radarDialogueTblMap: Map<Int,RadarDialogueTbl>
    get() = data.radarDialogueTblMap
    val radarDialogueRequireTblList: List<RadarDialogueRequireTbl>
    get() = data.radarDialogueRequireTblList
    val radarDialogueRequireTblMap: Map<Int,RadarDialogueRequireTbl>
    get() = data.radarDialogueRequireTblMap
    val radarOrderTblList: List<RadarOrderTbl>
    get() = data.radarOrderTblList
    val radarOrderTblMap: Map<Int,RadarOrderTbl>
    get() = data.radarOrderTblMap
    val radarOrderTextTblList: List<RadarOrderTextTbl>
    get() = data.radarOrderTextTblList
    val radarOrderTextTblMap: Map<Int,RadarOrderTextTbl>
    get() = data.radarOrderTextTblMap
    val recruitMissionTblList: List<RecruitMissionTbl>
    get() = data.recruitMissionTblList
    val recruitMissionTblMap: Map<Int,RecruitMissionTbl>
    get() = data.recruitMissionTblMap
    val reShopTblList: List<ReShopTbl>
    get() = data.reShopTblList
    val reShopTblMap: Map<Int,ReShopTbl>
    get() = data.reShopTblMap
    val rubbishRewardTblList: List<RubbishRewardTbl>
    get() = data.rubbishRewardTblList
    val rubbishRewardTblMap: Map<Int,RubbishRewardTbl>
    get() = data.rubbishRewardTblMap
    val saleStationConfigTblList: List<SaleStationConfigTbl>
    get() = data.saleStationConfigTblList
    val saleStationConfigTblMap: Map<Int,SaleStationConfigTbl>
    get() = data.saleStationConfigTblMap
    val saleStationBuffTblList: List<SaleStationBuffTbl>
    get() = data.saleStationBuffTblList
    val saleStationBuffTblMap: Map<Int,SaleStationBuffTbl>
    get() = data.saleStationBuffTblMap
    val saleStationJobTblList: List<SaleStationJobTbl>
    get() = data.saleStationJobTblList
    val saleStationJobTblMap: Map<Int,SaleStationJobTbl>
    get() = data.saleStationJobTblMap
    val saleStationTechTblList: List<SaleStationTechTbl>
    get() = data.saleStationTechTblList
    val saleStationTechTblMap: Map<Int,SaleStationTechTbl>
    get() = data.saleStationTechTblMap
    val saleStationTechBuffTblList: List<SaleStationTechBuffTbl>
    get() = data.saleStationTechBuffTblList
    val saleStationTechBuffTblMap: Map<Int,SaleStationTechBuffTbl>
    get() = data.saleStationTechBuffTblMap
    val saleStationComboTblList: List<SaleStationComboTbl>
    get() = data.saleStationComboTblList
    val saleStationComboTblMap: Map<Int,SaleStationComboTbl>
    get() = data.saleStationComboTblMap
    val facilityTblList: List<FacilityTbl>
    get() = data.facilityTblList
    val facilityTblMap: Map<Int,FacilityTbl>
    get() = data.facilityTblMap
    val facilityAttrTblList: List<FacilityAttrTbl>
    get() = data.facilityAttrTblList
    val facilityAttrTblMap: Map<Int,FacilityAttrTbl>
    get() = data.facilityAttrTblMap
    val formulaAttrTblList: List<FormulaAttrTbl>
    get() = data.formulaAttrTblList
    val formulaAttrTblMap: Map<Int,FormulaAttrTbl>
    get() = data.formulaAttrTblMap
    val eventMapTblList: List<EventMapTbl>
    get() = data.eventMapTblList
    val eventMapTblMap: Map<Int,EventMapTbl>
    get() = data.eventMapTblMap
    val eventTblList: List<EventTbl>
    get() = data.eventTblList
    val eventTblMap: Map<Int,EventTbl>
    get() = data.eventTblMap
    val signInTblList: List<SignInTbl>
    get() = data.signInTblList
    val signInTblMap: Map<Int,SignInTbl>
    get() = data.signInTblMap
    val statueTblList: List<StatueTbl>
    get() = data.statueTblList
    val statueTblMap: Map<Int,StatueTbl>
    get() = data.statueTblMap
    val statueItemTblList: List<StatueItemTbl>
    get() = data.statueItemTblList
    val statueItemTblMap: Map<Int,StatueItemTbl>
    get() = data.statueItemTblMap
    val statueUpLevelTblList: List<StatueUpLevelTbl>
    get() = data.statueUpLevelTblList
    val statueUpLevelTblMap: Map<Int,StatueUpLevelTbl>
    get() = data.statueUpLevelTblMap
    val statueQualityTblList: List<StatueQualityTbl>
    get() = data.statueQualityTblList
    val statueQualityTblMap: Map<Int,StatueQualityTbl>
    get() = data.statueQualityTblMap
    val employeeStatueSlotTblList: List<EmployeeStatueSlotTbl>
    get() = data.employeeStatueSlotTblList
    val employeeStatueSlotTblMap: Map<Int,EmployeeStatueSlotTbl>
    get() = data.employeeStatueSlotTblMap
    val surmountTblList: List<SurmountTbl>
    get() = data.surmountTblList
    val surmountTblMap: Map<Int,SurmountTbl>
    get() = data.surmountTblMap
    val surmountConsumeTblList: List<SurmountConsumeTbl>
    get() = data.surmountConsumeTblList
    val surmountConsumeTblMap: Map<Int,SurmountConsumeTbl>
    get() = data.surmountConsumeTblMap
    val systemUnlockTblList: List<SystemUnlockTbl>
    get() = data.systemUnlockTblList
    val systemUnlockTblMap: Map<Int,SystemUnlockTbl>
    get() = data.systemUnlockTblMap
    val talentEffectTblList: List<TalentEffectTbl>
    get() = data.talentEffectTblList
    val talentEffectTblMap: Map<Int,TalentEffectTbl>
    get() = data.talentEffectTblMap
    val thiefRewardTblList: List<ThiefRewardTbl>
    get() = data.thiefRewardTblList
    val thiefRewardTblMap: Map<Int,ThiefRewardTbl>
    get() = data.thiefRewardTblMap
    val towerChallengeTblList: List<TowerChallengeTbl>
    get() = data.towerChallengeTblList
    val towerChallengeTblMap: Map<Int,TowerChallengeTbl>
    get() = data.towerChallengeTblMap
    val towerMonsterTblList: List<TowerMonsterTbl>
    get() = data.towerMonsterTblList
    val towerMonsterTblMap: Map<Int,TowerMonsterTbl>
    get() = data.towerMonsterTblMap
    val treasureChestTblList: List<TreasureChestTbl>
    get() = data.treasureChestTblList
    val treasureChestTblMap: Map<Int,TreasureChestTbl>
    get() = data.treasureChestTblMap
    val treasureChestPointTblList: List<TreasureChestPointTbl>
    get() = data.treasureChestPointTblList
    val treasureChestPointTblMap: Map<Int,TreasureChestPointTbl>
    get() = data.treasureChestPointTblMap
    val videoRewardTblList: List<VideoRewardTbl>
    get() = data.videoRewardTblList
    val videoRewardTblMap: Map<Int,VideoRewardTbl>
    get() = data.videoRewardTblMap
    val warOrderTblList: List<WarOrderTbl>
    get() = data.warOrderTblList
    val warOrderTblMap: Map<Int,WarOrderTbl>
    get() = data.warOrderTblMap
    val warOrderConfigTblList: List<WarOrderConfigTbl>
    get() = data.warOrderConfigTblList
    val warOrderConfigTblMap: Map<Int,WarOrderConfigTbl>
    get() = data.warOrderConfigTblMap
    val yearBeastTblList: List<YearBeastTbl>
    get() = data.yearBeastTblList
    val yearBeastTblMap: Map<Int,YearBeastTbl>
    get() = data.yearBeastTblMap
    val yearMonsterTblList: List<YearMonsterTbl>
    get() = data.yearMonsterTblList
    val yearMonsterTblMap: Map<Int,YearMonsterTbl>
    get() = data.yearMonsterTblMap
    val peakArenaShopTblList: List<PeakArenaShopTbl>
    get() = data.peakArenaShopTblList
    val peakArenaShopTblMap: Map<Int,PeakArenaShopTbl>
    get() = data.peakArenaShopTblMap
    val exchangeTaskTblList: List<ExchangeTaskTbl>
    get() = data.exchangeTaskTblList
    val exchangeTaskTblMap: Map<Int,ExchangeTaskTbl>
    get() = data.exchangeTaskTblMap
    val exchangeShopTblList: List<ExchangeShopTbl>
    get() = data.exchangeShopTblList
    val exchangeShopTblMap: Map<Int,ExchangeShopTbl>
    get() = data.exchangeShopTblMap
    val battleMapTblList: List<BattleMapTbl>
    get() = data.battleMapTblList
    val battleMapTblMap: Map<Int,BattleMapTbl>
    get() = data.battleMapTblMap
    val monsterTblList: List<MonsterTbl>
    get() = data.monsterTblList
    val monsterTblMap: Map<Int,MonsterTbl>
    get() = data.monsterTblMap
    val challengePassMapTblList: List<ChallengePassMapTbl>
    get() = data.challengePassMapTblList
    val challengePassMapTblMap: Map<Int,ChallengePassMapTbl>
    get() = data.challengePassMapTblMap
    val challengePassInfoTblList: List<ChallengePassInfoTbl>
    get() = data.challengePassInfoTblList
    val challengePassInfoTblMap: Map<Int,ChallengePassInfoTbl>
    get() = data.challengePassInfoTblMap
    val challengePassMonsterTblList: List<ChallengePassMonsterTbl>
    get() = data.challengePassMonsterTblList
    val challengePassMonsterTblMap: Map<Int,ChallengePassMonsterTbl>
    get() = data.challengePassMonsterTblMap
    val newsTblList: List<NewsTbl>
    get() = data.newsTblList
    val newsTblMap: Map<Int,NewsTbl>
    get() = data.newsTblMap
    val dialogueTblList: List<DialogueTbl>
    get() = data.dialogueTblList
    val dialogueTblMap: Map<Int,DialogueTbl>
    get() = data.dialogueTblMap
    val miniGameAwardTblList: List<MiniGameAwardTbl>
    get() = data.miniGameAwardTblList
    val miniGameAwardTblMap: Map<Int,MiniGameAwardTbl>
    get() = data.miniGameAwardTblMap
    val employeePropertyEffectTblList: List<EmployeePropertyEffectTbl>
    get() = data.employeePropertyEffectTblList
    val employeePropertyEffectTblMap: Map<Int,EmployeePropertyEffectTbl>
    get() = data.employeePropertyEffectTblMap
    val luckySpinTblList: List<LuckySpinTbl>
    get() = data.luckySpinTblList
    val luckySpinTblMap: Map<Int,LuckySpinTbl>
    get() = data.luckySpinTblMap
    val luckySpinshopTblList: List<LuckySpinshopTbl>
    get() = data.luckySpinshopTblList
    val luckySpinshopTblMap: Map<Int,LuckySpinshopTbl>
    get() = data.luckySpinshopTblMap
    val recruitActivityRewardTblList: List<RecruitActivityRewardTbl>
    get() = data.recruitActivityRewardTblList
    val recruitActivityRewardTblMap: Map<Int,RecruitActivityRewardTbl>
    get() = data.recruitActivityRewardTblMap
    val recruitActivityConfigTblList: List<RecruitActivityConfigTbl>
    get() = data.recruitActivityConfigTblList
    val recruitActivityConfigTblMap: Map<Int,RecruitActivityConfigTbl>
    get() = data.recruitActivityConfigTblMap
    val newPlayerSevenDayMissionTblList: List<NewPlayerSevenDayMissionTbl>
    get() = data.newPlayerSevenDayMissionTblList
    val newPlayerSevenDayMissionTblMap: Map<Int,NewPlayerSevenDayMissionTbl>
    get() = data.newPlayerSevenDayMissionTblMap
    val newPlayerSevenDayRewardTblList: List<NewPlayerSevenDayRewardTbl>
    get() = data.newPlayerSevenDayRewardTblList
    val newPlayerSevenDayRewardTblMap: Map<Int,NewPlayerSevenDayRewardTbl>
    get() = data.newPlayerSevenDayRewardTblMap
    val newPlayerSevenDayConfigTblList: List<NewPlayerSevenDayConfigTbl>
    get() = data.newPlayerSevenDayConfigTblList
    val newPlayerSevenDayConfigTblMap: Map<Int,NewPlayerSevenDayConfigTbl>
    get() = data.newPlayerSevenDayConfigTblMap
    val newPlayerRisePackageTblList: List<NewPlayerRisePackageTbl>
    get() = data.newPlayerRisePackageTblList
    val newPlayerRisePackageTblMap: Map<Int,NewPlayerRisePackageTbl>
    get() = data.newPlayerRisePackageTblMap
    val firstpackageTblList: List<FirstpackageTbl>
    get() = data.firstpackageTblList
    val firstpackageTblMap: Map<Int,FirstpackageTbl>
    get() = data.firstpackageTblMap
    val raceEnemyTblList: List<RaceEnemyTbl>
    get() = data.raceEnemyTblList
    val raceEnemyTblMap: Map<Int,RaceEnemyTbl>
    get() = data.raceEnemyTblMap
    val seedTblList: List<SeedTbl>
    get() = data.seedTblList
    val seedTblMap: Map<Int,SeedTbl>
    get() = data.seedTblMap
    val plantSeedlingTblList: List<PlantSeedlingTbl>
    get() = data.plantSeedlingTblList
    val plantSeedlingTblMap: Map<Int,PlantSeedlingTbl>
    get() = data.plantSeedlingTblMap
    val flowerTblList: List<FlowerTbl>
    get() = data.flowerTblList
    val flowerTblMap: Map<Int,FlowerTbl>
    get() = data.flowerTblMap
    val petEggsTblList: List<PetEggsTbl>
    get() = data.petEggsTblList
    val petEggsTblMap: Map<Int,PetEggsTbl>
    get() = data.petEggsTblMap
    val petSeedlingTblList: List<PetSeedlingTbl>
    get() = data.petSeedlingTblList
    val petSeedlingTblMap: Map<Int,PetSeedlingTbl>
    get() = data.petSeedlingTblMap
    val petTblList: List<PetTbl>
    get() = data.petTblList
    val petTblMap: Map<Int,PetTbl>
    get() = data.petTblMap
    val plantUnlockTblList: List<PlantUnlockTbl>
    get() = data.plantUnlockTblList
    val plantUnlockTblMap: Map<Int,PlantUnlockTbl>
    get() = data.plantUnlockTblMap
    val manorShopTblList: List<ManorShopTbl>
    get() = data.manorShopTblList
    val manorShopTblMap: Map<Int,ManorShopTbl>
    get() = data.manorShopTblMap
    val manorMakeFormulaTblList: List<ManorMakeFormulaTbl>
    get() = data.manorMakeFormulaTblList
    val manorMakeFormulaTblMap: Map<Int,ManorMakeFormulaTbl>
    get() = data.manorMakeFormulaTblMap
    val flowerSkillTblList: List<FlowerSkillTbl>
    get() = data.flowerSkillTblList
    val flowerSkillTblMap: Map<Int,FlowerSkillTbl>
    get() = data.flowerSkillTblMap
    val petSkillTblList: List<PetSkillTbl>
    get() = data.petSkillTblList
    val petSkillTblMap: Map<Int,PetSkillTbl>
    get() = data.petSkillTblMap
    val greenHouseUnlockTblList: List<GreenHouseUnlockTbl>
    get() = data.greenHouseUnlockTblList
    val greenHouseUnlockTblMap: Map<Int,GreenHouseUnlockTbl>
    get() = data.greenHouseUnlockTblMap
    val petRankUpTblList: List<PetRankUpTbl>
    get() = data.petRankUpTblList
    val petRankUpTblMap: Map<Int,PetRankUpTbl>
    get() = data.petRankUpTblMap
    val materialTblList: List<MaterialTbl>
    get() = data.materialTblList
    val materialTblMap: Map<Int,MaterialTbl>
    get() = data.materialTblMap
    val ancientTreeLevelTblList: List<AncientTreeLevelTbl>
    get() = data.ancientTreeLevelTblList
    val ancientTreeLevelTblMap: Map<Int,AncientTreeLevelTbl>
    get() = data.ancientTreeLevelTblMap
    val ancientTreePeriodTblList: List<AncientTreePeriodTbl>
    get() = data.ancientTreePeriodTblList
    val ancientTreePeriodTblMap: Map<Int,AncientTreePeriodTbl>
    get() = data.ancientTreePeriodTblMap
    val packRuleTblList: List<PackRuleTbl>
    get() = data.packRuleTblList
    val packRuleTblMap: Map<Int,PackRuleTbl>
    get() = data.packRuleTblMap
    val levelPackageTblList: List<LevelPackageTbl>
    get() = data.levelPackageTblList
    val levelPackageTblMap: Map<Int,LevelPackageTbl>
    get() = data.levelPackageTblMap
    val ruleTextTblList: List<RuleTextTbl>
    get() = data.ruleTextTblList
    val ruleTextTblMap: Map<Int,RuleTextTbl>
    get() = data.ruleTextTblMap
    val newPlayerPackageTblList: List<NewPlayerPackageTbl>
    get() = data.newPlayerPackageTblList
    val newPlayerPackageTblMap: Map<Int,NewPlayerPackageTbl>
    get() = data.newPlayerPackageTblMap
    val fundtableTblList: List<FundtableTbl>
    get() = data.fundtableTblList
    val fundtableTblMap: Map<Int,FundtableTbl>
    get() = data.fundtableTblMap
    val fundtable2TblList: List<Fundtable2Tbl>
    get() = data.fundtable2TblList
    val fundtable2TblMap: Map<Int,Fundtable2Tbl>
    get() = data.fundtable2TblMap
    val newYearFundTblList: List<NewYearFundTbl>
    get() = data.newYearFundTblList
    val newYearFundTblMap: Map<Int,NewYearFundTbl>
    get() = data.newYearFundTblMap
    val fundRewardTblList: List<FundRewardTbl>
    get() = data.fundRewardTblList
    val fundRewardTblMap: Map<Int,FundRewardTbl>
    get() = data.fundRewardTblMap
    val fundConfigTblList: List<FundConfigTbl>
    get() = data.fundConfigTblList
    val fundConfigTblMap: Map<Int,FundConfigTbl>
    get() = data.fundConfigTblMap
}

internal class TableData(val json: JsonNode) {
    val areanaDailyRewardTblList: List<AreanaDailyRewardTbl> = json.get("AreanaDailyRewardTbl").asText().split("\n").map { row -> AreanaDailyRewardTbl.from(row) }
    val areanaDailyRewardTblMap: Map<Int,AreanaDailyRewardTbl> = json.get("AreanaDailyRewardTbl").asText().split("\n").associate { row -> val t = AreanaDailyRewardTbl.from(row);Pair(t.id, t) }
    val areanaRankRewardTblList: List<AreanaRankRewardTbl> = json.get("AreanaRankRewardTbl").asText().split("\n").map { row -> AreanaRankRewardTbl.from(row) }
    val areanaRankRewardTblMap: Map<Int,AreanaRankRewardTbl> = json.get("AreanaRankRewardTbl").asText().split("\n").associate { row -> val t = AreanaRankRewardTbl.from(row);Pair(t.id, t) }
    val areanaShopTblList: List<AreanaShopTbl> = json.get("AreanaShopTbl").asText().split("\n").map { row -> AreanaShopTbl.from(row) }
    val areanaShopTblMap: Map<Int,AreanaShopTbl> = json.get("AreanaShopTbl").asText().split("\n").associate { row -> val t = AreanaShopTbl.from(row);Pair(t.id, t) }
    val arenaPointRewardTblList: List<ArenaPointRewardTbl> = json.get("ArenaPointRewardTbl").asText().split("\n").map { row -> ArenaPointRewardTbl.from(row) }
    val arenaPointRewardTblMap: Map<Int,ArenaPointRewardTbl> = json.get("ArenaPointRewardTbl").asText().split("\n").associate { row -> val t = ArenaPointRewardTbl.from(row);Pair(t.id, t) }
    val arenaDailyPointRewardTblList: List<ArenaDailyPointRewardTbl> = json.get("ArenaDailyPointRewardTbl").asText().split("\n").map { row -> ArenaDailyPointRewardTbl.from(row) }
    val arenaDailyPointRewardTblMap: Map<Int,ArenaDailyPointRewardTbl> = json.get("ArenaDailyPointRewardTbl").asText().split("\n").associate { row -> val t = ArenaDailyPointRewardTbl.from(row);Pair(t.id, t) }
    val peakArenaRewardTblList: List<PeakArenaRewardTbl> = json.get("PeakArenaRewardTbl").asText().split("\n").map { row -> PeakArenaRewardTbl.from(row) }
    val peakArenaRewardTblMap: Map<Int,PeakArenaRewardTbl> = json.get("PeakArenaRewardTbl").asText().split("\n").associate { row -> val t = PeakArenaRewardTbl.from(row);Pair(t.id, t) }
    val banquetLvRewardTblList: List<BanquetLvRewardTbl> = json.get("BanquetLvRewardTbl").asText().split("\n").map { row -> BanquetLvRewardTbl.from(row) }
    val banquetLvRewardTblMap: Map<Int,BanquetLvRewardTbl> = json.get("BanquetLvRewardTbl").asText().split("\n").associate { row -> val t = BanquetLvRewardTbl.from(row);Pair(t.id, t) }
    val banquetRankRewardTblList: List<BanquetRankRewardTbl> = json.get("BanquetRankRewardTbl").asText().split("\n").map { row -> BanquetRankRewardTbl.from(row) }
    val banquetRankRewardTblMap: Map<Int,BanquetRankRewardTbl> = json.get("BanquetRankRewardTbl").asText().split("\n").associate { row -> val t = BanquetRankRewardTbl.from(row);Pair(t.id, t) }
    val banquetShopTblList: List<BanquetShopTbl> = json.get("BanquetShopTbl").asText().split("\n").map { row -> BanquetShopTbl.from(row) }
    val banquetShopTblMap: Map<Int,BanquetShopTbl> = json.get("BanquetShopTbl").asText().split("\n").associate { row -> val t = BanquetShopTbl.from(row);Pair(t.id, t) }
    val banquetTaskTblList: List<BanquetTaskTbl> = json.get("BanquetTaskTbl").asText().split("\n").map { row -> BanquetTaskTbl.from(row) }
    val banquetTaskTblMap: Map<Int,BanquetTaskTbl> = json.get("BanquetTaskTbl").asText().split("\n").associate { row -> val t = BanquetTaskTbl.from(row);Pair(t.id, t) }
    val battleSkillTblList: List<BattleSkillTbl> = json.get("BattleSkillTbl").asText().split("\n").map { row -> BattleSkillTbl.from(row) }
    val battleSkillTblMap: Map<Int,BattleSkillTbl> = json.get("BattleSkillTbl").asText().split("\n").associate { row -> val t = BattleSkillTbl.from(row);Pair(t.id, t) }
    val battlePassiveTblList: List<BattlePassiveTbl> = json.get("BattlePassiveTbl").asText().split("\n").map { row -> BattlePassiveTbl.from(row) }
    val battlePassiveTblMap: Map<Int,BattlePassiveTbl> = json.get("BattlePassiveTbl").asText().split("\n").associate { row -> val t = BattlePassiveTbl.from(row);Pair(t.id, t) }
    val battleAddBuffTblList: List<BattleAddBuffTbl> = json.get("BattleAddBuffTbl").asText().split("\n").map { row -> BattleAddBuffTbl.from(row) }
    val battleAddBuffTblMap: Map<Int,BattleAddBuffTbl> = json.get("BattleAddBuffTbl").asText().split("\n").associate { row -> val t = BattleAddBuffTbl.from(row);Pair(t.id, t) }
    val battleRandomBuffTblList: List<BattleRandomBuffTbl> = json.get("BattleRandomBuffTbl").asText().split("\n").map { row -> BattleRandomBuffTbl.from(row) }
    val battleRandomBuffTblMap: Map<Int,BattleRandomBuffTbl> = json.get("BattleRandomBuffTbl").asText().split("\n").associate { row -> val t = BattleRandomBuffTbl.from(row);Pair(t.id, t) }
    val battleRecoverTblList: List<BattleRecoverTbl> = json.get("BattleRecoverTbl").asText().split("\n").map { row -> BattleRecoverTbl.from(row) }
    val battleRecoverTblMap: Map<Int,BattleRecoverTbl> = json.get("BattleRecoverTbl").asText().split("\n").associate { row -> val t = BattleRecoverTbl.from(row);Pair(t.id, t) }
    val battleDamageTblList: List<BattleDamageTbl> = json.get("BattleDamageTbl").asText().split("\n").map { row -> BattleDamageTbl.from(row) }
    val battleDamageTblMap: Map<Int,BattleDamageTbl> = json.get("BattleDamageTbl").asText().split("\n").associate { row -> val t = BattleDamageTbl.from(row);Pair(t.id, t) }
    val battleAddMarkTblList: List<BattleAddMarkTbl> = json.get("BattleAddMarkTbl").asText().split("\n").map { row -> BattleAddMarkTbl.from(row) }
    val battleAddMarkTblMap: Map<Int,BattleAddMarkTbl> = json.get("BattleAddMarkTbl").asText().split("\n").associate { row -> val t = BattleAddMarkTbl.from(row);Pair(t.id, t) }
    val battleAddStateTblList: List<BattleAddStateTbl> = json.get("BattleAddStateTbl").asText().split("\n").map { row -> BattleAddStateTbl.from(row) }
    val battleAddStateTblMap: Map<Int,BattleAddStateTbl> = json.get("BattleAddStateTbl").asText().split("\n").associate { row -> val t = BattleAddStateTbl.from(row);Pair(t.id, t) }
    val challengeHangupTblList: List<ChallengeHangupTbl> = json.get("ChallengeHangupTbl").asText().split("\n").map { row -> ChallengeHangupTbl.from(row) }
    val challengeHangupTblMap: Map<Int,ChallengeHangupTbl> = json.get("ChallengeHangupTbl").asText().split("\n").associate { row -> val t = ChallengeHangupTbl.from(row);Pair(t.id, t) }
    val chargeTblList: List<ChargeTbl> = json.get("ChargeTbl").asText().split("\n").map { row -> ChargeTbl.from(row) }
    val chargeTblMap: Map<Int,ChargeTbl> = json.get("ChargeTbl").asText().split("\n").associate { row -> val t = ChargeTbl.from(row);Pair(t.id, t) }
    val collectionTblList: List<CollectionTbl> = json.get("CollectionTbl").asText().split("\n").map { row -> CollectionTbl.from(row) }
    val collectionTblMap: Map<Int,CollectionTbl> = json.get("CollectionTbl").asText().split("\n").associate { row -> val t = CollectionTbl.from(row);Pair(t.id, t) }
    val collectionBuffTblList: List<CollectionBuffTbl> = json.get("CollectionBuffTbl").asText().split("\n").map { row -> CollectionBuffTbl.from(row) }
    val collectionBuffTblMap: Map<Int,CollectionBuffTbl> = json.get("CollectionBuffTbl").asText().split("\n").associate { row -> val t = CollectionBuffTbl.from(row);Pair(t.id, t) }
    val collectionExpTblList: List<CollectionExpTbl> = json.get("CollectionExpTbl").asText().split("\n").map { row -> CollectionExpTbl.from(row) }
    val collectionExpTblMap: Map<Int,CollectionExpTbl> = json.get("CollectionExpTbl").asText().split("\n").associate { row -> val t = CollectionExpTbl.from(row);Pair(t.id, t) }
    val gameConfigTblList: List<GameConfigTbl> = json.get("GameConfigTbl").asText().split("\n").map { row -> GameConfigTbl.from(row) }
    val gameConfigTblMap: Map<Int,GameConfigTbl> = json.get("GameConfigTbl").asText().split("\n").associate { row -> val t = GameConfigTbl.from(row);Pair(t.id, t) }
    val buffConfigTblList: List<BuffConfigTbl> = json.get("BuffConfigTbl").asText().split("\n").map { row -> BuffConfigTbl.from(row) }
    val buffConfigTblMap: Map<Int,BuffConfigTbl> = json.get("BuffConfigTbl").asText().split("\n").associate { row -> val t = BuffConfigTbl.from(row);Pair(t.id, t) }
    val cumulativeRechargeTblList: List<CumulativeRechargeTbl> = json.get("CumulativeRechargeTbl").asText().split("\n").map { row -> CumulativeRechargeTbl.from(row) }
    val cumulativeRechargeTblMap: Map<Int,CumulativeRechargeTbl> = json.get("CumulativeRechargeTbl").asText().split("\n").associate { row -> val t = CumulativeRechargeTbl.from(row);Pair(t.id, t) }
    val activityGatherTblList: List<ActivityGatherTbl> = json.get("ActivityGatherTbl").asText().split("\n").map { row -> ActivityGatherTbl.from(row) }
    val activityGatherTblMap: Map<Int,ActivityGatherTbl> = json.get("ActivityGatherTbl").asText().split("\n").associate { row -> val t = ActivityGatherTbl.from(row);Pair(t.id, t) }
    val activityGatherFreeTblList: List<ActivityGatherFreeTbl> = json.get("ActivityGatherFreeTbl").asText().split("\n").map { row -> ActivityGatherFreeTbl.from(row) }
    val activityGatherFreeTblMap: Map<Int,ActivityGatherFreeTbl> = json.get("ActivityGatherFreeTbl").asText().split("\n").associate { row -> val t = ActivityGatherFreeTbl.from(row);Pair(t.id, t) }
    val newActivityTblList: List<NewActivityTbl> = json.get("NewActivityTbl").asText().split("\n").map { row -> NewActivityTbl.from(row) }
    val newActivityTblMap: Map<Int,NewActivityTbl> = json.get("NewActivityTbl").asText().split("\n").associate { row -> val t = NewActivityTbl.from(row);Pair(t.id, t) }
    val employeeTblList: List<EmployeeTbl> = json.get("EmployeeTbl").asText().split("\n").map { row -> EmployeeTbl.from(row) }
    val employeeTblMap: Map<Int,EmployeeTbl> = json.get("EmployeeTbl").asText().split("\n").associate { row -> val t = EmployeeTbl.from(row);Pair(t.id, t) }
    val skillsTblList: List<SkillsTbl> = json.get("SkillsTbl").asText().split("\n").map { row -> SkillsTbl.from(row) }
    val skillsTblMap: Map<Int,SkillsTbl> = json.get("SkillsTbl").asText().split("\n").associate { row -> val t = SkillsTbl.from(row);Pair(t.id, t) }
    val employeeExpTblList: List<EmployeeExpTbl> = json.get("EmployeeExpTbl").asText().split("\n").map { row -> EmployeeExpTbl.from(row) }
    val employeeExpTblMap: Map<Int,EmployeeExpTbl> = json.get("EmployeeExpTbl").asText().split("\n").associate { row -> val t = EmployeeExpTbl.from(row);Pair(t.id, t) }
    val employeePrefixTblList: List<EmployeePrefixTbl> = json.get("EmployeePrefixTbl").asText().split("\n").map { row -> EmployeePrefixTbl.from(row) }
    val employeePrefixTblMap: Map<Int,EmployeePrefixTbl> = json.get("EmployeePrefixTbl").asText().split("\n").associate { row -> val t = EmployeePrefixTbl.from(row);Pair(t.id, t) }
    val employeeFragTblList: List<EmployeeFragTbl> = json.get("EmployeeFragTbl").asText().split("\n").map { row -> EmployeeFragTbl.from(row) }
    val employeeFragTblMap: Map<Int,EmployeeFragTbl> = json.get("EmployeeFragTbl").asText().split("\n").associate { row -> val t = EmployeeFragTbl.from(row);Pair(t.id, t) }
    val upStarTblList: List<UpStarTbl> = json.get("UpStarTbl").asText().split("\n").map { row -> UpStarTbl.from(row) }
    val upStarTblMap: Map<Int,UpStarTbl> = json.get("UpStarTbl").asText().split("\n").associate { row -> val t = UpStarTbl.from(row);Pair(t.id, t) }
    val starBattleTblList: List<StarBattleTbl> = json.get("StarBattleTbl").asText().split("\n").map { row -> StarBattleTbl.from(row) }
    val starBattleTblMap: Map<Int,StarBattleTbl> = json.get("StarBattleTbl").asText().split("\n").associate { row -> val t = StarBattleTbl.from(row);Pair(t.id, t) }
    val enemyBattleTblList: List<EnemyBattleTbl> = json.get("EnemyBattleTbl").asText().split("\n").map { row -> EnemyBattleTbl.from(row) }
    val enemyBattleTblMap: Map<Int,EnemyBattleTbl> = json.get("EnemyBattleTbl").asText().split("\n").associate { row -> val t = EnemyBattleTbl.from(row);Pair(t.id, t) }
    val enemyShopTblList: List<EnemyShopTbl> = json.get("EnemyShopTbl").asText().split("\n").map { row -> EnemyShopTbl.from(row) }
    val enemyShopTblMap: Map<Int,EnemyShopTbl> = json.get("EnemyShopTbl").asText().split("\n").associate { row -> val t = EnemyShopTbl.from(row);Pair(t.id, t) }
    val forceGuideTblList: List<ForceGuideTbl> = json.get("ForceGuideTbl").asText().split("\n").map { row -> ForceGuideTbl.from(row) }
    val forceGuideTblMap: Map<Int,ForceGuideTbl> = json.get("ForceGuideTbl").asText().split("\n").associate { row -> val t = ForceGuideTbl.from(row);Pair(t.id, t) }
    val globalActivityGatherTblList: List<GlobalActivityGatherTbl> = json.get("GlobalActivityGatherTbl").asText().split("\n").map { row -> GlobalActivityGatherTbl.from(row) }
    val globalActivityGatherTblMap: Map<Int,GlobalActivityGatherTbl> = json.get("GlobalActivityGatherTbl").asText().split("\n").associate { row -> val t = GlobalActivityGatherTbl.from(row);Pair(t.id, t) }
    val integralRewardTblList: List<IntegralRewardTbl> = json.get("IntegralRewardTbl").asText().split("\n").map { row -> IntegralRewardTbl.from(row) }
    val integralRewardTblMap: Map<Int,IntegralRewardTbl> = json.get("IntegralRewardTbl").asText().split("\n").associate { row -> val t = IntegralRewardTbl.from(row);Pair(t.id, t) }
    val integralTaskTblList: List<IntegralTaskTbl> = json.get("IntegralTaskTbl").asText().split("\n").map { row -> IntegralTaskTbl.from(row) }
    val integralTaskTblMap: Map<Int,IntegralTaskTbl> = json.get("IntegralTaskTbl").asText().split("\n").associate { row -> val t = IntegralTaskTbl.from(row);Pair(t.id, t) }
    val integralChestTblList: List<IntegralChestTbl> = json.get("IntegralChestTbl").asText().split("\n").map { row -> IntegralChestTbl.from(row) }
    val integralChestTblMap: Map<Int,IntegralChestTbl> = json.get("IntegralChestTbl").asText().split("\n").associate { row -> val t = IntegralChestTbl.from(row);Pair(t.id, t) }
    val materialShopTblList: List<MaterialShopTbl> = json.get("MaterialShopTbl").asText().split("\n").map { row -> MaterialShopTbl.from(row) }
    val materialShopTblMap: Map<Int,MaterialShopTbl> = json.get("MaterialShopTbl").asText().split("\n").associate { row -> val t = MaterialShopTbl.from(row);Pair(t.id, t) }
    val mineRewardTblList: List<MineRewardTbl> = json.get("MineRewardTbl").asText().split("\n").map { row -> MineRewardTbl.from(row) }
    val mineRewardTblMap: Map<Int,MineRewardTbl> = json.get("MineRewardTbl").asText().split("\n").associate { row -> val t = MineRewardTbl.from(row);Pair(t.id, t) }
    val mineMapAreaTblList: List<MineMapAreaTbl> = json.get("MineMapAreaTbl").asText().split("\n").map { row -> MineMapAreaTbl.from(row) }
    val mineMapAreaTblMap: Map<Int,MineMapAreaTbl> = json.get("MineMapAreaTbl").asText().split("\n").associate { row -> val t = MineMapAreaTbl.from(row);Pair(t.id, t) }
    val mineBattleMapTblList: List<MineBattleMapTbl> = json.get("MineBattleMapTbl").asText().split("\n").map { row -> MineBattleMapTbl.from(row) }
    val mineBattleMapTblMap: Map<Int,MineBattleMapTbl> = json.get("MineBattleMapTbl").asText().split("\n").associate { row -> val t = MineBattleMapTbl.from(row);Pair(t.id, t) }
    val mineMonsterTblList: List<MineMonsterTbl> = json.get("MineMonsterTbl").asText().split("\n").map { row -> MineMonsterTbl.from(row) }
    val mineMonsterTblMap: Map<Int,MineMonsterTbl> = json.get("MineMonsterTbl").asText().split("\n").associate { row -> val t = MineMonsterTbl.from(row);Pair(t.id, t) }
    val mineShopTblList: List<MineShopTbl> = json.get("MineShopTbl").asText().split("\n").map { row -> MineShopTbl.from(row) }
    val mineShopTblMap: Map<Int,MineShopTbl> = json.get("MineShopTbl").asText().split("\n").associate { row -> val t = MineShopTbl.from(row);Pair(t.id, t) }
    val achievementMissionTblList: List<AchievementMissionTbl> = json.get("AchievementMissionTbl").asText().split("\n").map { row -> AchievementMissionTbl.from(row) }
    val achievementMissionTblMap: Map<Int,AchievementMissionTbl> = json.get("AchievementMissionTbl").asText().split("\n").associate { row -> val t = AchievementMissionTbl.from(row);Pair(t.id, t) }
    val subAchievementMissionTblList: List<SubAchievementMissionTbl> = json.get("SubAchievementMissionTbl").asText().split("\n").map { row -> SubAchievementMissionTbl.from(row) }
    val subAchievementMissionTblMap: Map<Int,SubAchievementMissionTbl> = json.get("SubAchievementMissionTbl").asText().split("\n").associate { row -> val t = SubAchievementMissionTbl.from(row);Pair(t.id, t) }
    val missionTblList: List<MissionTbl> = json.get("MissionTbl").asText().split("\n").map { row -> MissionTbl.from(row) }
    val missionTblMap: Map<Int,MissionTbl> = json.get("MissionTbl").asText().split("\n").associate { row -> val t = MissionTbl.from(row);Pair(t.id, t) }
    val missionLvTblList: List<MissionLvTbl> = json.get("MissionLvTbl").asText().split("\n").map { row -> MissionLvTbl.from(row) }
    val missionLvTblMap: Map<Int,MissionLvTbl> = json.get("MissionLvTbl").asText().split("\n").associate { row -> val t = MissionLvTbl.from(row);Pair(t.id, t) }
    val dailyMissionTblList: List<DailyMissionTbl> = json.get("DailyMissionTbl").asText().split("\n").map { row -> DailyMissionTbl.from(row) }
    val dailyMissionTblMap: Map<Int,DailyMissionTbl> = json.get("DailyMissionTbl").asText().split("\n").associate { row -> val t = DailyMissionTbl.from(row);Pair(t.id, t) }
    val newbieTaskTblList: List<NewbieTaskTbl> = json.get("NewbieTaskTbl").asText().split("\n").map { row -> NewbieTaskTbl.from(row) }
    val newbieTaskTblMap: Map<Int,NewbieTaskTbl> = json.get("NewbieTaskTbl").asText().split("\n").associate { row -> val t = NewbieTaskTbl.from(row);Pair(t.id, t) }
    val newbieTaskAwardTblList: List<NewbieTaskAwardTbl> = json.get("NewbieTaskAwardTbl").asText().split("\n").map { row -> NewbieTaskAwardTbl.from(row) }
    val newbieTaskAwardTblMap: Map<Int,NewbieTaskAwardTbl> = json.get("NewbieTaskAwardTbl").asText().split("\n").associate { row -> val t = NewbieTaskAwardTbl.from(row);Pair(t.id, t) }
    val bossOrderRewardTblList: List<BossOrderRewardTbl> = json.get("BossOrderRewardTbl").asText().split("\n").map { row -> BossOrderRewardTbl.from(row) }
    val bossOrderRewardTblMap: Map<Int,BossOrderRewardTbl> = json.get("BossOrderRewardTbl").asText().split("\n").associate { row -> val t = BossOrderRewardTbl.from(row);Pair(t.id, t) }
    val newYearMissionTblList: List<NewYearMissionTbl> = json.get("NewYearMissionTbl").asText().split("\n").map { row -> NewYearMissionTbl.from(row) }
    val newYearMissionTblMap: Map<Int,NewYearMissionTbl> = json.get("NewYearMissionTbl").asText().split("\n").associate { row -> val t = NewYearMissionTbl.from(row);Pair(t.id, t) }
    val newYearjigsawTblList: List<NewYearjigsawTbl> = json.get("NewYearjigsawTbl").asText().split("\n").map { row -> NewYearjigsawTbl.from(row) }
    val newYearjigsawTblMap: Map<Int,NewYearjigsawTbl> = json.get("NewYearjigsawTbl").asText().split("\n").associate { row -> val t = NewYearjigsawTbl.from(row);Pair(t.id, t) }
    val jigsawPngTblList: List<JigsawPngTbl> = json.get("JigsawPngTbl").asText().split("\n").map { row -> JigsawPngTbl.from(row) }
    val jigsawPngTblMap: Map<Int,JigsawPngTbl> = json.get("JigsawPngTbl").asText().split("\n").associate { row -> val t = JigsawPngTbl.from(row);Pair(t.id, t) }
    val raceMissionTblList: List<RaceMissionTbl> = json.get("RaceMissionTbl").asText().split("\n").map { row -> RaceMissionTbl.from(row) }
    val raceMissionTblMap: Map<Int,RaceMissionTbl> = json.get("RaceMissionTbl").asText().split("\n").associate { row -> val t = RaceMissionTbl.from(row);Pair(t.id, t) }
    val raceRankRewardTblList: List<RaceRankRewardTbl> = json.get("RaceRankRewardTbl").asText().split("\n").map { row -> RaceRankRewardTbl.from(row) }
    val raceRankRewardTblMap: Map<Int,RaceRankRewardTbl> = json.get("RaceRankRewardTbl").asText().split("\n").associate { row -> val t = RaceRankRewardTbl.from(row);Pair(t.id, t) }
    val raceShopTblList: List<RaceShopTbl> = json.get("RaceShopTbl").asText().split("\n").map { row -> RaceShopTbl.from(row) }
    val raceShopTblMap: Map<Int,RaceShopTbl> = json.get("RaceShopTbl").asText().split("\n").associate { row -> val t = RaceShopTbl.from(row);Pair(t.id, t) }
    val raceCaveTblList: List<RaceCaveTbl> = json.get("RaceCaveTbl").asText().split("\n").map { row -> RaceCaveTbl.from(row) }
    val raceCaveTblMap: Map<Int,RaceCaveTbl> = json.get("RaceCaveTbl").asText().split("\n").associate { row -> val t = RaceCaveTbl.from(row);Pair(t.id, t) }
    val raceMonsterTblList: List<RaceMonsterTbl> = json.get("RaceMonsterTbl").asText().split("\n").map { row -> RaceMonsterTbl.from(row) }
    val raceMonsterTblMap: Map<Int,RaceMonsterTbl> = json.get("RaceMonsterTbl").asText().split("\n").associate { row -> val t = RaceMonsterTbl.from(row);Pair(t.id, t) }
    val raceFacilityAttrTblList: List<RaceFacilityAttrTbl> = json.get("RaceFacilityAttrTbl").asText().split("\n").map { row -> RaceFacilityAttrTbl.from(row) }
    val raceFacilityAttrTblMap: Map<Int,RaceFacilityAttrTbl> = json.get("RaceFacilityAttrTbl").asText().split("\n").associate { row -> val t = RaceFacilityAttrTbl.from(row);Pair(t.id, t) }
    val raceFormulaAttrTblList: List<RaceFormulaAttrTbl> = json.get("RaceFormulaAttrTbl").asText().split("\n").map { row -> RaceFormulaAttrTbl.from(row) }
    val raceFormulaAttrTblMap: Map<Int,RaceFormulaAttrTbl> = json.get("RaceFormulaAttrTbl").asText().split("\n").associate { row -> val t = RaceFormulaAttrTbl.from(row);Pair(t.id, t) }
    val raceChallengeRankingTblList: List<RaceChallengeRankingTbl> = json.get("RaceChallengeRankingTbl").asText().split("\n").map { row -> RaceChallengeRankingTbl.from(row) }
    val raceChallengeRankingTblMap: Map<Int,RaceChallengeRankingTbl> = json.get("RaceChallengeRankingTbl").asText().split("\n").associate { row -> val t = RaceChallengeRankingTbl.from(row);Pair(t.id, t) }
    val raceTeamRewardTblList: List<RaceTeamRewardTbl> = json.get("RaceTeamRewardTbl").asText().split("\n").map { row -> RaceTeamRewardTbl.from(row) }
    val raceTeamRewardTblMap: Map<Int,RaceTeamRewardTbl> = json.get("RaceTeamRewardTbl").asText().split("\n").associate { row -> val t = RaceTeamRewardTbl.from(row);Pair(t.id, t) }
    val radarConfigTblList: List<RadarConfigTbl> = json.get("RadarConfigTbl").asText().split("\n").map { row -> RadarConfigTbl.from(row) }
    val radarConfigTblMap: Map<Int,RadarConfigTbl> = json.get("RadarConfigTbl").asText().split("\n").associate { row -> val t = RadarConfigTbl.from(row);Pair(t.id, t) }
    val radarBattleTblList: List<RadarBattleTbl> = json.get("RadarBattleTbl").asText().split("\n").map { row -> RadarBattleTbl.from(row) }
    val radarBattleTblMap: Map<Int,RadarBattleTbl> = json.get("RadarBattleTbl").asText().split("\n").associate { row -> val t = RadarBattleTbl.from(row);Pair(t.id, t) }
    val radarDialogueTblList: List<RadarDialogueTbl> = json.get("RadarDialogueTbl").asText().split("\n").map { row -> RadarDialogueTbl.from(row) }
    val radarDialogueTblMap: Map<Int,RadarDialogueTbl> = json.get("RadarDialogueTbl").asText().split("\n").associate { row -> val t = RadarDialogueTbl.from(row);Pair(t.id, t) }
    val radarDialogueRequireTblList: List<RadarDialogueRequireTbl> = json.get("RadarDialogueRequireTbl").asText().split("\n").map { row -> RadarDialogueRequireTbl.from(row) }
    val radarDialogueRequireTblMap: Map<Int,RadarDialogueRequireTbl> = json.get("RadarDialogueRequireTbl").asText().split("\n").associate { row -> val t = RadarDialogueRequireTbl.from(row);Pair(t.id, t) }
    val radarOrderTblList: List<RadarOrderTbl> = json.get("RadarOrderTbl").asText().split("\n").map { row -> RadarOrderTbl.from(row) }
    val radarOrderTblMap: Map<Int,RadarOrderTbl> = json.get("RadarOrderTbl").asText().split("\n").associate { row -> val t = RadarOrderTbl.from(row);Pair(t.id, t) }
    val radarOrderTextTblList: List<RadarOrderTextTbl> = json.get("RadarOrderTextTbl").asText().split("\n").map { row -> RadarOrderTextTbl.from(row) }
    val radarOrderTextTblMap: Map<Int,RadarOrderTextTbl> = json.get("RadarOrderTextTbl").asText().split("\n").associate { row -> val t = RadarOrderTextTbl.from(row);Pair(t.id, t) }
    val recruitMissionTblList: List<RecruitMissionTbl> = json.get("RecruitMissionTbl").asText().split("\n").map { row -> RecruitMissionTbl.from(row) }
    val recruitMissionTblMap: Map<Int,RecruitMissionTbl> = json.get("RecruitMissionTbl").asText().split("\n").associate { row -> val t = RecruitMissionTbl.from(row);Pair(t.id, t) }
    val reShopTblList: List<ReShopTbl> = json.get("ReShopTbl").asText().split("\n").map { row -> ReShopTbl.from(row) }
    val reShopTblMap: Map<Int,ReShopTbl> = json.get("ReShopTbl").asText().split("\n").associate { row -> val t = ReShopTbl.from(row);Pair(t.id, t) }
    val rubbishRewardTblList: List<RubbishRewardTbl> = json.get("RubbishRewardTbl").asText().split("\n").map { row -> RubbishRewardTbl.from(row) }
    val rubbishRewardTblMap: Map<Int,RubbishRewardTbl> = json.get("RubbishRewardTbl").asText().split("\n").associate { row -> val t = RubbishRewardTbl.from(row);Pair(t.id, t) }
    val saleStationConfigTblList: List<SaleStationConfigTbl> = json.get("SaleStationConfigTbl").asText().split("\n").map { row -> SaleStationConfigTbl.from(row) }
    val saleStationConfigTblMap: Map<Int,SaleStationConfigTbl> = json.get("SaleStationConfigTbl").asText().split("\n").associate { row -> val t = SaleStationConfigTbl.from(row);Pair(t.id, t) }
    val saleStationBuffTblList: List<SaleStationBuffTbl> = json.get("SaleStationBuffTbl").asText().split("\n").map { row -> SaleStationBuffTbl.from(row) }
    val saleStationBuffTblMap: Map<Int,SaleStationBuffTbl> = json.get("SaleStationBuffTbl").asText().split("\n").associate { row -> val t = SaleStationBuffTbl.from(row);Pair(t.id, t) }
    val saleStationJobTblList: List<SaleStationJobTbl> = json.get("SaleStationJobTbl").asText().split("\n").map { row -> SaleStationJobTbl.from(row) }
    val saleStationJobTblMap: Map<Int,SaleStationJobTbl> = json.get("SaleStationJobTbl").asText().split("\n").associate { row -> val t = SaleStationJobTbl.from(row);Pair(t.id, t) }
    val saleStationTechTblList: List<SaleStationTechTbl> = json.get("SaleStationTechTbl").asText().split("\n").map { row -> SaleStationTechTbl.from(row) }
    val saleStationTechTblMap: Map<Int,SaleStationTechTbl> = json.get("SaleStationTechTbl").asText().split("\n").associate { row -> val t = SaleStationTechTbl.from(row);Pair(t.id, t) }
    val saleStationTechBuffTblList: List<SaleStationTechBuffTbl> = json.get("SaleStationTechBuffTbl").asText().split("\n").map { row -> SaleStationTechBuffTbl.from(row) }
    val saleStationTechBuffTblMap: Map<Int,SaleStationTechBuffTbl> = json.get("SaleStationTechBuffTbl").asText().split("\n").associate { row -> val t = SaleStationTechBuffTbl.from(row);Pair(t.id, t) }
    val saleStationComboTblList: List<SaleStationComboTbl> = json.get("SaleStationComboTbl").asText().split("\n").map { row -> SaleStationComboTbl.from(row) }
    val saleStationComboTblMap: Map<Int,SaleStationComboTbl> = json.get("SaleStationComboTbl").asText().split("\n").associate { row -> val t = SaleStationComboTbl.from(row);Pair(t.id, t) }
    val facilityTblList: List<FacilityTbl> = json.get("FacilityTbl").asText().split("\n").map { row -> FacilityTbl.from(row) }
    val facilityTblMap: Map<Int,FacilityTbl> = json.get("FacilityTbl").asText().split("\n").associate { row -> val t = FacilityTbl.from(row);Pair(t.id, t) }
    val facilityAttrTblList: List<FacilityAttrTbl> = json.get("FacilityAttrTbl").asText().split("\n").map { row -> FacilityAttrTbl.from(row) }
    val facilityAttrTblMap: Map<Int,FacilityAttrTbl> = json.get("FacilityAttrTbl").asText().split("\n").associate { row -> val t = FacilityAttrTbl.from(row);Pair(t.id, t) }
    val formulaAttrTblList: List<FormulaAttrTbl> = json.get("FormulaAttrTbl").asText().split("\n").map { row -> FormulaAttrTbl.from(row) }
    val formulaAttrTblMap: Map<Int,FormulaAttrTbl> = json.get("FormulaAttrTbl").asText().split("\n").associate { row -> val t = FormulaAttrTbl.from(row);Pair(t.id, t) }
    val eventMapTblList: List<EventMapTbl> = json.get("EventMapTbl").asText().split("\n").map { row -> EventMapTbl.from(row) }
    val eventMapTblMap: Map<Int,EventMapTbl> = json.get("EventMapTbl").asText().split("\n").associate { row -> val t = EventMapTbl.from(row);Pair(t.id, t) }
    val eventTblList: List<EventTbl> = json.get("EventTbl").asText().split("\n").map { row -> EventTbl.from(row) }
    val eventTblMap: Map<Int,EventTbl> = json.get("EventTbl").asText().split("\n").associate { row -> val t = EventTbl.from(row);Pair(t.id, t) }
    val signInTblList: List<SignInTbl> = json.get("SignInTbl").asText().split("\n").map { row -> SignInTbl.from(row) }
    val signInTblMap: Map<Int,SignInTbl> = json.get("SignInTbl").asText().split("\n").associate { row -> val t = SignInTbl.from(row);Pair(t.id, t) }
    val statueTblList: List<StatueTbl> = json.get("StatueTbl").asText().split("\n").map { row -> StatueTbl.from(row) }
    val statueTblMap: Map<Int,StatueTbl> = json.get("StatueTbl").asText().split("\n").associate { row -> val t = StatueTbl.from(row);Pair(t.id, t) }
    val statueItemTblList: List<StatueItemTbl> = json.get("StatueItemTbl").asText().split("\n").map { row -> StatueItemTbl.from(row) }
    val statueItemTblMap: Map<Int,StatueItemTbl> = json.get("StatueItemTbl").asText().split("\n").associate { row -> val t = StatueItemTbl.from(row);Pair(t.id, t) }
    val statueUpLevelTblList: List<StatueUpLevelTbl> = json.get("StatueUpLevelTbl").asText().split("\n").map { row -> StatueUpLevelTbl.from(row) }
    val statueUpLevelTblMap: Map<Int,StatueUpLevelTbl> = json.get("StatueUpLevelTbl").asText().split("\n").associate { row -> val t = StatueUpLevelTbl.from(row);Pair(t.id, t) }
    val statueQualityTblList: List<StatueQualityTbl> = json.get("StatueQualityTbl").asText().split("\n").map { row -> StatueQualityTbl.from(row) }
    val statueQualityTblMap: Map<Int,StatueQualityTbl> = json.get("StatueQualityTbl").asText().split("\n").associate { row -> val t = StatueQualityTbl.from(row);Pair(t.id, t) }
    val employeeStatueSlotTblList: List<EmployeeStatueSlotTbl> = json.get("EmployeeStatueSlotTbl").asText().split("\n").map { row -> EmployeeStatueSlotTbl.from(row) }
    val employeeStatueSlotTblMap: Map<Int,EmployeeStatueSlotTbl> = json.get("EmployeeStatueSlotTbl").asText().split("\n").associate { row -> val t = EmployeeStatueSlotTbl.from(row);Pair(t.id, t) }
    val surmountTblList: List<SurmountTbl> = json.get("SurmountTbl").asText().split("\n").map { row -> SurmountTbl.from(row) }
    val surmountTblMap: Map<Int,SurmountTbl> = json.get("SurmountTbl").asText().split("\n").associate { row -> val t = SurmountTbl.from(row);Pair(t.id, t) }
    val surmountConsumeTblList: List<SurmountConsumeTbl> = json.get("SurmountConsumeTbl").asText().split("\n").map { row -> SurmountConsumeTbl.from(row) }
    val surmountConsumeTblMap: Map<Int,SurmountConsumeTbl> = json.get("SurmountConsumeTbl").asText().split("\n").associate { row -> val t = SurmountConsumeTbl.from(row);Pair(t.id, t) }
    val systemUnlockTblList: List<SystemUnlockTbl> = json.get("SystemUnlockTbl").asText().split("\n").map { row -> SystemUnlockTbl.from(row) }
    val systemUnlockTblMap: Map<Int,SystemUnlockTbl> = json.get("SystemUnlockTbl").asText().split("\n").associate { row -> val t = SystemUnlockTbl.from(row);Pair(t.id, t) }
    val talentEffectTblList: List<TalentEffectTbl> = json.get("TalentEffectTbl").asText().split("\n").map { row -> TalentEffectTbl.from(row) }
    val talentEffectTblMap: Map<Int,TalentEffectTbl> = json.get("TalentEffectTbl").asText().split("\n").associate { row -> val t = TalentEffectTbl.from(row);Pair(t.id, t) }
    val thiefRewardTblList: List<ThiefRewardTbl> = json.get("ThiefRewardTbl").asText().split("\n").map { row -> ThiefRewardTbl.from(row) }
    val thiefRewardTblMap: Map<Int,ThiefRewardTbl> = json.get("ThiefRewardTbl").asText().split("\n").associate { row -> val t = ThiefRewardTbl.from(row);Pair(t.id, t) }
    val towerChallengeTblList: List<TowerChallengeTbl> = json.get("TowerChallengeTbl").asText().split("\n").map { row -> TowerChallengeTbl.from(row) }
    val towerChallengeTblMap: Map<Int,TowerChallengeTbl> = json.get("TowerChallengeTbl").asText().split("\n").associate { row -> val t = TowerChallengeTbl.from(row);Pair(t.id, t) }
    val towerMonsterTblList: List<TowerMonsterTbl> = json.get("TowerMonsterTbl").asText().split("\n").map { row -> TowerMonsterTbl.from(row) }
    val towerMonsterTblMap: Map<Int,TowerMonsterTbl> = json.get("TowerMonsterTbl").asText().split("\n").associate { row -> val t = TowerMonsterTbl.from(row);Pair(t.id, t) }
    val treasureChestTblList: List<TreasureChestTbl> = json.get("TreasureChestTbl").asText().split("\n").map { row -> TreasureChestTbl.from(row) }
    val treasureChestTblMap: Map<Int,TreasureChestTbl> = json.get("TreasureChestTbl").asText().split("\n").associate { row -> val t = TreasureChestTbl.from(row);Pair(t.id, t) }
    val treasureChestPointTblList: List<TreasureChestPointTbl> = json.get("TreasureChestPointTbl").asText().split("\n").map { row -> TreasureChestPointTbl.from(row) }
    val treasureChestPointTblMap: Map<Int,TreasureChestPointTbl> = json.get("TreasureChestPointTbl").asText().split("\n").associate { row -> val t = TreasureChestPointTbl.from(row);Pair(t.id, t) }
    val videoRewardTblList: List<VideoRewardTbl> = json.get("VideoRewardTbl").asText().split("\n").map { row -> VideoRewardTbl.from(row) }
    val videoRewardTblMap: Map<Int,VideoRewardTbl> = json.get("VideoRewardTbl").asText().split("\n").associate { row -> val t = VideoRewardTbl.from(row);Pair(t.id, t) }
    val warOrderTblList: List<WarOrderTbl> = json.get("WarOrderTbl").asText().split("\n").map { row -> WarOrderTbl.from(row) }
    val warOrderTblMap: Map<Int,WarOrderTbl> = json.get("WarOrderTbl").asText().split("\n").associate { row -> val t = WarOrderTbl.from(row);Pair(t.id, t) }
    val warOrderConfigTblList: List<WarOrderConfigTbl> = json.get("WarOrderConfigTbl").asText().split("\n").map { row -> WarOrderConfigTbl.from(row) }
    val warOrderConfigTblMap: Map<Int,WarOrderConfigTbl> = json.get("WarOrderConfigTbl").asText().split("\n").associate { row -> val t = WarOrderConfigTbl.from(row);Pair(t.id, t) }
    val yearBeastTblList: List<YearBeastTbl> = json.get("YearBeastTbl").asText().split("\n").map { row -> YearBeastTbl.from(row) }
    val yearBeastTblMap: Map<Int,YearBeastTbl> = json.get("YearBeastTbl").asText().split("\n").associate { row -> val t = YearBeastTbl.from(row);Pair(t.id, t) }
    val yearMonsterTblList: List<YearMonsterTbl> = json.get("YearMonsterTbl").asText().split("\n").map { row -> YearMonsterTbl.from(row) }
    val yearMonsterTblMap: Map<Int,YearMonsterTbl> = json.get("YearMonsterTbl").asText().split("\n").associate { row -> val t = YearMonsterTbl.from(row);Pair(t.id, t) }
    val peakArenaShopTblList: List<PeakArenaShopTbl> = json.get("PeakArenaShopTbl").asText().split("\n").map { row -> PeakArenaShopTbl.from(row) }
    val peakArenaShopTblMap: Map<Int,PeakArenaShopTbl> = json.get("PeakArenaShopTbl").asText().split("\n").associate { row -> val t = PeakArenaShopTbl.from(row);Pair(t.id, t) }
    val exchangeTaskTblList: List<ExchangeTaskTbl> = json.get("ExchangeTaskTbl").asText().split("\n").map { row -> ExchangeTaskTbl.from(row) }
    val exchangeTaskTblMap: Map<Int,ExchangeTaskTbl> = json.get("ExchangeTaskTbl").asText().split("\n").associate { row -> val t = ExchangeTaskTbl.from(row);Pair(t.id, t) }
    val exchangeShopTblList: List<ExchangeShopTbl> = json.get("ExchangeShopTbl").asText().split("\n").map { row -> ExchangeShopTbl.from(row) }
    val exchangeShopTblMap: Map<Int,ExchangeShopTbl> = json.get("ExchangeShopTbl").asText().split("\n").associate { row -> val t = ExchangeShopTbl.from(row);Pair(t.id, t) }
    val battleMapTblList: List<BattleMapTbl> = json.get("BattleMapTbl").asText().split("\n").map { row -> BattleMapTbl.from(row) }
    val battleMapTblMap: Map<Int,BattleMapTbl> = json.get("BattleMapTbl").asText().split("\n").associate { row -> val t = BattleMapTbl.from(row);Pair(t.id, t) }
    val monsterTblList: List<MonsterTbl> = json.get("MonsterTbl").asText().split("\n").map { row -> MonsterTbl.from(row) }
    val monsterTblMap: Map<Int,MonsterTbl> = json.get("MonsterTbl").asText().split("\n").associate { row -> val t = MonsterTbl.from(row);Pair(t.id, t) }
    val challengePassMapTblList: List<ChallengePassMapTbl> = json.get("ChallengePassMapTbl").asText().split("\n").map { row -> ChallengePassMapTbl.from(row) }
    val challengePassMapTblMap: Map<Int,ChallengePassMapTbl> = json.get("ChallengePassMapTbl").asText().split("\n").associate { row -> val t = ChallengePassMapTbl.from(row);Pair(t.id, t) }
    val challengePassInfoTblList: List<ChallengePassInfoTbl> = json.get("ChallengePassInfoTbl").asText().split("\n").map { row -> ChallengePassInfoTbl.from(row) }
    val challengePassInfoTblMap: Map<Int,ChallengePassInfoTbl> = json.get("ChallengePassInfoTbl").asText().split("\n").associate { row -> val t = ChallengePassInfoTbl.from(row);Pair(t.id, t) }
    val challengePassMonsterTblList: List<ChallengePassMonsterTbl> = json.get("ChallengePassMonsterTbl").asText().split("\n").map { row -> ChallengePassMonsterTbl.from(row) }
    val challengePassMonsterTblMap: Map<Int,ChallengePassMonsterTbl> = json.get("ChallengePassMonsterTbl").asText().split("\n").associate { row -> val t = ChallengePassMonsterTbl.from(row);Pair(t.id, t) }
    val newsTblList: List<NewsTbl> = json.get("NewsTbl").asText().split("\n").map { row -> NewsTbl.from(row) }
    val newsTblMap: Map<Int,NewsTbl> = json.get("NewsTbl").asText().split("\n").associate { row -> val t = NewsTbl.from(row);Pair(t.id, t) }
    val dialogueTblList: List<DialogueTbl> = json.get("DialogueTbl").asText().split("\n").map { row -> DialogueTbl.from(row) }
    val dialogueTblMap: Map<Int,DialogueTbl> = json.get("DialogueTbl").asText().split("\n").associate { row -> val t = DialogueTbl.from(row);Pair(t.id, t) }
    val miniGameAwardTblList: List<MiniGameAwardTbl> = json.get("MiniGameAwardTbl").asText().split("\n").map { row -> MiniGameAwardTbl.from(row) }
    val miniGameAwardTblMap: Map<Int,MiniGameAwardTbl> = json.get("MiniGameAwardTbl").asText().split("\n").associate { row -> val t = MiniGameAwardTbl.from(row);Pair(t.id, t) }
    val employeePropertyEffectTblList: List<EmployeePropertyEffectTbl> = json.get("EmployeePropertyEffectTbl").asText().split("\n").map { row -> EmployeePropertyEffectTbl.from(row) }
    val employeePropertyEffectTblMap: Map<Int,EmployeePropertyEffectTbl> = json.get("EmployeePropertyEffectTbl").asText().split("\n").associate { row -> val t = EmployeePropertyEffectTbl.from(row);Pair(t.id, t) }
    val luckySpinTblList: List<LuckySpinTbl> = json.get("LuckySpinTbl").asText().split("\n").map { row -> LuckySpinTbl.from(row) }
    val luckySpinTblMap: Map<Int,LuckySpinTbl> = json.get("LuckySpinTbl").asText().split("\n").associate { row -> val t = LuckySpinTbl.from(row);Pair(t.id, t) }
    val luckySpinshopTblList: List<LuckySpinshopTbl> = json.get("LuckySpinshopTbl").asText().split("\n").map { row -> LuckySpinshopTbl.from(row) }
    val luckySpinshopTblMap: Map<Int,LuckySpinshopTbl> = json.get("LuckySpinshopTbl").asText().split("\n").associate { row -> val t = LuckySpinshopTbl.from(row);Pair(t.id, t) }
    val recruitActivityRewardTblList: List<RecruitActivityRewardTbl> = json.get("RecruitActivityRewardTbl").asText().split("\n").map { row -> RecruitActivityRewardTbl.from(row) }
    val recruitActivityRewardTblMap: Map<Int,RecruitActivityRewardTbl> = json.get("RecruitActivityRewardTbl").asText().split("\n").associate { row -> val t = RecruitActivityRewardTbl.from(row);Pair(t.id, t) }
    val recruitActivityConfigTblList: List<RecruitActivityConfigTbl> = json.get("RecruitActivityConfigTbl").asText().split("\n").map { row -> RecruitActivityConfigTbl.from(row) }
    val recruitActivityConfigTblMap: Map<Int,RecruitActivityConfigTbl> = json.get("RecruitActivityConfigTbl").asText().split("\n").associate { row -> val t = RecruitActivityConfigTbl.from(row);Pair(t.id, t) }
    val newPlayerSevenDayMissionTblList: List<NewPlayerSevenDayMissionTbl> = json.get("NewPlayerSevenDayMissionTbl").asText().split("\n").map { row -> NewPlayerSevenDayMissionTbl.from(row) }
    val newPlayerSevenDayMissionTblMap: Map<Int,NewPlayerSevenDayMissionTbl> = json.get("NewPlayerSevenDayMissionTbl").asText().split("\n").associate { row -> val t = NewPlayerSevenDayMissionTbl.from(row);Pair(t.id, t) }
    val newPlayerSevenDayRewardTblList: List<NewPlayerSevenDayRewardTbl> = json.get("NewPlayerSevenDayRewardTbl").asText().split("\n").map { row -> NewPlayerSevenDayRewardTbl.from(row) }
    val newPlayerSevenDayRewardTblMap: Map<Int,NewPlayerSevenDayRewardTbl> = json.get("NewPlayerSevenDayRewardTbl").asText().split("\n").associate { row -> val t = NewPlayerSevenDayRewardTbl.from(row);Pair(t.id, t) }
    val newPlayerSevenDayConfigTblList: List<NewPlayerSevenDayConfigTbl> = json.get("NewPlayerSevenDayConfigTbl").asText().split("\n").map { row -> NewPlayerSevenDayConfigTbl.from(row) }
    val newPlayerSevenDayConfigTblMap: Map<Int,NewPlayerSevenDayConfigTbl> = json.get("NewPlayerSevenDayConfigTbl").asText().split("\n").associate { row -> val t = NewPlayerSevenDayConfigTbl.from(row);Pair(t.id, t) }
    val newPlayerRisePackageTblList: List<NewPlayerRisePackageTbl> = json.get("NewPlayerRisePackageTbl").asText().split("\n").map { row -> NewPlayerRisePackageTbl.from(row) }
    val newPlayerRisePackageTblMap: Map<Int,NewPlayerRisePackageTbl> = json.get("NewPlayerRisePackageTbl").asText().split("\n").associate { row -> val t = NewPlayerRisePackageTbl.from(row);Pair(t.id, t) }
    val firstpackageTblList: List<FirstpackageTbl> = json.get("FirstpackageTbl").asText().split("\n").map { row -> FirstpackageTbl.from(row) }
    val firstpackageTblMap: Map<Int,FirstpackageTbl> = json.get("FirstpackageTbl").asText().split("\n").associate { row -> val t = FirstpackageTbl.from(row);Pair(t.id, t) }
    val raceEnemyTblList: List<RaceEnemyTbl> = json.get("RaceEnemyTbl").asText().split("\n").map { row -> RaceEnemyTbl.from(row) }
    val raceEnemyTblMap: Map<Int,RaceEnemyTbl> = json.get("RaceEnemyTbl").asText().split("\n").associate { row -> val t = RaceEnemyTbl.from(row);Pair(t.id, t) }
    val seedTblList: List<SeedTbl> = json.get("SeedTbl").asText().split("\n").map { row -> SeedTbl.from(row) }
    val seedTblMap: Map<Int,SeedTbl> = json.get("SeedTbl").asText().split("\n").associate { row -> val t = SeedTbl.from(row);Pair(t.id, t) }
    val plantSeedlingTblList: List<PlantSeedlingTbl> = json.get("PlantSeedlingTbl").asText().split("\n").map { row -> PlantSeedlingTbl.from(row) }
    val plantSeedlingTblMap: Map<Int,PlantSeedlingTbl> = json.get("PlantSeedlingTbl").asText().split("\n").associate { row -> val t = PlantSeedlingTbl.from(row);Pair(t.id, t) }
    val flowerTblList: List<FlowerTbl> = json.get("FlowerTbl").asText().split("\n").map { row -> FlowerTbl.from(row) }
    val flowerTblMap: Map<Int,FlowerTbl> = json.get("FlowerTbl").asText().split("\n").associate { row -> val t = FlowerTbl.from(row);Pair(t.id, t) }
    val petEggsTblList: List<PetEggsTbl> = json.get("PetEggsTbl").asText().split("\n").map { row -> PetEggsTbl.from(row) }
    val petEggsTblMap: Map<Int,PetEggsTbl> = json.get("PetEggsTbl").asText().split("\n").associate { row -> val t = PetEggsTbl.from(row);Pair(t.id, t) }
    val petSeedlingTblList: List<PetSeedlingTbl> = json.get("PetSeedlingTbl").asText().split("\n").map { row -> PetSeedlingTbl.from(row) }
    val petSeedlingTblMap: Map<Int,PetSeedlingTbl> = json.get("PetSeedlingTbl").asText().split("\n").associate { row -> val t = PetSeedlingTbl.from(row);Pair(t.id, t) }
    val petTblList: List<PetTbl> = json.get("PetTbl").asText().split("\n").map { row -> PetTbl.from(row) }
    val petTblMap: Map<Int,PetTbl> = json.get("PetTbl").asText().split("\n").associate { row -> val t = PetTbl.from(row);Pair(t.id, t) }
    val plantUnlockTblList: List<PlantUnlockTbl> = json.get("PlantUnlockTbl").asText().split("\n").map { row -> PlantUnlockTbl.from(row) }
    val plantUnlockTblMap: Map<Int,PlantUnlockTbl> = json.get("PlantUnlockTbl").asText().split("\n").associate { row -> val t = PlantUnlockTbl.from(row);Pair(t.id, t) }
    val manorShopTblList: List<ManorShopTbl> = json.get("ManorShopTbl").asText().split("\n").map { row -> ManorShopTbl.from(row) }
    val manorShopTblMap: Map<Int,ManorShopTbl> = json.get("ManorShopTbl").asText().split("\n").associate { row -> val t = ManorShopTbl.from(row);Pair(t.id, t) }
    val manorMakeFormulaTblList: List<ManorMakeFormulaTbl> = json.get("ManorMakeFormulaTbl").asText().split("\n").map { row -> ManorMakeFormulaTbl.from(row) }
    val manorMakeFormulaTblMap: Map<Int,ManorMakeFormulaTbl> = json.get("ManorMakeFormulaTbl").asText().split("\n").associate { row -> val t = ManorMakeFormulaTbl.from(row);Pair(t.id, t) }
    val flowerSkillTblList: List<FlowerSkillTbl> = json.get("FlowerSkillTbl").asText().split("\n").map { row -> FlowerSkillTbl.from(row) }
    val flowerSkillTblMap: Map<Int,FlowerSkillTbl> = json.get("FlowerSkillTbl").asText().split("\n").associate { row -> val t = FlowerSkillTbl.from(row);Pair(t.id, t) }
    val petSkillTblList: List<PetSkillTbl> = json.get("PetSkillTbl").asText().split("\n").map { row -> PetSkillTbl.from(row) }
    val petSkillTblMap: Map<Int,PetSkillTbl> = json.get("PetSkillTbl").asText().split("\n").associate { row -> val t = PetSkillTbl.from(row);Pair(t.id, t) }
    val greenHouseUnlockTblList: List<GreenHouseUnlockTbl> = json.get("GreenHouseUnlockTbl").asText().split("\n").map { row -> GreenHouseUnlockTbl.from(row) }
    val greenHouseUnlockTblMap: Map<Int,GreenHouseUnlockTbl> = json.get("GreenHouseUnlockTbl").asText().split("\n").associate { row -> val t = GreenHouseUnlockTbl.from(row);Pair(t.id, t) }
    val petRankUpTblList: List<PetRankUpTbl> = json.get("PetRankUpTbl").asText().split("\n").map { row -> PetRankUpTbl.from(row) }
    val petRankUpTblMap: Map<Int,PetRankUpTbl> = json.get("PetRankUpTbl").asText().split("\n").associate { row -> val t = PetRankUpTbl.from(row);Pair(t.id, t) }
    val materialTblList: List<MaterialTbl> = json.get("MaterialTbl").asText().split("\n").map { row -> MaterialTbl.from(row) }
    val materialTblMap: Map<Int,MaterialTbl> = json.get("MaterialTbl").asText().split("\n").associate { row -> val t = MaterialTbl.from(row);Pair(t.id, t) }
    val ancientTreeLevelTblList: List<AncientTreeLevelTbl> = json.get("AncientTreeLevelTbl").asText().split("\n").map { row -> AncientTreeLevelTbl.from(row) }
    val ancientTreeLevelTblMap: Map<Int,AncientTreeLevelTbl> = json.get("AncientTreeLevelTbl").asText().split("\n").associate { row -> val t = AncientTreeLevelTbl.from(row);Pair(t.id, t) }
    val ancientTreePeriodTblList: List<AncientTreePeriodTbl> = json.get("AncientTreePeriodTbl").asText().split("\n").map { row -> AncientTreePeriodTbl.from(row) }
    val ancientTreePeriodTblMap: Map<Int,AncientTreePeriodTbl> = json.get("AncientTreePeriodTbl").asText().split("\n").associate { row -> val t = AncientTreePeriodTbl.from(row);Pair(t.id, t) }
    val packRuleTblList: List<PackRuleTbl> = json.get("PackRuleTbl").asText().split("\n").map { row -> PackRuleTbl.from(row) }
    val packRuleTblMap: Map<Int,PackRuleTbl> = json.get("PackRuleTbl").asText().split("\n").associate { row -> val t = PackRuleTbl.from(row);Pair(t.id, t) }
    val levelPackageTblList: List<LevelPackageTbl> = json.get("LevelPackageTbl").asText().split("\n").map { row -> LevelPackageTbl.from(row) }
    val levelPackageTblMap: Map<Int,LevelPackageTbl> = json.get("LevelPackageTbl").asText().split("\n").associate { row -> val t = LevelPackageTbl.from(row);Pair(t.id, t) }
    val ruleTextTblList: List<RuleTextTbl> = json.get("RuleTextTbl").asText().split("\n").map { row -> RuleTextTbl.from(row) }
    val ruleTextTblMap: Map<Int,RuleTextTbl> = json.get("RuleTextTbl").asText().split("\n").associate { row -> val t = RuleTextTbl.from(row);Pair(t.id, t) }
    val newPlayerPackageTblList: List<NewPlayerPackageTbl> = json.get("NewPlayerPackageTbl").asText().split("\n").map { row -> NewPlayerPackageTbl.from(row) }
    val newPlayerPackageTblMap: Map<Int,NewPlayerPackageTbl> = json.get("NewPlayerPackageTbl").asText().split("\n").associate { row -> val t = NewPlayerPackageTbl.from(row);Pair(t.id, t) }
    val fundtableTblList: List<FundtableTbl> = json.get("FundtableTbl").asText().split("\n").map { row -> FundtableTbl.from(row) }
    val fundtableTblMap: Map<Int,FundtableTbl> = json.get("FundtableTbl").asText().split("\n").associate { row -> val t = FundtableTbl.from(row);Pair(t.id, t) }
    val fundtable2TblList: List<Fundtable2Tbl> = json.get("Fundtable2Tbl").asText().split("\n").map { row -> Fundtable2Tbl.from(row) }
    val fundtable2TblMap: Map<Int,Fundtable2Tbl> = json.get("Fundtable2Tbl").asText().split("\n").associate { row -> val t = Fundtable2Tbl.from(row);Pair(t.id, t) }
    val newYearFundTblList: List<NewYearFundTbl> = json.get("NewYearFundTbl").asText().split("\n").map { row -> NewYearFundTbl.from(row) }
    val newYearFundTblMap: Map<Int,NewYearFundTbl> = json.get("NewYearFundTbl").asText().split("\n").associate { row -> val t = NewYearFundTbl.from(row);Pair(t.id, t) }
    val fundRewardTblList: List<FundRewardTbl> = json.get("FundRewardTbl").asText().split("\n").map { row -> FundRewardTbl.from(row) }
    val fundRewardTblMap: Map<Int,FundRewardTbl> = json.get("FundRewardTbl").asText().split("\n").associate { row -> val t = FundRewardTbl.from(row);Pair(t.id, t) }
    val fundConfigTblList: List<FundConfigTbl> = json.get("FundConfigTbl").asText().split("\n").map { row -> FundConfigTbl.from(row) }
    val fundConfigTblMap: Map<Int,FundConfigTbl> = json.get("FundConfigTbl").asText().split("\n").associate { row -> val t = FundConfigTbl.from(row);Pair(t.id, t) }
}


data class AreanaDailyRewardTbl(val id:Int,val rank:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): AreanaDailyRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rank= TblTool.toIntList(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val item= TblTool.toIntList(col[4])
            return AreanaDailyRewardTbl(id,rank,coin,diamond,item)
        }
    }
}


data class AreanaRankRewardTbl(val id:Int,val rank:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): AreanaRankRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rank= TblTool.toIntList(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val item= TblTool.toIntList(col[4])
            return AreanaRankRewardTbl(id,rank,coin,diamond,item)
        }
    }
}


data class AreanaShopTbl(val id:Int,val kind:Int,val rewardId:Int,val count:Int,val limit:Int,val price:Int,val condition:Int,val costId:Int,val coin:Int) {
    companion object {
        fun from(tblRow: String): AreanaShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val count= TblTool.toInt(col[3])
		    val limit= TblTool.toInt(col[4])
		    val price= TblTool.toInt(col[5])
		    val condition= TblTool.toInt(col[6])
		    val costId= TblTool.toInt(col[7])
		    val coin= TblTool.toInt(col[8])
            return AreanaShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
        }
    }
}


data class ArenaPointRewardTbl(val id:Int,val point:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): ArenaPointRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val point= TblTool.toIntList(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val item= TblTool.toIntList(col[4])
            return ArenaPointRewardTbl(id,point,coin,diamond,item)
        }
    }
}


data class ArenaDailyPointRewardTbl(val id:Int,val point:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): ArenaDailyPointRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val point= TblTool.toIntList(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val item= TblTool.toIntList(col[4])
            return ArenaDailyPointRewardTbl(id,point,coin,diamond,item)
        }
    }
}


data class PeakArenaRewardTbl(val id:Int,val season:Int,val win:Int,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): PeakArenaRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val season= TblTool.toInt(col[1])
		    val win= TblTool.toInt(col[2])
		    val coin= TblTool.toInt(col[3])
		    val diamond= TblTool.toInt(col[4])
		    val item= TblTool.toIntList(col[5])
            return PeakArenaRewardTbl(id,season,win,coin,diamond,item)
        }
    }
}


data class BanquetLvRewardTbl(val id:Int,val lv:Int,val exp:Int,val reward:List<Int>,val img:String) {
    companion object {
        fun from(tblRow: String): BanquetLvRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val lv= TblTool.toInt(col[1])
		    val exp= TblTool.toInt(col[2])
		    val reward= TblTool.toIntList(col[3])
		    val img= TblTool.toString(col[4])
            return BanquetLvRewardTbl(id,lv,exp,reward,img)
        }
    }
}


data class BanquetRankRewardTbl(val id:Int,val point:List<Int>,val reward:List<Int>) {
    companion object {
        fun from(tblRow: String): BanquetRankRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val point= TblTool.toIntList(col[1])
		    val reward= TblTool.toIntList(col[2])
            return BanquetRankRewardTbl(id,point,reward)
        }
    }
}


data class BanquetShopTbl(val id:Int,val shopType:Int,val materiai:List<Int>,val unlock:Int,val integral:Int,val diamond:Int,val pinkDiamond:Int,val limit:Int,val tip:String) {
    companion object {
        fun from(tblRow: String): BanquetShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val shopType= TblTool.toInt(col[1])
		    val materiai= TblTool.toIntList(col[2])
		    val unlock= TblTool.toInt(col[3])
		    val integral= TblTool.toInt(col[4])
		    val diamond= TblTool.toInt(col[5])
		    val pinkDiamond= TblTool.toInt(col[6])
		    val limit= TblTool.toInt(col[7])
		    val tip= TblTool.toString(col[8])
            return BanquetShopTbl(id,shopType,materiai,unlock,integral,diamond,pinkDiamond,limit,tip)
        }
    }
}


data class BanquetTaskTbl(val id:Int,val day:Int,val demandType:Int,val targetId:Int,val require:Int,val extraRequire:List<Int>,val description:String,val rewardCount:List<Int>,val score:Int) {
    companion object {
        fun from(tblRow: String): BanquetTaskTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val demandType= TblTool.toInt(col[2])
		    val targetId= TblTool.toInt(col[3])
		    val require= TblTool.toInt(col[4])
		    val extraRequire= TblTool.toIntList(col[5])
		    val description= TblTool.toString(col[6])
		    val rewardCount= TblTool.toIntList(col[7])
		    val score= TblTool.toInt(col[8])
            return BanquetTaskTbl(id,day,demandType,targetId,require,extraRequire,description,rewardCount,score)
        }
    }
}


data class BattleSkillTbl(val id:Int,val tip:String,val triggerEvent:List<String>,val triggerPredicate:String,val targetSelect:String,val skillEffect:List<String>) {
    companion object {
        fun from(tblRow: String): BattleSkillTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val triggerEvent= TblTool.toStringList(col[2])
		    val triggerPredicate= TblTool.toString(col[3])
		    val targetSelect= TblTool.toString(col[4])
		    val skillEffect= TblTool.toStringList(col[5])
            return BattleSkillTbl(id,tip,triggerEvent,triggerPredicate,targetSelect,skillEffect)
        }
    }
}


data class BattlePassiveTbl(val id:Int,val tip:String,val target:String,val property:String,val value:String) {
    companion object {
        fun from(tblRow: String): BattlePassiveTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val property= TblTool.toString(col[3])
		    val value= TblTool.toString(col[4])
            return BattlePassiveTbl(id,tip,target,property,value)
        }
    }
}


data class BattleAddBuffTbl(val id:Int,val tip:String,val target:String,val property:String,val value:String,val expireType:String,val expireEventTarget:String,val expireEvent:String,val expireRound:Int,val maxLayer:Int,val dispelImmune:Int) {
    companion object {
        fun from(tblRow: String): BattleAddBuffTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val property= TblTool.toString(col[3])
		    val value= TblTool.toString(col[4])
		    val expireType= TblTool.toString(col[5])
		    val expireEventTarget= TblTool.toString(col[6])
		    val expireEvent= TblTool.toString(col[7])
		    val expireRound= TblTool.toInt(col[8])
		    val maxLayer= TblTool.toInt(col[9])
		    val dispelImmune= TblTool.toInt(col[10])
            return BattleAddBuffTbl(id,tip,target,property,value,expireType,expireEventTarget,expireEvent,expireRound,maxLayer,dispelImmune)
        }
    }
}


data class BattleRandomBuffTbl(val id:Int,val tip:String,val target:String,val probalility:Int,val expireType:String,val expireEventTarget:String,val expireEvent:String,val expireRound:Int,val maxLayer:Int,val dispelImmune:Int,val buff:List<String>) {
    companion object {
        fun from(tblRow: String): BattleRandomBuffTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val probalility= TblTool.toInt(col[3])
		    val expireType= TblTool.toString(col[4])
		    val expireEventTarget= TblTool.toString(col[5])
		    val expireEvent= TblTool.toString(col[6])
		    val expireRound= TblTool.toInt(col[7])
		    val maxLayer= TblTool.toInt(col[8])
		    val dispelImmune= TblTool.toInt(col[9])
		    val buff= TblTool.toStringList(col[10])
            return BattleRandomBuffTbl(id,tip,target,probalility,expireType,expireEventTarget,expireEvent,expireRound,maxLayer,dispelImmune,buff)
        }
    }
}


data class BattleRecoverTbl(val id:Int,val tip:String,val target:String,val value:String) {
    companion object {
        fun from(tblRow: String): BattleRecoverTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val value= TblTool.toString(col[3])
            return BattleRecoverTbl(id,tip,target,value)
        }
    }
}


data class BattleDamageTbl(val id:Int,val tip:String,val target:String,val emitEvent:String,val value:String,val exempt:String) {
    companion object {
        fun from(tblRow: String): BattleDamageTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val emitEvent= TblTool.toString(col[3])
		    val value= TblTool.toString(col[4])
		    val exempt= TblTool.toString(col[5])
            return BattleDamageTbl(id,tip,target,emitEvent,value,exempt)
        }
    }
}


data class BattleAddMarkTbl(val id:Int,val tip:String,val target:String,val triggerEvent:List<String>,val triggerPredicate:String,val effectTarget:String,val skillEffect:List<String>,val expireType:String,val expireEventTarget:String,val expireEvent:String,val expireRound:Int,val dispelImmune:Int) {
    companion object {
        fun from(tblRow: String): BattleAddMarkTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val triggerEvent= TblTool.toStringList(col[3])
		    val triggerPredicate= TblTool.toString(col[4])
		    val effectTarget= TblTool.toString(col[5])
		    val skillEffect= TblTool.toStringList(col[6])
		    val expireType= TblTool.toString(col[7])
		    val expireEventTarget= TblTool.toString(col[8])
		    val expireEvent= TblTool.toString(col[9])
		    val expireRound= TblTool.toInt(col[10])
		    val dispelImmune= TblTool.toInt(col[11])
            return BattleAddMarkTbl(id,tip,target,triggerEvent,triggerPredicate,effectTarget,skillEffect,expireType,expireEventTarget,expireEvent,expireRound,dispelImmune)
        }
    }
}


data class BattleAddStateTbl(val id:Int,val tip:String,val target:String,val state:String,val expireType:String,val expireEventTarget:String,val expireEvent:String,val expireRound:Int,val dispelImmune:Int) {
    companion object {
        fun from(tblRow: String): BattleAddStateTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val target= TblTool.toString(col[2])
		    val state= TblTool.toString(col[3])
		    val expireType= TblTool.toString(col[4])
		    val expireEventTarget= TblTool.toString(col[5])
		    val expireEvent= TblTool.toString(col[6])
		    val expireRound= TblTool.toInt(col[7])
		    val dispelImmune= TblTool.toInt(col[8])
            return BattleAddStateTbl(id,tip,target,state,expireType,expireEventTarget,expireEvent,expireRound,dispelImmune)
        }
    }
}


data class ChallengeHangupTbl(val id:Int,val challengeLv:Int,val hangupReward:List<Int>,val randomReward:List<Int>,val randomProbability:List<Int>) {
    companion object {
        fun from(tblRow: String): ChallengeHangupTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val challengeLv= TblTool.toInt(col[1])
		    val hangupReward= TblTool.toIntList(col[2])
		    val randomReward= TblTool.toIntList(col[3])
		    val randomProbability= TblTool.toIntList(col[4])
            return ChallengeHangupTbl(id,challengeLv,hangupReward,randomReward,randomProbability)
        }
    }
}


data class ChargeTbl(val id:Int,val kind:Int,val originPrice:Int,val price:Int,val coin:Int,val diamond:Int,val extraDiamond:Int,val material:List<Int>,val priceLabel:String,val sku:String,val name:String,val currencyCode:String,val desc:String,val pngName:String,val youYiExtendParams:String,val marIOS:String) {
    companion object {
        fun from(tblRow: String): ChargeTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val originPrice= TblTool.toInt(col[2])
		    val price= TblTool.toInt(col[3])
		    val coin= TblTool.toInt(col[4])
		    val diamond= TblTool.toInt(col[5])
		    val extraDiamond= TblTool.toInt(col[6])
		    val material= TblTool.toIntList(col[7])
		    val priceLabel= TblTool.toString(col[8])
		    val sku= TblTool.toString(col[9])
		    val name= TblTool.toString(col[10])
		    val currencyCode= TblTool.toString(col[11])
		    val desc= TblTool.toString(col[12])
		    val pngName= TblTool.toString(col[13])
		    val youYiExtendParams= TblTool.toString(col[14])
		    val marIOS= TblTool.toString(col[15])
            return ChargeTbl(id,kind,originPrice,price,coin,diamond,extraDiamond,material,priceLabel,sku,name,currencyCode,desc,pngName,youYiExtendParams,marIOS)
        }
    }
}


data class CollectionTbl(val id:Int,val name:String,val img:String,val quality:Int,val description:String,val treasureChest:List<Int>,val weight:List<Int>) {
    companion object {
        fun from(tblRow: String): CollectionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val quality= TblTool.toInt(col[3])
		    val description= TblTool.toString(col[4])
		    val treasureChest= TblTool.toIntList(col[5])
		    val weight= TblTool.toIntList(col[6])
            return CollectionTbl(id,name,img,quality,description,treasureChest,weight)
        }
    }
}


data class CollectionBuffTbl(val id:Int,val collectionId:Int,val lv:Int,val buff1:List<Int>,val buffDescription1:String,val buff2:List<Int>,val buffDescription2:String,val buff3:List<Int>,val buffDescription3:String) {
    companion object {
        fun from(tblRow: String): CollectionBuffTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val collectionId= TblTool.toInt(col[1])
		    val lv= TblTool.toInt(col[2])
		    val buff1= TblTool.toIntList(col[3])
		    val buffDescription1= TblTool.toString(col[4])
		    val buff2= TblTool.toIntList(col[5])
		    val buffDescription2= TblTool.toString(col[6])
		    val buff3= TblTool.toIntList(col[7])
		    val buffDescription3= TblTool.toString(col[8])
            return CollectionBuffTbl(id,collectionId,lv,buff1,buffDescription1,buff2,buffDescription2,buff3,buffDescription3)
        }
    }
}


data class CollectionExpTbl(val id:Int,val quality:Int,val lv:Int,val exp:Int) {
    companion object {
        fun from(tblRow: String): CollectionExpTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val quality= TblTool.toInt(col[1])
		    val lv= TblTool.toInt(col[2])
		    val exp= TblTool.toInt(col[3])
            return CollectionExpTbl(id,quality,lv,exp)
        }
    }
}


data class GameConfigTbl(val id:Int,val tip:String,val config:List<String>,val configPath:String,val adaptor:String) {
    companion object {
        fun from(tblRow: String): GameConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val config= TblTool.toStringList(col[2])
		    val configPath= TblTool.toString(col[3])
		    val adaptor= TblTool.toString(col[4])
            return GameConfigTbl(id,tip,config,configPath,adaptor)
        }
    }
}


data class BuffConfigTbl(val id:Int,val buffType:Int,val tip:String,val config:String,val raceConfig:String,val finalType:String) {
    companion object {
        fun from(tblRow: String): BuffConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val buffType= TblTool.toInt(col[1])
		    val tip= TblTool.toString(col[2])
		    val config= TblTool.toString(col[3])
		    val raceConfig= TblTool.toString(col[4])
		    val finalType= TblTool.toString(col[5])
            return BuffConfigTbl(id,buffType,tip,config,raceConfig,finalType)
        }
    }
}


data class CumulativeRechargeTbl(val id:Int,val lv:Int,val lvName:String,val chargeCumulative:Int,val dollarCumulative:Int,val chargeRewardIdList:List<Int>,val chargeRewardCountList:List<Int>,val skills:List<Int>,val tips:String) {
    companion object {
        fun from(tblRow: String): CumulativeRechargeTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val lv= TblTool.toInt(col[1])
		    val lvName= TblTool.toString(col[2])
		    val chargeCumulative= TblTool.toInt(col[3])
		    val dollarCumulative= TblTool.toInt(col[4])
		    val chargeRewardIdList= TblTool.toIntList(col[5])
		    val chargeRewardCountList= TblTool.toIntList(col[6])
		    val skills= TblTool.toIntList(col[7])
		    val tips= TblTool.toString(col[8])
            return CumulativeRechargeTbl(id,lv,lvName,chargeCumulative,dollarCumulative,chargeRewardIdList,chargeRewardCountList,skills,tips)
        }
    }
}


data class ActivityGatherTbl(val id:Int,val activityCode:Int,val coin:Int,val diamond:Int,val material:List<Int>,val priceLabel:String,val name:String,val originPrice:Int) {
    companion object {
        fun from(tblRow: String): ActivityGatherTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val material= TblTool.toIntList(col[4])
		    val priceLabel= TblTool.toString(col[5])
		    val name= TblTool.toString(col[6])
		    val originPrice= TblTool.toInt(col[7])
            return ActivityGatherTbl(id,activityCode,coin,diamond,material,priceLabel,name,originPrice)
        }
    }
}


data class ActivityGatherFreeTbl(val id:Int,val activityCode:Int,val coin:Int,val diamond:Int,val material:List<Int>,val priceLabel:String,val name:String,val originPrice:Int) {
    companion object {
        fun from(tblRow: String): ActivityGatherFreeTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val material= TblTool.toIntList(col[4])
		    val priceLabel= TblTool.toString(col[5])
		    val name= TblTool.toString(col[6])
		    val originPrice= TblTool.toInt(col[7])
            return ActivityGatherFreeTbl(id,activityCode,coin,diamond,material,priceLabel,name,originPrice)
        }
    }
}


data class NewActivityTbl(val id:Int,val activityCode:Int,val coin:Int,val diamond:Int,val material:List<Int>,val priceLabel:String,val name:String,val originPrice:Int) {
    companion object {
        fun from(tblRow: String): NewActivityTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val material= TblTool.toIntList(col[4])
		    val priceLabel= TblTool.toString(col[5])
		    val name= TblTool.toString(col[6])
		    val originPrice= TblTool.toInt(col[7])
            return NewActivityTbl(id,activityCode,coin,diamond,material,priceLabel,name,originPrice)
        }
    }
}


data class EmployeeTbl(val id:Int,val name:String,val isShow:Int,val img:String,val frag:List<Int>,val quality:Int,val unique:Int,val apearWeight:Int,val fragWeightTip:String,val skillGet:List<Int>,val specialSkill:List<Int>,val skills:List<Int>,val descriptions:List<String>,val priceType:Int,val price:Int,val propertyOffset:List<Int>,val baseProperty:List<Int>,val propertyGrowMin:List<Int>,val propertyGrowMax:List<Int>,val accessPath:String,val fragWeight:Int) {
    companion object {
        fun from(tblRow: String): EmployeeTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val isShow= TblTool.toInt(col[2])
		    val img= TblTool.toString(col[3])
		    val frag= TblTool.toIntList(col[4])
		    val quality= TblTool.toInt(col[5])
		    val unique= TblTool.toInt(col[6])
		    val apearWeight= TblTool.toInt(col[7])
		    val fragWeightTip= TblTool.toString(col[8])
		    val skillGet= TblTool.toIntList(col[9])
		    val specialSkill= TblTool.toIntList(col[10])
		    val skills= TblTool.toIntList(col[11])
		    val descriptions= TblTool.toStringList(col[12])
		    val priceType= TblTool.toInt(col[13])
		    val price= TblTool.toInt(col[14])
		    val propertyOffset= TblTool.toIntList(col[15])
		    val baseProperty= TblTool.toIntList(col[16])
		    val propertyGrowMin= TblTool.toIntList(col[17])
		    val propertyGrowMax= TblTool.toIntList(col[18])
		    val accessPath= TblTool.toString(col[19])
		    val fragWeight= TblTool.toInt(col[20])
            return EmployeeTbl(id,name,isShow,img,frag,quality,unique,apearWeight,fragWeightTip,skillGet,specialSkill,skills,descriptions,priceType,price,propertyOffset,baseProperty,propertyGrowMin,propertyGrowMax,accessPath,fragWeight)
        }
    }
}


data class SkillsTbl(val id:Int,val name:String,val img:String,val quality:Int,val buffType:List<Int>,val description:List<String>,val negotiation:Int,val explore:Int,val show:Int) {
    companion object {
        fun from(tblRow: String): SkillsTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val quality= TblTool.toInt(col[3])
		    val buffType= TblTool.toIntList(col[4])
		    val description= TblTool.toStringList(col[5])
		    val negotiation= TblTool.toInt(col[6])
		    val explore= TblTool.toInt(col[7])
		    val show= TblTool.toInt(col[8])
            return SkillsTbl(id,name,img,quality,buffType,description,negotiation,explore,show)
        }
    }
}


data class EmployeeExpTbl(val id:Int,val level:Int,val expRequire:Int) {
    companion object {
        fun from(tblRow: String): EmployeeExpTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val expRequire= TblTool.toInt(col[2])
            return EmployeeExpTbl(id,level,expRequire)
        }
    }
}


data class EmployeePrefixTbl(val id:Int,val propertyType:Int,val qualityRequire:Int,val prefix:String) {
    companion object {
        fun from(tblRow: String): EmployeePrefixTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val propertyType= TblTool.toInt(col[1])
		    val qualityRequire= TblTool.toInt(col[2])
		    val prefix= TblTool.toString(col[3])
            return EmployeePrefixTbl(id,propertyType,qualityRequire,prefix)
        }
    }
}


data class EmployeeFragTbl(val id:Int,val quality:Int,val lv:List<Int>,val require:List<Int>,val grow:List<Int>,val fragReturn:Int) {
    companion object {
        fun from(tblRow: String): EmployeeFragTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val quality= TblTool.toInt(col[1])
		    val lv= TblTool.toIntList(col[2])
		    val require= TblTool.toIntList(col[3])
		    val grow= TblTool.toIntList(col[4])
		    val fragReturn= TblTool.toInt(col[5])
            return EmployeeFragTbl(id,quality,lv,require,grow,fragReturn)
        }
    }
}


data class UpStarTbl(val id:Int,val star:Int,val number:Int,val ups:Int,val upss:Int) {
    companion object {
        fun from(tblRow: String): UpStarTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val star= TblTool.toInt(col[1])
		    val number= TblTool.toInt(col[2])
		    val ups= TblTool.toInt(col[3])
		    val upss= TblTool.toInt(col[4])
            return UpStarTbl(id,star,number,ups,upss)
        }
    }
}


data class StarBattleTbl(val id:Int,val star:Int,val quality:Int,val hit:Int,val agility:Int,val crit:Int,val damage_enforce:Int,val defend:Int,val negotiation:Int) {
    companion object {
        fun from(tblRow: String): StarBattleTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val star= TblTool.toInt(col[1])
		    val quality= TblTool.toInt(col[2])
		    val hit= TblTool.toInt(col[3])
		    val agility= TblTool.toInt(col[4])
		    val crit= TblTool.toInt(col[5])
		    val damage_enforce= TblTool.toInt(col[6])
		    val defend= TblTool.toInt(col[7])
		    val negotiation= TblTool.toInt(col[8])
            return StarBattleTbl(id,star,quality,hit,agility,crit,damage_enforce,defend,negotiation)
        }
    }
}


data class EnemyBattleTbl(val id:Int,val rank:Int,val coin:Int,val diamond:Int,val item:List<Int>,val chest:List<Int>,val score:Int) {
    companion object {
        fun from(tblRow: String): EnemyBattleTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rank= TblTool.toInt(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val item= TblTool.toIntList(col[4])
		    val chest= TblTool.toIntList(col[5])
		    val score= TblTool.toInt(col[6])
            return EnemyBattleTbl(id,rank,coin,diamond,item,chest,score)
        }
    }
}


data class EnemyShopTbl(val id:Int,val kind:Int,val rewardId:Int,val frag:Int,val count:Int,val price:Int) {
    companion object {
        fun from(tblRow: String): EnemyShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val frag= TblTool.toInt(col[3])
		    val count= TblTool.toInt(col[4])
		    val price= TblTool.toInt(col[5])
            return EnemyShopTbl(id,kind,rewardId,frag,count,price)
        }
    }
}


data class ForceGuideTbl(val id:Int,val next:Int,val back:Int,val tip:String,val triggerCondition:List<String>,val guideEnd:List<String>,val pending:Int,val saveData:Int,val closeGuideWindow:Int,val hideGuide:Int,val node:String,val specialDeal:String,val xOffset:Int,val yOffset:Int,val tipInBottom:Int,val unBlock:Int) {
    companion object {
        fun from(tblRow: String): ForceGuideTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val next= TblTool.toInt(col[1])
		    val back= TblTool.toInt(col[2])
		    val tip= TblTool.toString(col[3])
		    val triggerCondition= TblTool.toStringList(col[4])
		    val guideEnd= TblTool.toStringList(col[5])
		    val pending= TblTool.toInt(col[6])
		    val saveData= TblTool.toInt(col[7])
		    val closeGuideWindow= TblTool.toInt(col[8])
		    val hideGuide= TblTool.toInt(col[9])
		    val node= TblTool.toString(col[10])
		    val specialDeal= TblTool.toString(col[11])
		    val xOffset= TblTool.toInt(col[12])
		    val yOffset= TblTool.toInt(col[13])
		    val tipInBottom= TblTool.toInt(col[14])
		    val unBlock= TblTool.toInt(col[15])
            return ForceGuideTbl(id,next,back,tip,triggerCondition,guideEnd,pending,saveData,closeGuideWindow,hideGuide,node,specialDeal,xOffset,yOffset,tipInBottom,unBlock)
        }
    }
}


data class GlobalActivityGatherTbl(val id:Int,val kind:Int,val pakageIds:List<Int>,val activityCode:Int,val item:Int,val employee:Int,val bannerImg:String,val entranceImg:String,val tip:String,val max:Int,val maxBuy:Int,val time:List<String>,val activityGatherDes:List<String>,val timeStr:List<String>,val weight_1:List<Int>,val weight_2:List<Int>,val weight_3:List<Int>,val weight_4:List<Int>,val weight_5:List<Int>,val weight_6:List<Int>,val weight_7:List<Int>,val weight_8:List<Int>,val weight_9:List<Int>,val weight_10:List<Int>) {
    companion object {
        fun from(tblRow: String): GlobalActivityGatherTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val pakageIds= TblTool.toIntList(col[2])
		    val activityCode= TblTool.toInt(col[3])
		    val item= TblTool.toInt(col[4])
		    val employee= TblTool.toInt(col[5])
		    val bannerImg= TblTool.toString(col[6])
		    val entranceImg= TblTool.toString(col[7])
		    val tip= TblTool.toString(col[8])
		    val max= TblTool.toInt(col[9])
		    val maxBuy= TblTool.toInt(col[10])
		    val time= TblTool.toStringList(col[11])
		    val activityGatherDes= TblTool.toStringList(col[12])
		    val timeStr= TblTool.toStringList(col[13])
		    val weight_1= TblTool.toIntList(col[14])
		    val weight_2= TblTool.toIntList(col[15])
		    val weight_3= TblTool.toIntList(col[16])
		    val weight_4= TblTool.toIntList(col[17])
		    val weight_5= TblTool.toIntList(col[18])
		    val weight_6= TblTool.toIntList(col[19])
		    val weight_7= TblTool.toIntList(col[20])
		    val weight_8= TblTool.toIntList(col[21])
		    val weight_9= TblTool.toIntList(col[22])
		    val weight_10= TblTool.toIntList(col[23])
            return GlobalActivityGatherTbl(id,kind,pakageIds,activityCode,item,employee,bannerImg,entranceImg,tip,max,maxBuy,time,activityGatherDes,timeStr,weight_1,weight_2,weight_3,weight_4,weight_5,weight_6,weight_7,weight_8,weight_9,weight_10)
        }
    }
}


data class IntegralRewardTbl(val id:Int,val lv:Int,val exp:Int,val reward:List<Int>) {
    companion object {
        fun from(tblRow: String): IntegralRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val lv= TblTool.toInt(col[1])
		    val exp= TblTool.toInt(col[2])
		    val reward= TblTool.toIntList(col[3])
            return IntegralRewardTbl(id,lv,exp,reward)
        }
    }
}


data class IntegralTaskTbl(val id:Int,val demandType:Int,val startRequire:Int,val step:List<Int>,val require:Int,val extraRequire:List<Int>,val description:String,val rewardCount:List<Int>,val targetId:Int) {
    companion object {
        fun from(tblRow: String): IntegralTaskTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val demandType= TblTool.toInt(col[1])
		    val startRequire= TblTool.toInt(col[2])
		    val step= TblTool.toIntList(col[3])
		    val require= TblTool.toInt(col[4])
		    val extraRequire= TblTool.toIntList(col[5])
		    val description= TblTool.toString(col[6])
		    val rewardCount= TblTool.toIntList(col[7])
		    val targetId= TblTool.toInt(col[8])
            return IntegralTaskTbl(id,demandType,startRequire,step,require,extraRequire,description,rewardCount,targetId)
        }
    }
}


data class IntegralChestTbl(val id:Int,val name:String,val img:String,val openTime:Int,val openDiamond:Int,val quality:Int,val rewardText:List<String>,val rewardPng:List<String>,val materialProbability:List<Int>,val materialId:List<Int>,val materialMin:List<Int>,val materialMax:List<Int>,val lvCoefficient:List<Int>,val description:String,val point:Int) {
    companion object {
        fun from(tblRow: String): IntegralChestTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val openTime= TblTool.toInt(col[3])
		    val openDiamond= TblTool.toInt(col[4])
		    val quality= TblTool.toInt(col[5])
		    val rewardText= TblTool.toStringList(col[6])
		    val rewardPng= TblTool.toStringList(col[7])
		    val materialProbability= TblTool.toIntList(col[8])
		    val materialId= TblTool.toIntList(col[9])
		    val materialMin= TblTool.toIntList(col[10])
		    val materialMax= TblTool.toIntList(col[11])
		    val lvCoefficient= TblTool.toIntList(col[12])
		    val description= TblTool.toString(col[13])
		    val point= TblTool.toInt(col[14])
            return IntegralChestTbl(id,name,img,openTime,openDiamond,quality,rewardText,rewardPng,materialProbability,materialId,materialMin,materialMax,lvCoefficient,description,point)
        }
    }
}


data class MaterialShopTbl(val id:Int,val materialId:Int,val moneyPrice:Int,val diamondPrice:Int,val weight:Int,val countRange:List<Int>,val qiwang:String) {
    companion object {
        fun from(tblRow: String): MaterialShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val materialId= TblTool.toInt(col[1])
		    val moneyPrice= TblTool.toInt(col[2])
		    val diamondPrice= TblTool.toInt(col[3])
		    val weight= TblTool.toInt(col[4])
		    val countRange= TblTool.toIntList(col[5])
		    val qiwang= TblTool.toString(col[6])
            return MaterialShopTbl(id,materialId,moneyPrice,diamondPrice,weight,countRange,qiwang)
        }
    }
}


data class MineRewardTbl(val id:Int,val rewardType:Int,val rewardId:Int,val weight:Int,val count:List<Int>,val qiwang:String) {
    companion object {
        fun from(tblRow: String): MineRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rewardType= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val weight= TblTool.toInt(col[3])
		    val count= TblTool.toIntList(col[4])
		    val qiwang= TblTool.toString(col[5])
            return MineRewardTbl(id,rewardType,rewardId,weight,count,qiwang)
        }
    }
}


data class MineMapAreaTbl(val id:Int,val areaID:Int,val unlockFloor:List<Int>,val col1:Int,val col2:Int,val col3:Int,val col4:Int,val col5:Int,val col6:Int,val weight:List<Int>) {
    companion object {
        fun from(tblRow: String): MineMapAreaTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val areaID= TblTool.toInt(col[1])
		    val unlockFloor= TblTool.toIntList(col[2])
		    val col1= TblTool.toInt(col[3])
		    val col2= TblTool.toInt(col[4])
		    val col3= TblTool.toInt(col[5])
		    val col4= TblTool.toInt(col[6])
		    val col5= TblTool.toInt(col[7])
		    val col6= TblTool.toInt(col[8])
		    val weight= TblTool.toIntList(col[9])
            return MineMapAreaTbl(id,areaID,unlockFloor,col1,col2,col3,col4,col5,col6,weight)
        }
    }
}


data class MineBattleMapTbl(val id:Int,val name:String,val unlockFloor:List<Int>,val weight:Int,val guard:Int,val staff:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>,val chest:List<Int>,val point:Int,val powerCost:Int) {
    companion object {
        fun from(tblRow: String): MineBattleMapTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val unlockFloor= TblTool.toIntList(col[2])
		    val weight= TblTool.toInt(col[3])
		    val guard= TblTool.toInt(col[4])
		    val staff= TblTool.toIntList(col[5])
		    val coin= TblTool.toInt(col[6])
		    val diamond= TblTool.toInt(col[7])
		    val item= TblTool.toIntList(col[8])
		    val chest= TblTool.toIntList(col[9])
		    val point= TblTool.toInt(col[10])
		    val powerCost= TblTool.toInt(col[11])
            return MineBattleMapTbl(id,name,unlockFloor,weight,guard,staff,coin,diamond,item,chest,point,powerCost)
        }
    }
}


data class MineMonsterTbl(val id:Int,val name:String,val img:String,val quality:Int,val floor:List<Int>,val attack:Int,val negotiation:Int,val hit:Int,val agility:Int,val crit:Int,val crit_immune:Int,val defend:Int,val damage_enforce:Int,val crit_damage:Int,val cirt_resistance:Int,val skills:List<Int>) {
    companion object {
        fun from(tblRow: String): MineMonsterTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val quality= TblTool.toInt(col[3])
		    val floor= TblTool.toIntList(col[4])
		    val attack= TblTool.toInt(col[5])
		    val negotiation= TblTool.toInt(col[6])
		    val hit= TblTool.toInt(col[7])
		    val agility= TblTool.toInt(col[8])
		    val crit= TblTool.toInt(col[9])
		    val crit_immune= TblTool.toInt(col[10])
		    val defend= TblTool.toInt(col[11])
		    val damage_enforce= TblTool.toInt(col[12])
		    val crit_damage= TblTool.toInt(col[13])
		    val cirt_resistance= TblTool.toInt(col[14])
		    val skills= TblTool.toIntList(col[15])
            return MineMonsterTbl(id,name,img,quality,floor,attack,negotiation,hit,agility,crit,crit_immune,defend,damage_enforce,crit_damage,cirt_resistance,skills)
        }
    }
}


data class MineShopTbl(val id:Int,val kind:Int,val rewardId:Int,val count:Int,val limit:Int,val price:Int,val condition:Int,val costId:Int,val coin:Int) {
    companion object {
        fun from(tblRow: String): MineShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val count= TblTool.toInt(col[3])
		    val limit= TblTool.toInt(col[4])
		    val price= TblTool.toInt(col[5])
		    val condition= TblTool.toInt(col[6])
		    val costId= TblTool.toInt(col[7])
		    val coin= TblTool.toInt(col[8])
            return MineShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
        }
    }
}


data class AchievementMissionTbl(val id:Int,val demandType:Int,val targetId:Int,val require:Int,val rewardFacility:List<Int>,val extraRequire:List<Int>,val description:String,val rewardCount:List<Int>,val specialEvent:String) {
    companion object {
        fun from(tblRow: String): AchievementMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val demandType= TblTool.toInt(col[1])
		    val targetId= TblTool.toInt(col[2])
		    val require= TblTool.toInt(col[3])
		    val rewardFacility= TblTool.toIntList(col[4])
		    val extraRequire= TblTool.toIntList(col[5])
		    val description= TblTool.toString(col[6])
		    val rewardCount= TblTool.toIntList(col[7])
		    val specialEvent= TblTool.toString(col[8])
            return AchievementMissionTbl(id,demandType,targetId,require,rewardFacility,extraRequire,description,rewardCount,specialEvent)
        }
    }
}


data class SubAchievementMissionTbl(val id:Int,val demandType:Int,val targetId:Int,val require:Int,val rewardFacility:List<Int>,val extraRequire:List<Int>,val description:String,val rewardCount:List<Int>,val specialEvent:String,val insertAfter:Int) {
    companion object {
        fun from(tblRow: String): SubAchievementMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val demandType= TblTool.toInt(col[1])
		    val targetId= TblTool.toInt(col[2])
		    val require= TblTool.toInt(col[3])
		    val rewardFacility= TblTool.toIntList(col[4])
		    val extraRequire= TblTool.toIntList(col[5])
		    val description= TblTool.toString(col[6])
		    val rewardCount= TblTool.toIntList(col[7])
		    val specialEvent= TblTool.toString(col[8])
		    val insertAfter= TblTool.toInt(col[9])
            return SubAchievementMissionTbl(id,demandType,targetId,require,rewardFacility,extraRequire,description,rewardCount,specialEvent,insertAfter)
        }
    }
}


data class MissionTbl(val id:Int,val icon:String,val level:Int,val levelName:String,val color:Int,val grid:List<Int>,val pre:List<Int>,val demandType:Int,val targetId:Int,val require:Int,val extraRequire:List<Int>,val description:String,val unlockFomulaId:Int,val unlockFacilityId:List<Int>,val unlockEmployee:List<Int>,val unlockFloor:Int,val buffReward:List<Int>,val trophyRequire:Int,val coinRequire:Int,val scienceDescription:String,val buffDescription:String) {
    companion object {
        fun from(tblRow: String): MissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val icon= TblTool.toString(col[1])
		    val level= TblTool.toInt(col[2])
		    val levelName= TblTool.toString(col[3])
		    val color= TblTool.toInt(col[4])
		    val grid= TblTool.toIntList(col[5])
		    val pre= TblTool.toIntList(col[6])
		    val demandType= TblTool.toInt(col[7])
		    val targetId= TblTool.toInt(col[8])
		    val require= TblTool.toInt(col[9])
		    val extraRequire= TblTool.toIntList(col[10])
		    val description= TblTool.toString(col[11])
		    val unlockFomulaId= TblTool.toInt(col[12])
		    val unlockFacilityId= TblTool.toIntList(col[13])
		    val unlockEmployee= TblTool.toIntList(col[14])
		    val unlockFloor= TblTool.toInt(col[15])
		    val buffReward= TblTool.toIntList(col[16])
		    val trophyRequire= TblTool.toInt(col[17])
		    val coinRequire= TblTool.toInt(col[18])
		    val scienceDescription= TblTool.toString(col[19])
		    val buffDescription= TblTool.toString(col[20])
            return MissionTbl(id,icon,level,levelName,color,grid,pre,demandType,targetId,require,extraRequire,description,unlockFomulaId,unlockFacilityId,unlockEmployee,unlockFloor,buffReward,trophyRequire,coinRequire,scienceDescription,buffDescription)
        }
    }
}


data class MissionLvTbl(val id:Int,val level:Int,val levelName:String,val icon:String,val txt:String,val facilityLv:Int,val fomulaLv:Int,val bossOrderFormula:List<Int>,val bossOrderRequire:List<Int>,val yearBeastFormula:List<Int>,val yearBeastCount:List<Int>,val unlockMission:List<Int>,val trophyRequire:Int,val orderCount:List<Int>,val hamsterCount:Int,val takeAwayOrderCount:List<Int>,val unlockFloor:Int,val unlockFacilityId:List<Int>,val materialReduce:Int,val trophyMax:Long,val levelMax:Int,val coinFacility:Int,val skillPoint:Int,val salesStationOrderCount:List<Int>) {
    companion object {
        fun from(tblRow: String): MissionLvTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val levelName= TblTool.toString(col[2])
		    val icon= TblTool.toString(col[3])
		    val txt= TblTool.toString(col[4])
		    val facilityLv= TblTool.toInt(col[5])
		    val fomulaLv= TblTool.toInt(col[6])
		    val bossOrderFormula= TblTool.toIntList(col[7])
		    val bossOrderRequire= TblTool.toIntList(col[8])
		    val yearBeastFormula= TblTool.toIntList(col[9])
		    val yearBeastCount= TblTool.toIntList(col[10])
		    val unlockMission= TblTool.toIntList(col[11])
		    val trophyRequire= TblTool.toInt(col[12])
		    val orderCount= TblTool.toIntList(col[13])
		    val hamsterCount= TblTool.toInt(col[14])
		    val takeAwayOrderCount= TblTool.toIntList(col[15])
		    val unlockFloor= TblTool.toInt(col[16])
		    val unlockFacilityId= TblTool.toIntList(col[17])
		    val materialReduce= TblTool.toInt(col[18])
		    val trophyMax= TblTool.toLong(col[19])
		    val levelMax= TblTool.toInt(col[20])
		    val coinFacility= TblTool.toInt(col[21])
		    val skillPoint= TblTool.toInt(col[22])
		    val salesStationOrderCount= TblTool.toIntList(col[23])
            return MissionLvTbl(id,level,levelName,icon,txt,facilityLv,fomulaLv,bossOrderFormula,bossOrderRequire,yearBeastFormula,yearBeastCount,unlockMission,trophyRequire,orderCount,hamsterCount,takeAwayOrderCount,unlockFloor,unlockFacilityId,materialReduce,trophyMax,levelMax,coinFacility,skillPoint,salesStationOrderCount)
        }
    }
}


data class DailyMissionTbl(val id:Int,val demandType:Int,val unlock:Int,val require:Int,val description:String,val rewardCount:List<Int>,val targetId:Int,val extraRequire:List<Int>) {
    companion object {
        fun from(tblRow: String): DailyMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val demandType= TblTool.toInt(col[1])
		    val unlock= TblTool.toInt(col[2])
		    val require= TblTool.toInt(col[3])
		    val description= TblTool.toString(col[4])
		    val rewardCount= TblTool.toIntList(col[5])
		    val targetId= TblTool.toInt(col[6])
		    val extraRequire= TblTool.toIntList(col[7])
            return DailyMissionTbl(id,demandType,unlock,require,description,rewardCount,targetId,extraRequire)
        }
    }
}


data class NewbieTaskTbl(val id:Int,val demandType:Int,val targetId:Int,val require:Int,val extraRequire:List<Int>,val description:String,val progressAward:Int) {
    companion object {
        fun from(tblRow: String): NewbieTaskTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val demandType= TblTool.toInt(col[1])
		    val targetId= TblTool.toInt(col[2])
		    val require= TblTool.toInt(col[3])
		    val extraRequire= TblTool.toIntList(col[4])
		    val description= TblTool.toString(col[5])
		    val progressAward= TblTool.toInt(col[6])
            return NewbieTaskTbl(id,demandType,targetId,require,extraRequire,description,progressAward)
        }
    }
}


data class NewbieTaskAwardTbl(val id:Int,val progressDemand:Int,val freeRewardCount:List<Int>,val chargeRewardCount:List<Int>) {
    companion object {
        fun from(tblRow: String): NewbieTaskAwardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val progressDemand= TblTool.toInt(col[1])
		    val freeRewardCount= TblTool.toIntList(col[2])
		    val chargeRewardCount= TblTool.toIntList(col[3])
            return NewbieTaskAwardTbl(id,progressDemand,freeRewardCount,chargeRewardCount)
        }
    }
}


data class BossOrderRewardTbl(val id:Int,val activity:Int,val rewardType:List<Int>,val rewardCount:List<String>) {
    companion object {
        fun from(tblRow: String): BossOrderRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activity= TblTool.toInt(col[1])
		    val rewardType= TblTool.toIntList(col[2])
		    val rewardCount= TblTool.toStringList(col[3])
            return BossOrderRewardTbl(id,activity,rewardType,rewardCount)
        }
    }
}


data class NewYearMissionTbl(val id:Int,val day:Int,val demandType:Int,val targetId:Int,val require:Int,val extraRequire:List<Int>,val description:String,val rewardCount:List<Int>,val score:Int) {
    companion object {
        fun from(tblRow: String): NewYearMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val demandType= TblTool.toInt(col[2])
		    val targetId= TblTool.toInt(col[3])
		    val require= TblTool.toInt(col[4])
		    val extraRequire= TblTool.toIntList(col[5])
		    val description= TblTool.toString(col[6])
		    val rewardCount= TblTool.toIntList(col[7])
		    val score= TblTool.toInt(col[8])
            return NewYearMissionTbl(id,day,demandType,targetId,require,extraRequire,description,rewardCount,score)
        }
    }
}


data class NewYearjigsawTbl(val id:Int,val index:Int,val achieve:Int,val rewardCount:List<Int>) {
    companion object {
        fun from(tblRow: String): NewYearjigsawTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val index= TblTool.toInt(col[1])
		    val achieve= TblTool.toInt(col[2])
		    val rewardCount= TblTool.toIntList(col[3])
            return NewYearjigsawTbl(id,index,achieve,rewardCount)
        }
    }
}


data class JigsawPngTbl(val id:Int,val index:Int,val cost:Int,val pngName:String,val rewardCount:List<Int>) {
    companion object {
        fun from(tblRow: String): JigsawPngTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val index= TblTool.toInt(col[1])
		    val cost= TblTool.toInt(col[2])
		    val pngName= TblTool.toString(col[3])
		    val rewardCount= TblTool.toIntList(col[4])
            return JigsawPngTbl(id,index,cost,pngName,rewardCount)
        }
    }
}


data class RaceMissionTbl(val id:Int,val name:String,val kind:Int,val missionLv:Int,val require:Int,val coin:Int,val point:Int,val stage:Int,val formula:List<Int>) {
    companion object {
        fun from(tblRow: String): RaceMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val kind= TblTool.toInt(col[2])
		    val missionLv= TblTool.toInt(col[3])
		    val require= TblTool.toInt(col[4])
		    val coin= TblTool.toInt(col[5])
		    val point= TblTool.toInt(col[6])
		    val stage= TblTool.toInt(col[7])
		    val formula= TblTool.toIntList(col[8])
            return RaceMissionTbl(id,name,kind,missionLv,require,coin,point,stage,formula)
        }
    }
}


data class RaceRankRewardTbl(val id:Int,val level:Int,val point:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): RaceRankRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val point= TblTool.toIntList(col[2])
		    val coin= TblTool.toInt(col[3])
		    val diamond= TblTool.toInt(col[4])
		    val item= TblTool.toIntList(col[5])
            return RaceRankRewardTbl(id,level,point,coin,diamond,item)
        }
    }
}


data class RaceShopTbl(val id:Int,val kind:Int,val rewardId:Int,val count:Int,val limit:Int,val price:Int,val condition:Int,val costId:Int,val coin:Int) {
    companion object {
        fun from(tblRow: String): RaceShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val count= TblTool.toInt(col[3])
		    val limit= TblTool.toInt(col[4])
		    val price= TblTool.toInt(col[5])
		    val condition= TblTool.toInt(col[6])
		    val costId= TblTool.toInt(col[7])
		    val coin= TblTool.toInt(col[8])
            return RaceShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
        }
    }
}


data class RaceCaveTbl(val id:Int,val level:Int,val quality:Int,val name:String,val img:String,val itemId:Int,val produce:Int,val guard:Int,val point:Int) {
    companion object {
        fun from(tblRow: String): RaceCaveTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val quality= TblTool.toInt(col[2])
		    val name= TblTool.toString(col[3])
		    val img= TblTool.toString(col[4])
		    val itemId= TblTool.toInt(col[5])
		    val produce= TblTool.toInt(col[6])
		    val guard= TblTool.toInt(col[7])
		    val point= TblTool.toInt(col[8])
            return RaceCaveTbl(id,level,quality,name,img,itemId,produce,guard,point)
        }
    }
}


data class RaceMonsterTbl(val id:Int,val name:String,val img:String,val quality:Int,val attack:Int,val negotiation:Int,val hit:Int,val agility:Int,val crit:Int,val crit_immune:Int,val damage_enforce:Int,val defend:Int,val crit_damage:Int,val cirt_resistance:Int,val skills:List<Int>,val skillPow:Int,val level:Int,val name01:String) {
    companion object {
        fun from(tblRow: String): RaceMonsterTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val quality= TblTool.toInt(col[3])
		    val attack= TblTool.toInt(col[4])
		    val negotiation= TblTool.toInt(col[5])
		    val hit= TblTool.toInt(col[6])
		    val agility= TblTool.toInt(col[7])
		    val crit= TblTool.toInt(col[8])
		    val crit_immune= TblTool.toInt(col[9])
		    val damage_enforce= TblTool.toInt(col[10])
		    val defend= TblTool.toInt(col[11])
		    val crit_damage= TblTool.toInt(col[12])
		    val cirt_resistance= TblTool.toInt(col[13])
		    val skills= TblTool.toIntList(col[14])
		    val skillPow= TblTool.toInt(col[15])
		    val level= TblTool.toInt(col[16])
		    val name01= TblTool.toString(col[17])
            return RaceMonsterTbl(id,name,img,quality,attack,negotiation,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,skillPow,level,name01)
        }
    }
}


data class RaceFacilityAttrTbl(val id:Int,val facilityId:Int,val kind:Int,val upgradeCoin:List<Int>,val upgradeReward:List<Int>,val attribute:List<String>) {
    companion object {
        fun from(tblRow: String): RaceFacilityAttrTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val facilityId= TblTool.toInt(col[1])
		    val kind= TblTool.toInt(col[2])
		    val upgradeCoin= TblTool.toIntList(col[3])
		    val upgradeReward= TblTool.toIntList(col[4])
		    val attribute= TblTool.toStringList(col[5])
            return RaceFacilityAttrTbl(id,facilityId,kind,upgradeCoin,upgradeReward,attribute)
        }
    }
}


data class RaceFormulaAttrTbl(val id:Int,val formulaID:Int,val name:String,val level:Int,val point:Int,val condition:List<Int>,val time:Int,val inputMaterial:List<Int>,val inputQuantity:List<Int>,val price:Int) {
    companion object {
        fun from(tblRow: String): RaceFormulaAttrTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val formulaID= TblTool.toInt(col[1])
		    val name= TblTool.toString(col[2])
		    val level= TblTool.toInt(col[3])
		    val point= TblTool.toInt(col[4])
		    val condition= TblTool.toIntList(col[5])
		    val time= TblTool.toInt(col[6])
		    val inputMaterial= TblTool.toIntList(col[7])
		    val inputQuantity= TblTool.toIntList(col[8])
		    val price= TblTool.toInt(col[9])
            return RaceFormulaAttrTbl(id,formulaID,name,level,point,condition,time,inputMaterial,inputQuantity,price)
        }
    }
}


data class RaceChallengeRankingTbl(val id:Int,val ranking:Int,val point:Int) {
    companion object {
        fun from(tblRow: String): RaceChallengeRankingTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val ranking= TblTool.toInt(col[1])
		    val point= TblTool.toInt(col[2])
            return RaceChallengeRankingTbl(id,ranking,point)
        }
    }
}


data class RaceTeamRewardTbl(val id:Int,val level:Int,val teamPoint:List<Int>,val personPointRequire:Int,val coin:Int,val diamond:Int,val item:List<Int>) {
    companion object {
        fun from(tblRow: String): RaceTeamRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val teamPoint= TblTool.toIntList(col[2])
		    val personPointRequire= TblTool.toInt(col[3])
		    val coin= TblTool.toInt(col[4])
		    val diamond= TblTool.toInt(col[5])
		    val item= TblTool.toIntList(col[6])
            return RaceTeamRewardTbl(id,level,teamPoint,personPointRequire,coin,diamond,item)
        }
    }
}


data class RadarConfigTbl(val id:Int,val config:List<Int>,val tip:String,val field:String,val singleValue:Int) {
    companion object {
        fun from(tblRow: String): RadarConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val config= TblTool.toIntList(col[1])
		    val tip= TblTool.toString(col[2])
		    val field= TblTool.toString(col[3])
		    val singleValue= TblTool.toInt(col[4])
            return RadarConfigTbl(id,config,tip,field,singleValue)
        }
    }
}


data class RadarBattleTbl(val id:Int,val name:String,val attackRate:Int,val lifeRate:Int,val enemyStaff:List<Int>,val limit:Int,val rewards:List<Int>,val star:Int,val weight:Int) {
    companion object {
        fun from(tblRow: String): RadarBattleTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val attackRate= TblTool.toInt(col[2])
		    val lifeRate= TblTool.toInt(col[3])
		    val enemyStaff= TblTool.toIntList(col[4])
		    val limit= TblTool.toInt(col[5])
		    val rewards= TblTool.toIntList(col[6])
		    val star= TblTool.toInt(col[7])
		    val weight= TblTool.toInt(col[8])
            return RadarBattleTbl(id,name,attackRate,lifeRate,enemyStaff,limit,rewards,star,weight)
        }
    }
}


data class RadarDialogueTbl(val id:Int,val img:String,val animation:Int,val roleName:String,val text:String,val beginWeight:Int,val option1:List<String>,val option2:List<String>,val rewards:Int,val isEnd:Int) {
    companion object {
        fun from(tblRow: String): RadarDialogueTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val img= TblTool.toString(col[1])
		    val animation= TblTool.toInt(col[2])
		    val roleName= TblTool.toString(col[3])
		    val text= TblTool.toString(col[4])
		    val beginWeight= TblTool.toInt(col[5])
		    val option1= TblTool.toStringList(col[6])
		    val option2= TblTool.toStringList(col[7])
		    val rewards= TblTool.toInt(col[8])
		    val isEnd= TblTool.toInt(col[9])
            return RadarDialogueTbl(id,img,animation,roleName,text,beginWeight,option1,option2,rewards,isEnd)
        }
    }
}


data class RadarDialogueRequireTbl(val id:Int,val tip:String,val star1Require:List<Int>,val star2Require:List<Int>,val star3Require:List<Int>,val star4Require:List<Int>,val star5Require:List<Int>,val star1Reward:List<Int>,val star2Reward:List<Int>,val star3Reward:List<Int>,val star4Reward:List<Int>,val star5Reward:List<Int>) {
    companion object {
        fun from(tblRow: String): RadarDialogueRequireTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val star1Require= TblTool.toIntList(col[2])
		    val star2Require= TblTool.toIntList(col[3])
		    val star3Require= TblTool.toIntList(col[4])
		    val star4Require= TblTool.toIntList(col[5])
		    val star5Require= TblTool.toIntList(col[6])
		    val star1Reward= TblTool.toIntList(col[7])
		    val star2Reward= TblTool.toIntList(col[8])
		    val star3Reward= TblTool.toIntList(col[9])
		    val star4Reward= TblTool.toIntList(col[10])
		    val star5Reward= TblTool.toIntList(col[11])
            return RadarDialogueRequireTbl(id,tip,star1Require,star2Require,star3Require,star4Require,star5Require,star1Reward,star2Reward,star3Reward,star4Reward,star5Reward)
        }
    }
}


data class RadarOrderTbl(val id:Int,val starWeight:List<Int>,val rewards:List<Int>,val rewardRate:List<Int>,val requireRate:List<Int>,val rewardNum:List<Int>) {
    companion object {
        fun from(tblRow: String): RadarOrderTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val starWeight= TblTool.toIntList(col[1])
		    val rewards= TblTool.toIntList(col[2])
		    val rewardRate= TblTool.toIntList(col[3])
		    val requireRate= TblTool.toIntList(col[4])
		    val rewardNum= TblTool.toIntList(col[5])
            return RadarOrderTbl(id,starWeight,rewards,rewardRate,requireRate,rewardNum)
        }
    }
}


data class RadarOrderTextTbl(val id:Int,val img:String,val title:String,val text:String) {
    companion object {
        fun from(tblRow: String): RadarOrderTextTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val img= TblTool.toString(col[1])
		    val title= TblTool.toString(col[2])
		    val text= TblTool.toString(col[3])
            return RadarOrderTextTbl(id,img,title,text)
        }
    }
}


data class RecruitMissionTbl(val id:Int,val reward:List<Int>,val require:Int,val text:String) {
    companion object {
        fun from(tblRow: String): RecruitMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val reward= TblTool.toIntList(col[1])
		    val require= TblTool.toInt(col[2])
		    val text= TblTool.toString(col[3])
            return RecruitMissionTbl(id,reward,require,text)
        }
    }
}


data class ReShopTbl(val id:Int,val packageId:Int,val day:Int,val items:List<Int>,val dayText:String) {
    companion object {
        fun from(tblRow: String): ReShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val packageId= TblTool.toInt(col[1])
		    val day= TblTool.toInt(col[2])
		    val items= TblTool.toIntList(col[3])
		    val dayText= TblTool.toString(col[4])
            return ReShopTbl(id,packageId,day,items,dayText)
        }
    }
}


data class RubbishRewardTbl(val id:Int,val rewardType:Int,val rewardId:Int,val weight:Int,val count:List<Int>,val qiwang:String) {
    companion object {
        fun from(tblRow: String): RubbishRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rewardType= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val weight= TblTool.toInt(col[3])
		    val count= TblTool.toIntList(col[4])
		    val qiwang= TblTool.toString(col[5])
            return RubbishRewardTbl(id,rewardType,rewardId,weight,count,qiwang)
        }
    }
}


data class SaleStationConfigTbl(val id:Int,val tip:String,val field:String,val config:List<String>,val isNumber:Int,val isArray:Int) {
    companion object {
        fun from(tblRow: String): SaleStationConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val field= TblTool.toString(col[2])
		    val config= TblTool.toStringList(col[3])
		    val isNumber= TblTool.toInt(col[4])
		    val isArray= TblTool.toInt(col[5])
            return SaleStationConfigTbl(id,tip,field,config,isNumber,isArray)
        }
    }
}


data class SaleStationBuffTbl(val id:Int,val buffType:Int,val valueType:Int,val buffText:String) {
    companion object {
        fun from(tblRow: String): SaleStationBuffTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val buffType= TblTool.toInt(col[1])
		    val valueType= TblTool.toInt(col[2])
		    val buffText= TblTool.toString(col[3])
            return SaleStationBuffTbl(id,buffType,valueType,buffText)
        }
    }
}


data class SaleStationJobTbl(val id:Int,val jobType:Int,val propertyRequire:Int,val jobBuff:List<Int>,val propertyBuff:List<Int>,val propertyStep:Int) {
    companion object {
        fun from(tblRow: String): SaleStationJobTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val jobType= TblTool.toInt(col[1])
		    val propertyRequire= TblTool.toInt(col[2])
		    val jobBuff= TblTool.toIntList(col[3])
		    val propertyBuff= TblTool.toIntList(col[4])
		    val propertyStep= TblTool.toInt(col[5])
            return SaleStationJobTbl(id,jobType,propertyRequire,jobBuff,propertyBuff,propertyStep)
        }
    }
}


data class SaleStationTechTbl(val id:Int,val jobType:Int,val name:String,val img:String) {
    companion object {
        fun from(tblRow: String): SaleStationTechTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val jobType= TblTool.toInt(col[1])
		    val name= TblTool.toString(col[2])
		    val img= TblTool.toString(col[3])
            return SaleStationTechTbl(id,jobType,name,img)
        }
    }
}


data class SaleStationTechBuffTbl(val id:Int,val unlockLevel:Int,val techId:Int,val techLv:Int,val techLvConvert:Long,val require:List<Long>,val desc:String,val techBuff:List<Int>,val unlockCombo:Int,val unlockFormulaInCombo:List<Int>,val unlockComboLvLimit:Int) {
    companion object {
        fun from(tblRow: String): SaleStationTechBuffTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val unlockLevel= TblTool.toInt(col[1])
		    val techId= TblTool.toInt(col[2])
		    val techLv= TblTool.toInt(col[3])
		    val techLvConvert= TblTool.toLong(col[4])
		    val require= TblTool.toLongList(col[5])
		    val desc= TblTool.toString(col[6])
		    val techBuff= TblTool.toIntList(col[7])
		    val unlockCombo= TblTool.toInt(col[8])
		    val unlockFormulaInCombo= TblTool.toIntList(col[9])
		    val unlockComboLvLimit= TblTool.toInt(col[10])
            return SaleStationTechBuffTbl(id,unlockLevel,techId,techLv,techLvConvert,require,desc,techBuff,unlockCombo,unlockFormulaInCombo,unlockComboLvLimit)
        }
    }
}


data class SaleStationComboTbl(val id:Int,val name:String,val kind:Int,val unlockLevel:Int,val formulas:List<Int>,val unlockRequire:List<Int>,val unlockCost:List<Long>,val expRequire:String,val coinBuff:String,val trophyBuff:String) {
    companion object {
        fun from(tblRow: String): SaleStationComboTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val kind= TblTool.toInt(col[2])
		    val unlockLevel= TblTool.toInt(col[3])
		    val formulas= TblTool.toIntList(col[4])
		    val unlockRequire= TblTool.toIntList(col[5])
		    val unlockCost= TblTool.toLongList(col[6])
		    val expRequire= TblTool.toString(col[7])
		    val coinBuff= TblTool.toString(col[8])
		    val trophyBuff= TblTool.toString(col[9])
            return SaleStationComboTbl(id,name,kind,unlockLevel,formulas,unlockRequire,unlockCost,expRequire,coinBuff,trophyBuff)
        }
    }
}


data class FacilityTbl(val id:Int,val name:String,val prefab:List<String>,val image:String,val kind:Int,val area:Int,val unlockLevel:Int,val condition:List<Int>,val tagImg:String,val formula:List<Int>,val description:String,val zIndex:Int) {
    companion object {
        fun from(tblRow: String): FacilityTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val prefab= TblTool.toStringList(col[2])
		    val image= TblTool.toString(col[3])
		    val kind= TblTool.toInt(col[4])
		    val area= TblTool.toInt(col[5])
		    val unlockLevel= TblTool.toInt(col[6])
		    val condition= TblTool.toIntList(col[7])
		    val tagImg= TblTool.toString(col[8])
		    val formula= TblTool.toIntList(col[9])
		    val description= TblTool.toString(col[10])
		    val zIndex= TblTool.toInt(col[11])
            return FacilityTbl(id,name,prefab,image,kind,area,unlockLevel,condition,tagImg,formula,description,zIndex)
        }
    }
}


data class FacilityAttrTbl(val id:Int,val facilityId:Int,val kind:Int,val upgradeCoin:List<Int>,val upgradeDiamond:List<Int>,val upgradeMaterial:List<Int>,val upgradeCount:List<Int>,val upgradeReward:List<Int>,val condition:List<Int>,val powerRecover:List<Int>,val attribute:List<String>,val vedioCount:List<String>) {
    companion object {
        fun from(tblRow: String): FacilityAttrTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val facilityId= TblTool.toInt(col[1])
		    val kind= TblTool.toInt(col[2])
		    val upgradeCoin= TblTool.toIntList(col[3])
		    val upgradeDiamond= TblTool.toIntList(col[4])
		    val upgradeMaterial= TblTool.toIntList(col[5])
		    val upgradeCount= TblTool.toIntList(col[6])
		    val upgradeReward= TblTool.toIntList(col[7])
		    val condition= TblTool.toIntList(col[8])
		    val powerRecover= TblTool.toIntList(col[9])
		    val attribute= TblTool.toStringList(col[10])
		    val vedioCount= TblTool.toStringList(col[11])
            return FacilityAttrTbl(id,facilityId,kind,upgradeCoin,upgradeDiamond,upgradeMaterial,upgradeCount,upgradeReward,condition,powerRecover,attribute,vedioCount)
        }
    }
}


data class FormulaAttrTbl(val id:Int,val formulaID:Int,val name:String,val level:Int,val trophy:Int,val condition:List<Int>,val time:Int,val inputMaterial:List<Int>,val inputQuantity:List<Int>,val price:Int) {
    companion object {
        fun from(tblRow: String): FormulaAttrTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val formulaID= TblTool.toInt(col[1])
		    val name= TblTool.toString(col[2])
		    val level= TblTool.toInt(col[3])
		    val trophy= TblTool.toInt(col[4])
		    val condition= TblTool.toIntList(col[5])
		    val time= TblTool.toInt(col[6])
		    val inputMaterial= TblTool.toIntList(col[7])
		    val inputQuantity= TblTool.toIntList(col[8])
		    val price= TblTool.toInt(col[9])
            return FormulaAttrTbl(id,formulaID,name,level,trophy,condition,time,inputMaterial,inputQuantity,price)
        }
    }
}


data class EventMapTbl(val id:Int,val name:String,val mapType:Int,val mapLevel:Int,val condition:Int,val eventIds:List<Int>,val time:Int,val reward:List<Int>,val randomReward:List<Int>,val randomProbability:List<Int>,val lvRequire:Int,val weight:Int,val pic:String,val quality:Int) {
    companion object {
        fun from(tblRow: String): EventMapTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val mapType= TblTool.toInt(col[2])
		    val mapLevel= TblTool.toInt(col[3])
		    val condition= TblTool.toInt(col[4])
		    val eventIds= TblTool.toIntList(col[5])
		    val time= TblTool.toInt(col[6])
		    val reward= TblTool.toIntList(col[7])
		    val randomReward= TblTool.toIntList(col[8])
		    val randomProbability= TblTool.toIntList(col[9])
		    val lvRequire= TblTool.toInt(col[10])
		    val weight= TblTool.toInt(col[11])
		    val pic= TblTool.toString(col[12])
		    val quality= TblTool.toInt(col[13])
            return EventMapTbl(id,name,mapType,mapLevel,condition,eventIds,time,reward,randomReward,randomProbability,lvRequire,weight,pic,quality)
        }
    }
}


data class EventTbl(val id:Int,val name:String,val description:String,val tpye:Int,val triggerCondition:List<Int>,val probability:Int,val demand:List<Int>,val coinReward:String,val diamondReward:Int,val materialReward:List<Int>) {
    companion object {
        fun from(tblRow: String): EventTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val description= TblTool.toString(col[2])
		    val tpye= TblTool.toInt(col[3])
		    val triggerCondition= TblTool.toIntList(col[4])
		    val probability= TblTool.toInt(col[5])
		    val demand= TblTool.toIntList(col[6])
		    val coinReward= TblTool.toString(col[7])
		    val diamondReward= TblTool.toInt(col[8])
		    val materialReward= TblTool.toIntList(col[9])
            return EventTbl(id,name,description,tpye,triggerCondition,probability,demand,coinReward,diamondReward,materialReward)
        }
    }
}


data class SignInTbl(val id:Int,val rewardID:Int,val rewardCount:Int) {
    companion object {
        fun from(tblRow: String): SignInTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rewardID= TblTool.toInt(col[1])
		    val rewardCount= TblTool.toInt(col[2])
            return SignInTbl(id,rewardID,rewardCount)
        }
    }
}


data class StatueTbl(val id:Int,val level:Int,val coin:Long,val items:List<Int>,val statueLevel:Int) {
    companion object {
        fun from(tblRow: String): StatueTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val coin= TblTool.toLong(col[2])
		    val items= TblTool.toIntList(col[3])
		    val statueLevel= TblTool.toInt(col[4])
            return StatueTbl(id,level,coin,items,statueLevel)
        }
    }
}


data class StatueItemTbl(val id:Int,val name:String,val img:String,val smailImg:String,val buffType:Int,val buffTargetId:Int,val valueType:Int,val buffValue:List<Int>,val buffDescription:String,val products:String,val oldMakeRequireCoin:Int,val makeRequireCoin:Int,val makeRequireItems:List<Int>,val unlockLevel:Int) {
    companion object {
        fun from(tblRow: String): StatueItemTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val smailImg= TblTool.toString(col[3])
		    val buffType= TblTool.toInt(col[4])
		    val buffTargetId= TblTool.toInt(col[5])
		    val valueType= TblTool.toInt(col[6])
		    val buffValue= TblTool.toIntList(col[7])
		    val buffDescription= TblTool.toString(col[8])
		    val products= TblTool.toString(col[9])
		    val oldMakeRequireCoin= TblTool.toInt(col[10])
		    val makeRequireCoin= TblTool.toInt(col[11])
		    val makeRequireItems= TblTool.toIntList(col[12])
		    val unlockLevel= TblTool.toInt(col[13])
            return StatueItemTbl(id,name,img,smailImg,buffType,buffTargetId,valueType,buffValue,buffDescription,products,oldMakeRequireCoin,makeRequireCoin,makeRequireItems,unlockLevel)
        }
    }
}


data class StatueUpLevelTbl(val id:Int,val level:Int,val requireCoin:Int,val upgradeItems_1:List<Int>,val upgradeItems_2:List<Int>,val upgradeItems_3:List<Int>,val upgradeItems_4:List<Int>) {
    companion object {
        fun from(tblRow: String): StatueUpLevelTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val requireCoin= TblTool.toInt(col[2])
		    val upgradeItems_1= TblTool.toIntList(col[3])
		    val upgradeItems_2= TblTool.toIntList(col[4])
		    val upgradeItems_3= TblTool.toIntList(col[5])
		    val upgradeItems_4= TblTool.toIntList(col[6])
            return StatueUpLevelTbl(id,level,requireCoin,upgradeItems_1,upgradeItems_2,upgradeItems_3,upgradeItems_4)
        }
    }
}


data class StatueQualityTbl(val id:Int,val quality:Int,val level:Int) {
    companion object {
        fun from(tblRow: String): StatueQualityTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val quality= TblTool.toInt(col[1])
		    val level= TblTool.toInt(col[2])
            return StatueQualityTbl(id,quality,level)
        }
    }
}


data class EmployeeStatueSlotTbl(val id:Int,val statueSlot:Int,val unlockLv:Int) {
    companion object {
        fun from(tblRow: String): EmployeeStatueSlotTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val statueSlot= TblTool.toInt(col[1])
		    val unlockLv= TblTool.toInt(col[2])
            return EmployeeStatueSlotTbl(id,statueSlot,unlockLv)
        }
    }
}


data class SurmountTbl(val id:Int,val lv:Int,val employeeQuality:Int,val attack:Int,val max_Life:Int,val crit:Int,val crit_Damage:Int,val crit_Immune:Int,val agility:Int,val hit:Int,val consume:Int) {
    companion object {
        fun from(tblRow: String): SurmountTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val lv= TblTool.toInt(col[1])
		    val employeeQuality= TblTool.toInt(col[2])
		    val attack= TblTool.toInt(col[3])
		    val max_Life= TblTool.toInt(col[4])
		    val crit= TblTool.toInt(col[5])
		    val crit_Damage= TblTool.toInt(col[6])
		    val crit_Immune= TblTool.toInt(col[7])
		    val agility= TblTool.toInt(col[8])
		    val hit= TblTool.toInt(col[9])
		    val consume= TblTool.toInt(col[10])
            return SurmountTbl(id,lv,employeeQuality,attack,max_Life,crit,crit_Damage,crit_Immune,agility,hit,consume)
        }
    }
}


data class SurmountConsumeTbl(val id:Int,val lv:Int,val employeeQuality:Int,val attackConsume:Int,val max_LifeConsume:Int,val critConsume:Int,val crit_DamageConsume:Int,val crit_ImmuneConsume:Int,val agilityConsume:Int,val hitConsume:Int,val goldConsume:Int) {
    companion object {
        fun from(tblRow: String): SurmountConsumeTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val lv= TblTool.toInt(col[1])
		    val employeeQuality= TblTool.toInt(col[2])
		    val attackConsume= TblTool.toInt(col[3])
		    val max_LifeConsume= TblTool.toInt(col[4])
		    val critConsume= TblTool.toInt(col[5])
		    val crit_DamageConsume= TblTool.toInt(col[6])
		    val crit_ImmuneConsume= TblTool.toInt(col[7])
		    val agilityConsume= TblTool.toInt(col[8])
		    val hitConsume= TblTool.toInt(col[9])
		    val goldConsume= TblTool.toInt(col[10])
            return SurmountConsumeTbl(id,lv,employeeQuality,attackConsume,max_LifeConsume,critConsume,crit_DamageConsume,crit_ImmuneConsume,agilityConsume,hitConsume,goldConsume)
        }
    }
}


data class SystemUnlockTbl(val id:Int,val kind:List<String>,val missionId:List<Int>,val isShow:Int,val title:String,val node:String) {
    companion object {
        fun from(tblRow: String): SystemUnlockTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toStringList(col[1])
		    val missionId= TblTool.toIntList(col[2])
		    val isShow= TblTool.toInt(col[3])
		    val title= TblTool.toString(col[4])
		    val node= TblTool.toString(col[5])
            return SystemUnlockTbl(id,kind,missionId,isShow,title,node)
        }
    }
}


data class TalentEffectTbl(val id:Int,val skillCode:String,val buffLevel:Int,val bufftype:Int,val buffDes:String,val buffVal:Int,val buffCost:Int,val coinCost:Int) {
    companion object {
        fun from(tblRow: String): TalentEffectTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val skillCode= TblTool.toString(col[1])
		    val buffLevel= TblTool.toInt(col[2])
		    val bufftype= TblTool.toInt(col[3])
		    val buffDes= TblTool.toString(col[4])
		    val buffVal= TblTool.toInt(col[5])
		    val buffCost= TblTool.toInt(col[6])
		    val coinCost= TblTool.toInt(col[7])
            return TalentEffectTbl(id,skillCode,buffLevel,bufftype,buffDes,buffVal,buffCost,coinCost)
        }
    }
}


data class ThiefRewardTbl(val id:Int,val rewardType:Int,val rewardId:Int,val weight:Int,val count:List<Int>,val qiwang:String) {
    companion object {
        fun from(tblRow: String): ThiefRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val rewardType= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val weight= TblTool.toInt(col[3])
		    val count= TblTool.toIntList(col[4])
		    val qiwang= TblTool.toString(col[5])
            return ThiefRewardTbl(id,rewardType,rewardId,weight,count,qiwang)
        }
    }
}


data class TowerChallengeTbl(val id:Int,val towerLv:Int,val staff:List<Int>,val item:List<Int>,val hangupReward:List<Int>,val randomReward:List<Int>,val randomProbability:List<Int>,val limit:Int) {
    companion object {
        fun from(tblRow: String): TowerChallengeTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val towerLv= TblTool.toInt(col[1])
		    val staff= TblTool.toIntList(col[2])
		    val item= TblTool.toIntList(col[3])
		    val hangupReward= TblTool.toIntList(col[4])
		    val randomReward= TblTool.toIntList(col[5])
		    val randomProbability= TblTool.toIntList(col[6])
		    val limit= TblTool.toInt(col[7])
            return TowerChallengeTbl(id,towerLv,staff,item,hangupReward,randomReward,randomProbability,limit)
        }
    }
}


data class TowerMonsterTbl(val id:Int,val name:String,val img:String,val attack:Int,val negotiation:Int,val quality:Int,val hit:Int,val agility:Int,val crit:Int,val crit_immune:Int,val damage_enforce:Int,val defend:Int,val crit_damage:Int,val cirt_resistance:Int,val skills:List<Int>,val skillPow:Int) {
    companion object {
        fun from(tblRow: String): TowerMonsterTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val attack= TblTool.toInt(col[3])
		    val negotiation= TblTool.toInt(col[4])
		    val quality= TblTool.toInt(col[5])
		    val hit= TblTool.toInt(col[6])
		    val agility= TblTool.toInt(col[7])
		    val crit= TblTool.toInt(col[8])
		    val crit_immune= TblTool.toInt(col[9])
		    val damage_enforce= TblTool.toInt(col[10])
		    val defend= TblTool.toInt(col[11])
		    val crit_damage= TblTool.toInt(col[12])
		    val cirt_resistance= TblTool.toInt(col[13])
		    val skills= TblTool.toIntList(col[14])
		    val skillPow= TblTool.toInt(col[15])
            return TowerMonsterTbl(id,name,img,attack,negotiation,quality,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,skillPow)
        }
    }
}


data class TreasureChestTbl(val id:Int,val name:String,val img:String,val openTime:Int,val openDiamond:Int,val quality:Int,val rewardText:List<String>,val rewardPng:List<String>,val coin:List<Int>,val diamond:List<Int>,val collection:List<Int>,val materialProbability:List<Int>,val materialId:List<Int>,val materialMin:List<Int>,val materialMax:List<Int>,val description:String,val point:Int) {
    companion object {
        fun from(tblRow: String): TreasureChestTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val openTime= TblTool.toInt(col[3])
		    val openDiamond= TblTool.toInt(col[4])
		    val quality= TblTool.toInt(col[5])
		    val rewardText= TblTool.toStringList(col[6])
		    val rewardPng= TblTool.toStringList(col[7])
		    val coin= TblTool.toIntList(col[8])
		    val diamond= TblTool.toIntList(col[9])
		    val collection= TblTool.toIntList(col[10])
		    val materialProbability= TblTool.toIntList(col[11])
		    val materialId= TblTool.toIntList(col[12])
		    val materialMin= TblTool.toIntList(col[13])
		    val materialMax= TblTool.toIntList(col[14])
		    val description= TblTool.toString(col[15])
		    val point= TblTool.toInt(col[16])
            return TreasureChestTbl(id,name,img,openTime,openDiamond,quality,rewardText,rewardPng,coin,diamond,collection,materialProbability,materialId,materialMin,materialMax,description,point)
        }
    }
}


data class TreasureChestPointTbl(val id:Int,val point:Int,val reward:List<Int>) {
    companion object {
        fun from(tblRow: String): TreasureChestPointTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val point= TblTool.toInt(col[1])
		    val reward= TblTool.toIntList(col[2])
            return TreasureChestPointTbl(id,point,reward)
        }
    }
}


data class VideoRewardTbl(val id:Int,val reward:List<Int>,val employee:Int,val video:Int,val point:Int,val packImg:String) {
    companion object {
        fun from(tblRow: String): VideoRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val reward= TblTool.toIntList(col[1])
		    val employee= TblTool.toInt(col[2])
		    val video= TblTool.toInt(col[3])
		    val point= TblTool.toInt(col[4])
		    val packImg= TblTool.toString(col[5])
            return VideoRewardTbl(id,reward,employee,video,point,packImg)
        }
    }
}


data class WarOrderTbl(val id:Int,val name:String,val lv:Int,val condition:List<Int>,val reward:List<Int>,val description:String) {
    companion object {
        fun from(tblRow: String): WarOrderTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val lv= TblTool.toInt(col[2])
		    val condition= TblTool.toIntList(col[3])
		    val reward= TblTool.toIntList(col[4])
		    val description= TblTool.toString(col[5])
            return WarOrderTbl(id,name,lv,condition,reward,description)
        }
    }
}


data class WarOrderConfigTbl(val id:Int,val warOrderName:String,val packageId:Int,val bannerImg:String,val valueTxt:List<String>,val imgs:List<String>,val fundTime:List<String>,val unlockTip:String) {
    companion object {
        fun from(tblRow: String): WarOrderConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val warOrderName= TblTool.toString(col[1])
		    val packageId= TblTool.toInt(col[2])
		    val bannerImg= TblTool.toString(col[3])
		    val valueTxt= TblTool.toStringList(col[4])
		    val imgs= TblTool.toStringList(col[5])
		    val fundTime= TblTool.toStringList(col[6])
		    val unlockTip= TblTool.toString(col[7])
            return WarOrderConfigTbl(id,warOrderName,packageId,bannerImg,valueTxt,imgs,fundTime,unlockTip)
        }
    }
}


data class YearBeastTbl(val id:Int,val need:List<Int>,val coin:Int,val diamond:Int,val item:List<Int>,val chest:List<Int>,val limit:Int,val times:Int,val level:Int,val staff:List<Int>) {
    companion object {
        fun from(tblRow: String): YearBeastTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val need= TblTool.toIntList(col[1])
		    val coin= TblTool.toInt(col[2])
		    val diamond= TblTool.toInt(col[3])
		    val item= TblTool.toIntList(col[4])
		    val chest= TblTool.toIntList(col[5])
		    val limit= TblTool.toInt(col[6])
		    val times= TblTool.toInt(col[7])
		    val level= TblTool.toInt(col[8])
		    val staff= TblTool.toIntList(col[9])
            return YearBeastTbl(id,need,coin,diamond,item,chest,limit,times,level,staff)
        }
    }
}


data class YearMonsterTbl(val id:Int,val name:String,val img:String,val negotiation:Int,val quality:Int,val hit:Int,val agility:Int,val crit:Int,val defend:Int,val attack:Int) {
    companion object {
        fun from(tblRow: String): YearMonsterTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val negotiation= TblTool.toInt(col[3])
		    val quality= TblTool.toInt(col[4])
		    val hit= TblTool.toInt(col[5])
		    val agility= TblTool.toInt(col[6])
		    val crit= TblTool.toInt(col[7])
		    val defend= TblTool.toInt(col[8])
		    val attack= TblTool.toInt(col[9])
            return YearMonsterTbl(id,name,img,negotiation,quality,hit,agility,crit,defend,attack)
        }
    }
}


data class PeakArenaShopTbl(val id:Int,val kind:Int,val rewardId:Int,val count:Int,val limit:Int,val price:Int,val condition:Int,val costId:Int,val coin:Int) {
    companion object {
        fun from(tblRow: String): PeakArenaShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val count= TblTool.toInt(col[3])
		    val limit= TblTool.toInt(col[4])
		    val price= TblTool.toInt(col[5])
		    val condition= TblTool.toInt(col[6])
		    val costId= TblTool.toInt(col[7])
		    val coin= TblTool.toInt(col[8])
            return PeakArenaShopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
        }
    }
}


data class ExchangeTaskTbl(val id:Int,val day:Int,val demandType:Int,val targetId:Int,val require:Int,val extraRequire:List<Int>,val description:String,val rewardCount:List<Int>,val score:Int) {
    companion object {
        fun from(tblRow: String): ExchangeTaskTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val demandType= TblTool.toInt(col[2])
		    val targetId= TblTool.toInt(col[3])
		    val require= TblTool.toInt(col[4])
		    val extraRequire= TblTool.toIntList(col[5])
		    val description= TblTool.toString(col[6])
		    val rewardCount= TblTool.toIntList(col[7])
		    val score= TblTool.toInt(col[8])
            return ExchangeTaskTbl(id,day,demandType,targetId,require,extraRequire,description,rewardCount,score)
        }
    }
}


data class ExchangeShopTbl(val id:Int,val name:String,val materiai:List<Int>,val unlock:Int,val money:Int,val limit:Int,val tip:String) {
    companion object {
        fun from(tblRow: String): ExchangeShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val materiai= TblTool.toIntList(col[2])
		    val unlock= TblTool.toInt(col[3])
		    val money= TblTool.toInt(col[4])
		    val limit= TblTool.toInt(col[5])
		    val tip= TblTool.toString(col[6])
            return ExchangeShopTbl(id,name,materiai,unlock,money,limit,tip)
        }
    }
}


data class BattleMapTbl(val id:Int,val staff:List<Int>,val floor:List<Int>,val facility:Int,val coin:Int,val diamond:Int,val item:List<Int>,val chest:List<Int>) {
    companion object {
        fun from(tblRow: String): BattleMapTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val staff= TblTool.toIntList(col[1])
		    val floor= TblTool.toIntList(col[2])
		    val facility= TblTool.toInt(col[3])
		    val coin= TblTool.toInt(col[4])
		    val diamond= TblTool.toInt(col[5])
		    val item= TblTool.toIntList(col[6])
		    val chest= TblTool.toIntList(col[7])
            return BattleMapTbl(id,staff,floor,facility,coin,diamond,item,chest)
        }
    }
}


data class MonsterTbl(val id:Int,val name:String,val img:String,val attack:Int,val negotiation:Int,val quality:Int,val floor:List<Int>,val hit:Int,val agility:Int,val crit:Int,val crit_immune:Int,val damage_enforce:Int,val defend:Int,val crit_damage:Int,val cirt_resistance:Int,val skills:List<Int>,val negotiation05:Int) {
    companion object {
        fun from(tblRow: String): MonsterTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val attack= TblTool.toInt(col[3])
		    val negotiation= TblTool.toInt(col[4])
		    val quality= TblTool.toInt(col[5])
		    val floor= TblTool.toIntList(col[6])
		    val hit= TblTool.toInt(col[7])
		    val agility= TblTool.toInt(col[8])
		    val crit= TblTool.toInt(col[9])
		    val crit_immune= TblTool.toInt(col[10])
		    val damage_enforce= TblTool.toInt(col[11])
		    val defend= TblTool.toInt(col[12])
		    val crit_damage= TblTool.toInt(col[13])
		    val cirt_resistance= TblTool.toInt(col[14])
		    val skills= TblTool.toIntList(col[15])
		    val negotiation05= TblTool.toInt(col[16])
            return MonsterTbl(id,name,img,attack,negotiation,quality,floor,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,negotiation05)
        }
    }
}


data class ChallengePassMapTbl(val id:Int,val chapter:Int,val col00:String,val col01:String,val col02:String,val col03:String,val col04:String) {
    companion object {
        fun from(tblRow: String): ChallengePassMapTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val chapter= TblTool.toInt(col[1])
		    val col00= TblTool.toString(col[2])
		    val col01= TblTool.toString(col[3])
		    val col02= TblTool.toString(col[4])
		    val col03= TblTool.toString(col[5])
		    val col04= TblTool.toString(col[6])
            return ChallengePassMapTbl(id,chapter,col00,col01,col02,col03,col04)
        }
    }
}


data class ChallengePassInfoTbl(val id:Int,val chapter:Int,val name:String,val staff:List<Int>,val mapName:String,val coin:Int,val diamond:Int,val item:List<Int>,val chest:List<Int>,val missionLevel:Int,val all:Int) {
    companion object {
        fun from(tblRow: String): ChallengePassInfoTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val chapter= TblTool.toInt(col[1])
		    val name= TblTool.toString(col[2])
		    val staff= TblTool.toIntList(col[3])
		    val mapName= TblTool.toString(col[4])
		    val coin= TblTool.toInt(col[5])
		    val diamond= TblTool.toInt(col[6])
		    val item= TblTool.toIntList(col[7])
		    val chest= TblTool.toIntList(col[8])
		    val missionLevel= TblTool.toInt(col[9])
		    val all= TblTool.toInt(col[10])
            return ChallengePassInfoTbl(id,chapter,name,staff,mapName,coin,diamond,item,chest,missionLevel,all)
        }
    }
}


data class ChallengePassMonsterTbl(val id:Int,val name:String,val img:String,val attack:Int,val negotiation:Int,val quality:Int,val hit:Int,val agility:Int,val crit:Int,val crit_immune:Int,val damage_enforce:Int,val defend:Int,val crit_damage:Int,val cirt_resistance:Int,val skills:List<Int>,val skillPow:Int) {
    companion object {
        fun from(tblRow: String): ChallengePassMonsterTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val attack= TblTool.toInt(col[3])
		    val negotiation= TblTool.toInt(col[4])
		    val quality= TblTool.toInt(col[5])
		    val hit= TblTool.toInt(col[6])
		    val agility= TblTool.toInt(col[7])
		    val crit= TblTool.toInt(col[8])
		    val crit_immune= TblTool.toInt(col[9])
		    val damage_enforce= TblTool.toInt(col[10])
		    val defend= TblTool.toInt(col[11])
		    val crit_damage= TblTool.toInt(col[12])
		    val cirt_resistance= TblTool.toInt(col[13])
		    val skills= TblTool.toIntList(col[14])
		    val skillPow= TblTool.toInt(col[15])
            return ChallengePassMonsterTbl(id,name,img,attack,negotiation,quality,hit,agility,crit,crit_immune,damage_enforce,defend,crit_damage,cirt_resistance,skills,skillPow)
        }
    }
}


data class NewsTbl(val id:Int,val weight:Int,val description:String,val scaleType:List<Int>,val targetId:List<Int>,val scale1:List<Int>,val scale2:List<Int>,val scale3:List<Int>,val scale4:List<Int>,val scale5:List<Int>,val start:Int,val duration:Int) {
    companion object {
        fun from(tblRow: String): NewsTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val weight= TblTool.toInt(col[1])
		    val description= TblTool.toString(col[2])
		    val scaleType= TblTool.toIntList(col[3])
		    val targetId= TblTool.toIntList(col[4])
		    val scale1= TblTool.toIntList(col[5])
		    val scale2= TblTool.toIntList(col[6])
		    val scale3= TblTool.toIntList(col[7])
		    val scale4= TblTool.toIntList(col[8])
		    val scale5= TblTool.toIntList(col[9])
		    val start= TblTool.toInt(col[10])
		    val duration= TblTool.toInt(col[11])
            return NewsTbl(id,weight,description,scaleType,targetId,scale1,scale2,scale3,scale4,scale5,start,duration)
        }
    }
}


data class DialogueTbl(val id:Int,val using:String,val triggerCondition:List<Int>,val triggerEvent:String,val guide:List<Int>,val count:Int,val roleId:List<Int>,val images:List<String>,val content:List<String>) {
    companion object {
        fun from(tblRow: String): DialogueTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val using= TblTool.toString(col[1])
		    val triggerCondition= TblTool.toIntList(col[2])
		    val triggerEvent= TblTool.toString(col[3])
		    val guide= TblTool.toIntList(col[4])
		    val count= TblTool.toInt(col[5])
		    val roleId= TblTool.toIntList(col[6])
		    val images= TblTool.toStringList(col[7])
		    val content= TblTool.toStringList(col[8])
            return DialogueTbl(id,using,triggerCondition,triggerEvent,guide,count,roleId,images,content)
        }
    }
}


data class MiniGameAwardTbl(val id:Int,val material:List<Int>) {
    companion object {
        fun from(tblRow: String): MiniGameAwardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val material= TblTool.toIntList(col[1])
            return MiniGameAwardTbl(id,material)
        }
    }
}


data class EmployeePropertyEffectTbl(val id:Int,val section:Int,val facilityCapacity:Int,val exploreProduce:Int,val facilityCrit:Int,val makeCrit:Int,val exploreProbability:Int,val facilityTimeReduce:Int,val makeTimeReduce:Int,val exploreTimeReduce:Int) {
    companion object {
        fun from(tblRow: String): EmployeePropertyEffectTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val section= TblTool.toInt(col[1])
		    val facilityCapacity= TblTool.toInt(col[2])
		    val exploreProduce= TblTool.toInt(col[3])
		    val facilityCrit= TblTool.toInt(col[4])
		    val makeCrit= TblTool.toInt(col[5])
		    val exploreProbability= TblTool.toInt(col[6])
		    val facilityTimeReduce= TblTool.toInt(col[7])
		    val makeTimeReduce= TblTool.toInt(col[8])
		    val exploreTimeReduce= TblTool.toInt(col[9])
            return EmployeePropertyEffectTbl(id,section,facilityCapacity,exploreProduce,facilityCrit,makeCrit,exploreProbability,facilityTimeReduce,makeTimeReduce,exploreTimeReduce)
        }
    }
}


data class LuckySpinTbl(val id:Int,val name:String,val reward:List<Int>,val weight:Int) {
    companion object {
        fun from(tblRow: String): LuckySpinTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val reward= TblTool.toIntList(col[2])
		    val weight= TblTool.toInt(col[3])
            return LuckySpinTbl(id,name,reward,weight)
        }
    }
}


data class LuckySpinshopTbl(val id:Int,val kind:Int,val rewardId:Int,val count:Int,val limit:Int,val price:Int,val condition:Int,val costId:Int,val coin:Int) {
    companion object {
        fun from(tblRow: String): LuckySpinshopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val rewardId= TblTool.toInt(col[2])
		    val count= TblTool.toInt(col[3])
		    val limit= TblTool.toInt(col[4])
		    val price= TblTool.toInt(col[5])
		    val condition= TblTool.toInt(col[6])
		    val costId= TblTool.toInt(col[7])
		    val coin= TblTool.toInt(col[8])
            return LuckySpinshopTbl(id,kind,rewardId,count,limit,price,condition,costId,coin)
        }
    }
}


data class RecruitActivityRewardTbl(val id:Int,val activityCode:Int,val reward:List<Int>,val count:Int) {
    companion object {
        fun from(tblRow: String): RecruitActivityRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val reward= TblTool.toIntList(col[2])
		    val count= TblTool.toInt(col[3])
            return RecruitActivityRewardTbl(id,activityCode,reward,count)
        }
    }
}


data class RecruitActivityConfigTbl(val id:Int,val activityCode:Int,val kind:Int,val time:List<Long>) {
    companion object {
        fun from(tblRow: String): RecruitActivityConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val kind= TblTool.toInt(col[2])
		    val time= TblTool.toLongList(col[3])
            return RecruitActivityConfigTbl(id,activityCode,kind,time)
        }
    }
}


data class NewPlayerSevenDayMissionTbl(val id:Int,val activityCode:Int,val day:Int,val packageId:Int,val demandType:Int,val targetId:Int,val require:Int,val extraRequire:List<Int>,val description:String,val reward:List<Int>) {
    companion object {
        fun from(tblRow: String): NewPlayerSevenDayMissionTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val day= TblTool.toInt(col[2])
		    val packageId= TblTool.toInt(col[3])
		    val demandType= TblTool.toInt(col[4])
		    val targetId= TblTool.toInt(col[5])
		    val require= TblTool.toInt(col[6])
		    val extraRequire= TblTool.toIntList(col[7])
		    val description= TblTool.toString(col[8])
		    val reward= TblTool.toIntList(col[9])
            return NewPlayerSevenDayMissionTbl(id,activityCode,day,packageId,demandType,targetId,require,extraRequire,description,reward)
        }
    }
}


data class NewPlayerSevenDayRewardTbl(val id:Int,val activityCode:Int,val pointRequire:Int,val reward:List<Int>) {
    companion object {
        fun from(tblRow: String): NewPlayerSevenDayRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val pointRequire= TblTool.toInt(col[2])
		    val reward= TblTool.toIntList(col[3])
            return NewPlayerSevenDayRewardTbl(id,activityCode,pointRequire,reward)
        }
    }
}


data class NewPlayerSevenDayConfigTbl(val id:Int,val activityCode:Int,val pointItem:Int,val kind:String,val fundTime:List<String>,val title:String,val desc:String,val entrance:String,val theme:String) {
    companion object {
        fun from(tblRow: String): NewPlayerSevenDayConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val activityCode= TblTool.toInt(col[1])
		    val pointItem= TblTool.toInt(col[2])
		    val kind= TblTool.toString(col[3])
		    val fundTime= TblTool.toStringList(col[4])
		    val title= TblTool.toString(col[5])
		    val desc= TblTool.toString(col[6])
		    val entrance= TblTool.toString(col[7])
		    val theme= TblTool.toString(col[8])
            return NewPlayerSevenDayConfigTbl(id,activityCode,pointItem,kind,fundTime,title,desc,entrance,theme)
        }
    }
}


data class NewPlayerRisePackageTbl(val id:Int,val nextPackage:Int,val duration:Int,val reward:List<Int>,val packageId:Int,val basePurchaseCount:Int,val groupPerHour:Int,val price:Int) {
    companion object {
        fun from(tblRow: String): NewPlayerRisePackageTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val nextPackage= TblTool.toInt(col[1])
		    val duration= TblTool.toInt(col[2])
		    val reward= TblTool.toIntList(col[3])
		    val packageId= TblTool.toInt(col[4])
		    val basePurchaseCount= TblTool.toInt(col[5])
		    val groupPerHour= TblTool.toInt(col[6])
		    val price= TblTool.toInt(col[7])
            return NewPlayerRisePackageTbl(id,nextPackage,duration,reward,packageId,basePurchaseCount,groupPerHour,price)
        }
    }
}


data class FirstpackageTbl(val id:Int,val day:Int,val material:List<Int>,val coin:Int,val diamond:Int) {
    companion object {
        fun from(tblRow: String): FirstpackageTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val material= TblTool.toIntList(col[2])
		    val coin= TblTool.toInt(col[3])
		    val diamond= TblTool.toInt(col[4])
            return FirstpackageTbl(id,day,material,coin,diamond)
        }
    }
}


data class RaceEnemyTbl(val id:Int,val level:Int,val role:List<Int>,val negotiation:List<Int>) {
    companion object {
        fun from(tblRow: String): RaceEnemyTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val level= TblTool.toInt(col[1])
		    val role= TblTool.toIntList(col[2])
		    val negotiation= TblTool.toIntList(col[3])
            return RaceEnemyTbl(id,level,role,negotiation)
        }
    }
}


data class SeedTbl(val id:Int,val name:String,val quality:Int,val qualityWeight:List<Int>,val consume:List<Int>,val consumeCout:List<Int>,val growthTime:Int,val addQualityWeight:List<Int>,val plantSeedlingId:List<Int>,val costGold:Long,val img:String,val spine:String,val description:String,val acquisitionPath:String) {
    companion object {
        fun from(tblRow: String): SeedTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val quality= TblTool.toInt(col[2])
		    val qualityWeight= TblTool.toIntList(col[3])
		    val consume= TblTool.toIntList(col[4])
		    val consumeCout= TblTool.toIntList(col[5])
		    val growthTime= TblTool.toInt(col[6])
		    val addQualityWeight= TblTool.toIntList(col[7])
		    val plantSeedlingId= TblTool.toIntList(col[8])
		    val costGold= TblTool.toLong(col[9])
		    val img= TblTool.toString(col[10])
		    val spine= TblTool.toString(col[11])
		    val description= TblTool.toString(col[12])
		    val acquisitionPath= TblTool.toString(col[13])
            return SeedTbl(id,name,quality,qualityWeight,consume,consumeCout,growthTime,addQualityWeight,plantSeedlingId,costGold,img,spine,description,acquisitionPath)
        }
    }
}


data class PlantSeedlingTbl(val id:Int,val name:String,val quality:Int,val aptitudes:List<Int>,val yieldCount:List<Int>,val growthTime:List<Int>,val madeUpArticlesID:List<Int>,val img:String,val spine:String,val description:String) {
    companion object {
        fun from(tblRow: String): PlantSeedlingTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val quality= TblTool.toInt(col[2])
		    val aptitudes= TblTool.toIntList(col[3])
		    val yieldCount= TblTool.toIntList(col[4])
		    val growthTime= TblTool.toIntList(col[5])
		    val madeUpArticlesID= TblTool.toIntList(col[6])
		    val img= TblTool.toString(col[7])
		    val spine= TblTool.toString(col[8])
		    val description= TblTool.toString(col[9])
            return PlantSeedlingTbl(id,name,quality,aptitudes,yieldCount,growthTime,madeUpArticlesID,img,spine,description)
        }
    }
}


data class FlowerTbl(val id:Int,val name:String,val quality:Int,val flowerQualifications:List<Int>,val sellingPrice:List<Int>,val img:String,val spine:String,val description:String,val colour:Int) {
    companion object {
        fun from(tblRow: String): FlowerTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val quality= TblTool.toInt(col[2])
		    val flowerQualifications= TblTool.toIntList(col[3])
		    val sellingPrice= TblTool.toIntList(col[4])
		    val img= TblTool.toString(col[5])
		    val spine= TblTool.toString(col[6])
		    val description= TblTool.toString(col[7])
		    val colour= TblTool.toInt(col[8])
            return FlowerTbl(id,name,quality,flowerQualifications,sellingPrice,img,spine,description,colour)
        }
    }
}


data class PetEggsTbl(val id:Int,val name:String,val quality:Int,val qualityWeight:List<Int>,val consume:List<Int>,val consumeCout:List<Int>,val growthTime:Int,val addQualityWeight:List<Int>,val plantSeedlingId:List<Int>,val costGold:Long,val img:String,val spine:String,val description:String,val acquisitionPath:String) {
    companion object {
        fun from(tblRow: String): PetEggsTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val quality= TblTool.toInt(col[2])
		    val qualityWeight= TblTool.toIntList(col[3])
		    val consume= TblTool.toIntList(col[4])
		    val consumeCout= TblTool.toIntList(col[5])
		    val growthTime= TblTool.toInt(col[6])
		    val addQualityWeight= TblTool.toIntList(col[7])
		    val plantSeedlingId= TblTool.toIntList(col[8])
		    val costGold= TblTool.toLong(col[9])
		    val img= TblTool.toString(col[10])
		    val spine= TblTool.toString(col[11])
		    val description= TblTool.toString(col[12])
		    val acquisitionPath= TblTool.toString(col[13])
            return PetEggsTbl(id,name,quality,qualityWeight,consume,consumeCout,growthTime,addQualityWeight,plantSeedlingId,costGold,img,spine,description,acquisitionPath)
        }
    }
}


data class PetSeedlingTbl(val id:Int,val name:String,val quality:Int,val aptitudes:List<Int>,val yieldCount:List<Int>,val growthTime:List<Int>,val madeUpArticlesID:Int,val img:String,val spine:String,val description:String) {
    companion object {
        fun from(tblRow: String): PetSeedlingTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val quality= TblTool.toInt(col[2])
		    val aptitudes= TblTool.toIntList(col[3])
		    val yieldCount= TblTool.toIntList(col[4])
		    val growthTime= TblTool.toIntList(col[5])
		    val madeUpArticlesID= TblTool.toInt(col[6])
		    val img= TblTool.toString(col[7])
		    val spine= TblTool.toString(col[8])
		    val description= TblTool.toString(col[9])
            return PetSeedlingTbl(id,name,quality,aptitudes,yieldCount,growthTime,madeUpArticlesID,img,spine,description)
        }
    }
}


data class PetTbl(val id:Int,val name:String,val quality:Int,val sellingPrice:List<Int>,val skils:List<Int>,val skilsWeight:List<Int>,val hpRange:List<Int>,val atkRange:List<Int>,val img:String,val spine:String,val description:String) {
    companion object {
        fun from(tblRow: String): PetTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val quality= TblTool.toInt(col[2])
		    val sellingPrice= TblTool.toIntList(col[3])
		    val skils= TblTool.toIntList(col[4])
		    val skilsWeight= TblTool.toIntList(col[5])
		    val hpRange= TblTool.toIntList(col[6])
		    val atkRange= TblTool.toIntList(col[7])
		    val img= TblTool.toString(col[8])
		    val spine= TblTool.toString(col[9])
		    val description= TblTool.toString(col[10])
            return PetTbl(id,name,quality,sellingPrice,skils,skilsWeight,hpRange,atkRange,img,spine,description)
        }
    }
}


data class PlantUnlockTbl(val id:Int,val name:String,val icon:String,val prefab:String,val imgOffset:List<Int>,val area:List<Int>,val decorationCode:Int,val kind:Int,val precondition:Int,val unlicklv:Int,val unlickCondition:List<Long>,val buff:List<Int>,val buffText:List<String>,val description:String) {
    companion object {
        fun from(tblRow: String): PlantUnlockTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val icon= TblTool.toString(col[2])
		    val prefab= TblTool.toString(col[3])
		    val imgOffset= TblTool.toIntList(col[4])
		    val area= TblTool.toIntList(col[5])
		    val decorationCode= TblTool.toInt(col[6])
		    val kind= TblTool.toInt(col[7])
		    val precondition= TblTool.toInt(col[8])
		    val unlicklv= TblTool.toInt(col[9])
		    val unlickCondition= TblTool.toLongList(col[10])
		    val buff= TblTool.toIntList(col[11])
		    val buffText= TblTool.toStringList(col[12])
		    val description= TblTool.toString(col[13])
            return PlantUnlockTbl(id,name,icon,prefab,imgOffset,area,decorationCode,kind,precondition,unlicklv,unlickCondition,buff,buffText,description)
        }
    }
}


data class ManorShopTbl(val id:Int,val item:List<Int>,val limit:Int,val price:List<Int>,val lvCondition:Int) {
    companion object {
        fun from(tblRow: String): ManorShopTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val item= TblTool.toIntList(col[1])
		    val limit= TblTool.toInt(col[2])
		    val price= TblTool.toIntList(col[3])
		    val lvCondition= TblTool.toInt(col[4])
            return ManorShopTbl(id,item,limit,price,lvCondition)
        }
    }
}


data class ManorMakeFormulaTbl(val id:Int,val kind:Int,val allPurposeWeight:Int,val formulaCode:Int,val name:String,val quality:Int,val aptitudes:Int,val materialArr:List<Int>,val sellingPrice:List<Int>,val qualitySelling:Int,val skill:List<Int>,val skillWeight:List<Int>,val img:String,val description:String) {
    companion object {
        fun from(tblRow: String): ManorMakeFormulaTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val allPurposeWeight= TblTool.toInt(col[2])
		    val formulaCode= TblTool.toInt(col[3])
		    val name= TblTool.toString(col[4])
		    val quality= TblTool.toInt(col[5])
		    val aptitudes= TblTool.toInt(col[6])
		    val materialArr= TblTool.toIntList(col[7])
		    val sellingPrice= TblTool.toIntList(col[8])
		    val qualitySelling= TblTool.toInt(col[9])
		    val skill= TblTool.toIntList(col[10])
		    val skillWeight= TblTool.toIntList(col[11])
		    val img= TblTool.toString(col[12])
		    val description= TblTool.toString(col[13])
            return ManorMakeFormulaTbl(id,kind,allPurposeWeight,formulaCode,name,quality,aptitudes,materialArr,sellingPrice,qualitySelling,skill,skillWeight,img,description)
        }
    }
}


data class FlowerSkillTbl(val id:Int,val name:String,val img:String,val quality:Int,val buffType:List<Int>,val description:List<String>,val negotiation:Int) {
    companion object {
        fun from(tblRow: String): FlowerSkillTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val img= TblTool.toString(col[2])
		    val quality= TblTool.toInt(col[3])
		    val buffType= TblTool.toIntList(col[4])
		    val description= TblTool.toStringList(col[5])
		    val negotiation= TblTool.toInt(col[6])
            return FlowerSkillTbl(id,name,img,quality,buffType,description,negotiation)
        }
    }
}


data class PetSkillTbl(val id:Int,val name:String,val skillCode:Int,val petLevel:Int,val img:String,val aptitudesRequire:Int,val quality:Int,val buffType:List<Int>,val description:List<String>) {
    companion object {
        fun from(tblRow: String): PetSkillTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val skillCode= TblTool.toInt(col[2])
		    val petLevel= TblTool.toInt(col[3])
		    val img= TblTool.toString(col[4])
		    val aptitudesRequire= TblTool.toInt(col[5])
		    val quality= TblTool.toInt(col[6])
		    val buffType= TblTool.toIntList(col[7])
		    val description= TblTool.toStringList(col[8])
            return PetSkillTbl(id,name,skillCode,petLevel,img,aptitudesRequire,quality,buffType,description)
        }
    }
}


data class GreenHouseUnlockTbl(val id:Int,val kind:Int,val pre:Int,val index:Int,val cost:List<Long>,val unlockLv:Int) {
    companion object {
        fun from(tblRow: String): GreenHouseUnlockTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val kind= TblTool.toInt(col[1])
		    val pre= TblTool.toInt(col[2])
		    val index= TblTool.toInt(col[3])
		    val cost= TblTool.toLongList(col[4])
		    val unlockLv= TblTool.toInt(col[5])
            return GreenHouseUnlockTbl(id,kind,pre,index,cost,unlockLv)
        }
    }
}


data class PetRankUpTbl(val id:Int,val petId:Int,val rank:Int,val fixIdCost:List<Int>,val qualityCost:List<Int>,val hp:Int,val atk:Int) {
    companion object {
        fun from(tblRow: String): PetRankUpTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val petId= TblTool.toInt(col[1])
		    val rank= TblTool.toInt(col[2])
		    val fixIdCost= TblTool.toIntList(col[3])
		    val qualityCost= TblTool.toIntList(col[4])
		    val hp= TblTool.toInt(col[5])
		    val atk= TblTool.toInt(col[6])
            return PetRankUpTbl(id,petId,rank,fixIdCost,qualityCost,hp,atk)
        }
    }
}


data class MaterialTbl(val id:Int,val name:String,val image:String,val kind:Int,val quality:Int,val condition:List<Int>,val facilityLevel:List<Int>,val price:Int,val description:String,val descriptionX:String,val descriptionY:String,val employeeId:Int,val comp:List<Int>,val compReverse:List<Int>,val selectableReward:List<Int>) {
    companion object {
        fun from(tblRow: String): MaterialTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val name= TblTool.toString(col[1])
		    val image= TblTool.toString(col[2])
		    val kind= TblTool.toInt(col[3])
		    val quality= TblTool.toInt(col[4])
		    val condition= TblTool.toIntList(col[5])
		    val facilityLevel= TblTool.toIntList(col[6])
		    val price= TblTool.toInt(col[7])
		    val description= TblTool.toString(col[8])
		    val descriptionX= TblTool.toString(col[9])
		    val descriptionY= TblTool.toString(col[10])
		    val employeeId= TblTool.toInt(col[11])
		    val comp= TblTool.toIntList(col[12])
		    val compReverse= TblTool.toIntList(col[13])
		    val selectableReward= TblTool.toIntList(col[14])
            return MaterialTbl(id,name,image,kind,quality,condition,facilityLevel,price,description,descriptionX,descriptionY,employeeId,comp,compReverse,selectableReward)
        }
    }
}


data class AncientTreeLevelTbl(val id:Int,val period:Int,val rank:Int,val star:Int,val dewRequire:Int,val require:List<Int>,val reward:List<Int>,val selectableReward:List<Int>,val selectableCount:Int,val afkReward1:List<Int>,val afkReward2:List<Int>,val afkReward3:List<Int>,val waterCost:List<Int>,val waterReward:List<Int>) {
    companion object {
        fun from(tblRow: String): AncientTreeLevelTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val period= TblTool.toInt(col[1])
		    val rank= TblTool.toInt(col[2])
		    val star= TblTool.toInt(col[3])
		    val dewRequire= TblTool.toInt(col[4])
		    val require= TblTool.toIntList(col[5])
		    val reward= TblTool.toIntList(col[6])
		    val selectableReward= TblTool.toIntList(col[7])
		    val selectableCount= TblTool.toInt(col[8])
		    val afkReward1= TblTool.toIntList(col[9])
		    val afkReward2= TblTool.toIntList(col[10])
		    val afkReward3= TblTool.toIntList(col[11])
		    val waterCost= TblTool.toIntList(col[12])
		    val waterReward= TblTool.toIntList(col[13])
            return AncientTreeLevelTbl(id,period,rank,star,dewRequire,require,reward,selectableReward,selectableCount,afkReward1,afkReward2,afkReward3,waterCost,waterReward)
        }
    }
}


data class AncientTreePeriodTbl(val id:Int,val period:Int,val img:String,val name:String) {
    companion object {
        fun from(tblRow: String): AncientTreePeriodTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val period= TblTool.toInt(col[1])
		    val img= TblTool.toString(col[2])
		    val name= TblTool.toString(col[3])
            return AncientTreePeriodTbl(id,period,img,name)
        }
    }
}


data class PackRuleTbl(val id:Int,val tip:String,val ruleCode:Int,val triggerEvent:List<String>,val triggerPredicate:List<String>,val playerClass:List<Int>,val packageId:List<Int>,val duration:Int,val limit:Int,val group:Int,val entranceImg:String,val titleImg:String) {
    companion object {
        fun from(tblRow: String): PackRuleTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val tip= TblTool.toString(col[1])
		    val ruleCode= TblTool.toInt(col[2])
		    val triggerEvent= TblTool.toStringList(col[3])
		    val triggerPredicate= TblTool.toStringList(col[4])
		    val playerClass= TblTool.toIntList(col[5])
		    val packageId= TblTool.toIntList(col[6])
		    val duration= TblTool.toInt(col[7])
		    val limit= TblTool.toInt(col[8])
		    val group= TblTool.toInt(col[9])
		    val entranceImg= TblTool.toString(col[10])
		    val titleImg= TblTool.toString(col[11])
            return PackRuleTbl(id,tip,ruleCode,triggerEvent,triggerPredicate,playerClass,packageId,duration,limit,group,entranceImg,titleImg)
        }
    }
}


data class LevelPackageTbl(val id:Int,val packName:String,val missionLv:Int,val duration:Int,val reward:List<Long>,val packageId:Int,val showType:Int,val img:String,val price:Int) {
    companion object {
        fun from(tblRow: String): LevelPackageTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val packName= TblTool.toString(col[1])
		    val missionLv= TblTool.toInt(col[2])
		    val duration= TblTool.toInt(col[3])
		    val reward= TblTool.toLongList(col[4])
		    val packageId= TblTool.toInt(col[5])
		    val showType= TblTool.toInt(col[6])
		    val img= TblTool.toString(col[7])
		    val price= TblTool.toInt(col[8])
            return LevelPackageTbl(id,packName,missionLv,duration,reward,packageId,showType,img,price)
        }
    }
}


data class RuleTextTbl(val id:Int,val config:List<String>,val tip:String,val field:String) {
    companion object {
        fun from(tblRow: String): RuleTextTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val config= TblTool.toStringList(col[1])
		    val tip= TblTool.toString(col[2])
		    val field= TblTool.toString(col[3])
            return RuleTextTbl(id,config,tip,field)
        }
    }
}


data class NewPlayerPackageTbl(val id:Int,val packName:String,val reward:List<Int>,val packageId:Int,val compatibleMark:String,val showType:Int,val img:String) {
    companion object {
        fun from(tblRow: String): NewPlayerPackageTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val packName= TblTool.toString(col[1])
		    val reward= TblTool.toIntList(col[2])
		    val packageId= TblTool.toInt(col[3])
		    val compatibleMark= TblTool.toString(col[4])
		    val showType= TblTool.toInt(col[5])
		    val img= TblTool.toString(col[6])
            return NewPlayerPackageTbl(id,packName,reward,packageId,compatibleMark,showType,img)
        }
    }
}


data class FundtableTbl(val id:Int,val day:Int,val freeGet:List<Int>,val freeDiamond:Int,val freeCoin:Int,val topupGet:List<Int>,val topupDiamond:Int,val topupCoin:Int) {
    companion object {
        fun from(tblRow: String): FundtableTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val freeGet= TblTool.toIntList(col[2])
		    val freeDiamond= TblTool.toInt(col[3])
		    val freeCoin= TblTool.toInt(col[4])
		    val topupGet= TblTool.toIntList(col[5])
		    val topupDiamond= TblTool.toInt(col[6])
		    val topupCoin= TblTool.toInt(col[7])
            return FundtableTbl(id,day,freeGet,freeDiamond,freeCoin,topupGet,topupDiamond,topupCoin)
        }
    }
}


data class Fundtable2Tbl(val id:Int,val day:Int,val freeGet:List<Int>,val freeDiamond:Int,val freeCoin:Int,val topupGet:List<Int>,val topupDiamond:Int,val topupCoin:Int) {
    companion object {
        fun from(tblRow: String): Fundtable2Tbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val freeGet= TblTool.toIntList(col[2])
		    val freeDiamond= TblTool.toInt(col[3])
		    val freeCoin= TblTool.toInt(col[4])
		    val topupGet= TblTool.toIntList(col[5])
		    val topupDiamond= TblTool.toInt(col[6])
		    val topupCoin= TblTool.toInt(col[7])
            return Fundtable2Tbl(id,day,freeGet,freeDiamond,freeCoin,topupGet,topupDiamond,topupCoin)
        }
    }
}


data class NewYearFundTbl(val id:Int,val day:Int,val freeGet:List<Int>,val freeDiamond:Int,val freeCoin:Int,val topupGet:List<Int>,val topupDiamond:Int,val topupCoin:Int) {
    companion object {
        fun from(tblRow: String): NewYearFundTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val day= TblTool.toInt(col[1])
		    val freeGet= TblTool.toIntList(col[2])
		    val freeDiamond= TblTool.toInt(col[3])
		    val freeCoin= TblTool.toInt(col[4])
		    val topupGet= TblTool.toIntList(col[5])
		    val topupDiamond= TblTool.toInt(col[6])
		    val topupCoin= TblTool.toInt(col[7])
            return NewYearFundTbl(id,day,freeGet,freeDiamond,freeCoin,topupGet,topupDiamond,topupCoin)
        }
    }
}


data class FundRewardTbl(val id:Int,val fundCode:Int,val day:Int,val freeItem:List<Int>,val rechargeItem:List<Int>) {
    companion object {
        fun from(tblRow: String): FundRewardTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val fundCode= TblTool.toInt(col[1])
		    val day= TblTool.toInt(col[2])
		    val freeItem= TblTool.toIntList(col[3])
		    val rechargeItem= TblTool.toIntList(col[4])
            return FundRewardTbl(id,fundCode,day,freeItem,rechargeItem)
        }
    }
}


data class FundConfigTbl(val id:Int,val fundCode:Int,val kind:String,val packageId:Int,val valueTxt:String,val toggleImg:String,val fundName:String,val entranceImg:String,val imgs:List<String>,val fundTime:List<String>,val fundTimeStr:String) {
    companion object {
        fun from(tblRow: String): FundConfigTbl {
            val col = tblRow.split("	")
		    val id= TblTool.toInt(col[0])
		    val fundCode= TblTool.toInt(col[1])
		    val kind= TblTool.toString(col[2])
		    val packageId= TblTool.toInt(col[3])
		    val valueTxt= TblTool.toString(col[4])
		    val toggleImg= TblTool.toString(col[5])
		    val fundName= TblTool.toString(col[6])
		    val entranceImg= TblTool.toString(col[7])
		    val imgs= TblTool.toStringList(col[8])
		    val fundTime= TblTool.toStringList(col[9])
		    val fundTimeStr= TblTool.toString(col[10])
            return FundConfigTbl(id,fundCode,kind,packageId,valueTxt,toggleImg,fundName,entranceImg,imgs,fundTime,fundTimeStr)
        }
    }
}

 