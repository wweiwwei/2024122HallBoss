
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConfigPool {

	private datas:any = {};
	private dataLists:any = {};

	public loadTblByData(data: any) {
		const schemas: { name: string, fields: string[], types: string[] }[] = data.tableSchema;
		const temp1: any = {}
		const temp2: any = {}
		schemas.forEach(schema => {
			const tempObj: any = {};
			const tempList: any[] = [];
			const tableStr: string[] = data[schema.name].split("\n");
			tableStr.forEach(col => {
				const cells = col.split("\t");
				const tbl: any = {};
				cells.forEach((c, i) => {
					switch (schema.types[i]) {
						case "int":
						case "long":
						case "double":
							tbl[schema.fields[i]] = c === "?" ? -1 : Number(c);
							break;
						case "string":
							tbl[schema.fields[i]] = c === "?" ? "" : c;
							break;
						case "int[]":
						case "long[]":
						case "double[]":
							tbl[schema.fields[i]] = (() => {
								if (c === "?") return [];
								return c.split("|").map(x => Number(x));
							})();
							break;
						case "string[]":
							tbl[schema.fields[i]] = (() => {
								if (c === "?") return [];
								return c.split("|");
							})();
							break;
					}
				})
				tempObj[tbl.id] = tbl;
				tempList.push(tbl);
			})
			temp1[schema.name] = tempObj
			temp2[schema.name] = tempList
		})
		this.datas = temp1
		this.dataLists = temp2
	}

	getAreanaDailyRewardTblById(id:number):AreanaDailyRewardTbl{return this.datas["AreanaDailyRewardTbl"][id]}
	getAreanaDailyRewardTblList():AreanaDailyRewardTbl[]{return this.dataLists["AreanaDailyRewardTbl"]}
	getAllAreanaDailyRewardTbl():{[id:number]:AreanaDailyRewardTbl}{return this.datas["AreanaDailyRewardTbl"]}
	getAreanaRankRewardTblById(id:number):AreanaRankRewardTbl{return this.datas["AreanaRankRewardTbl"][id]}
	getAreanaRankRewardTblList():AreanaRankRewardTbl[]{return this.dataLists["AreanaRankRewardTbl"]}
	getAllAreanaRankRewardTbl():{[id:number]:AreanaRankRewardTbl}{return this.datas["AreanaRankRewardTbl"]}
	getAreanaShopTblById(id:number):AreanaShopTbl{return this.datas["AreanaShopTbl"][id]}
	getAreanaShopTblList():AreanaShopTbl[]{return this.dataLists["AreanaShopTbl"]}
	getAllAreanaShopTbl():{[id:number]:AreanaShopTbl}{return this.datas["AreanaShopTbl"]}
	getArenaPointRewardTblById(id:number):ArenaPointRewardTbl{return this.datas["ArenaPointRewardTbl"][id]}
	getArenaPointRewardTblList():ArenaPointRewardTbl[]{return this.dataLists["ArenaPointRewardTbl"]}
	getAllArenaPointRewardTbl():{[id:number]:ArenaPointRewardTbl}{return this.datas["ArenaPointRewardTbl"]}
	getArenaDailyPointRewardTblById(id:number):ArenaDailyPointRewardTbl{return this.datas["ArenaDailyPointRewardTbl"][id]}
	getArenaDailyPointRewardTblList():ArenaDailyPointRewardTbl[]{return this.dataLists["ArenaDailyPointRewardTbl"]}
	getAllArenaDailyPointRewardTbl():{[id:number]:ArenaDailyPointRewardTbl}{return this.datas["ArenaDailyPointRewardTbl"]}
	getPeakArenaRewardTblById(id:number):PeakArenaRewardTbl{return this.datas["PeakArenaRewardTbl"][id]}
	getPeakArenaRewardTblList():PeakArenaRewardTbl[]{return this.dataLists["PeakArenaRewardTbl"]}
	getAllPeakArenaRewardTbl():{[id:number]:PeakArenaRewardTbl}{return this.datas["PeakArenaRewardTbl"]}
	getBanquetLvRewardTblById(id:number):BanquetLvRewardTbl{return this.datas["BanquetLvRewardTbl"][id]}
	getBanquetLvRewardTblList():BanquetLvRewardTbl[]{return this.dataLists["BanquetLvRewardTbl"]}
	getAllBanquetLvRewardTbl():{[id:number]:BanquetLvRewardTbl}{return this.datas["BanquetLvRewardTbl"]}
	getBanquetRankRewardTblById(id:number):BanquetRankRewardTbl{return this.datas["BanquetRankRewardTbl"][id]}
	getBanquetRankRewardTblList():BanquetRankRewardTbl[]{return this.dataLists["BanquetRankRewardTbl"]}
	getAllBanquetRankRewardTbl():{[id:number]:BanquetRankRewardTbl}{return this.datas["BanquetRankRewardTbl"]}
	getBanquetShopTblById(id:number):BanquetShopTbl{return this.datas["BanquetShopTbl"][id]}
	getBanquetShopTblList():BanquetShopTbl[]{return this.dataLists["BanquetShopTbl"]}
	getAllBanquetShopTbl():{[id:number]:BanquetShopTbl}{return this.datas["BanquetShopTbl"]}
	getBanquetTaskTblById(id:number):BanquetTaskTbl{return this.datas["BanquetTaskTbl"][id]}
	getBanquetTaskTblList():BanquetTaskTbl[]{return this.dataLists["BanquetTaskTbl"]}
	getAllBanquetTaskTbl():{[id:number]:BanquetTaskTbl}{return this.datas["BanquetTaskTbl"]}
	getBattleSkillTblById(id:number):BattleSkillTbl{return this.datas["BattleSkillTbl"][id]}
	getBattleSkillTblList():BattleSkillTbl[]{return this.dataLists["BattleSkillTbl"]}
	getAllBattleSkillTbl():{[id:number]:BattleSkillTbl}{return this.datas["BattleSkillTbl"]}
	getBattlePassiveTblById(id:number):BattlePassiveTbl{return this.datas["BattlePassiveTbl"][id]}
	getBattlePassiveTblList():BattlePassiveTbl[]{return this.dataLists["BattlePassiveTbl"]}
	getAllBattlePassiveTbl():{[id:number]:BattlePassiveTbl}{return this.datas["BattlePassiveTbl"]}
	getBattleAddBuffTblById(id:number):BattleAddBuffTbl{return this.datas["BattleAddBuffTbl"][id]}
	getBattleAddBuffTblList():BattleAddBuffTbl[]{return this.dataLists["BattleAddBuffTbl"]}
	getAllBattleAddBuffTbl():{[id:number]:BattleAddBuffTbl}{return this.datas["BattleAddBuffTbl"]}
	getBattleRandomBuffTblById(id:number):BattleRandomBuffTbl{return this.datas["BattleRandomBuffTbl"][id]}
	getBattleRandomBuffTblList():BattleRandomBuffTbl[]{return this.dataLists["BattleRandomBuffTbl"]}
	getAllBattleRandomBuffTbl():{[id:number]:BattleRandomBuffTbl}{return this.datas["BattleRandomBuffTbl"]}
	getBattleRecoverTblById(id:number):BattleRecoverTbl{return this.datas["BattleRecoverTbl"][id]}
	getBattleRecoverTblList():BattleRecoverTbl[]{return this.dataLists["BattleRecoverTbl"]}
	getAllBattleRecoverTbl():{[id:number]:BattleRecoverTbl}{return this.datas["BattleRecoverTbl"]}
	getBattleDamageTblById(id:number):BattleDamageTbl{return this.datas["BattleDamageTbl"][id]}
	getBattleDamageTblList():BattleDamageTbl[]{return this.dataLists["BattleDamageTbl"]}
	getAllBattleDamageTbl():{[id:number]:BattleDamageTbl}{return this.datas["BattleDamageTbl"]}
	getBattleAddMarkTblById(id:number):BattleAddMarkTbl{return this.datas["BattleAddMarkTbl"][id]}
	getBattleAddMarkTblList():BattleAddMarkTbl[]{return this.dataLists["BattleAddMarkTbl"]}
	getAllBattleAddMarkTbl():{[id:number]:BattleAddMarkTbl}{return this.datas["BattleAddMarkTbl"]}
	getBattleAddStateTblById(id:number):BattleAddStateTbl{return this.datas["BattleAddStateTbl"][id]}
	getBattleAddStateTblList():BattleAddStateTbl[]{return this.dataLists["BattleAddStateTbl"]}
	getAllBattleAddStateTbl():{[id:number]:BattleAddStateTbl}{return this.datas["BattleAddStateTbl"]}
	getChallengeHangupTblById(id:number):ChallengeHangupTbl{return this.datas["ChallengeHangupTbl"][id]}
	getChallengeHangupTblList():ChallengeHangupTbl[]{return this.dataLists["ChallengeHangupTbl"]}
	getAllChallengeHangupTbl():{[id:number]:ChallengeHangupTbl}{return this.datas["ChallengeHangupTbl"]}
	getChargeTblById(id:number):ChargeTbl{return this.datas["ChargeTbl"][id]}
	getChargeTblList():ChargeTbl[]{return this.dataLists["ChargeTbl"]}
	getAllChargeTbl():{[id:number]:ChargeTbl}{return this.datas["ChargeTbl"]}
	getCollectionTblById(id:number):CollectionTbl{return this.datas["CollectionTbl"][id]}
	getCollectionTblList():CollectionTbl[]{return this.dataLists["CollectionTbl"]}
	getAllCollectionTbl():{[id:number]:CollectionTbl}{return this.datas["CollectionTbl"]}
	getCollectionBuffTblById(id:number):CollectionBuffTbl{return this.datas["CollectionBuffTbl"][id]}
	getCollectionBuffTblList():CollectionBuffTbl[]{return this.dataLists["CollectionBuffTbl"]}
	getAllCollectionBuffTbl():{[id:number]:CollectionBuffTbl}{return this.datas["CollectionBuffTbl"]}
	getCollectionExpTblById(id:number):CollectionExpTbl{return this.datas["CollectionExpTbl"][id]}
	getCollectionExpTblList():CollectionExpTbl[]{return this.dataLists["CollectionExpTbl"]}
	getAllCollectionExpTbl():{[id:number]:CollectionExpTbl}{return this.datas["CollectionExpTbl"]}
	getGameConfigTblById(id:number):GameConfigTbl{return this.datas["GameConfigTbl"][id]}
	getGameConfigTblList():GameConfigTbl[]{return this.dataLists["GameConfigTbl"]}
	getAllGameConfigTbl():{[id:number]:GameConfigTbl}{return this.datas["GameConfigTbl"]}
	getBuffConfigTblById(id:number):BuffConfigTbl{return this.datas["BuffConfigTbl"][id]}
	getBuffConfigTblList():BuffConfigTbl[]{return this.dataLists["BuffConfigTbl"]}
	getAllBuffConfigTbl():{[id:number]:BuffConfigTbl}{return this.datas["BuffConfigTbl"]}
	getCumulativeRechargeTblById(id:number):CumulativeRechargeTbl{return this.datas["CumulativeRechargeTbl"][id]}
	getCumulativeRechargeTblList():CumulativeRechargeTbl[]{return this.dataLists["CumulativeRechargeTbl"]}
	getAllCumulativeRechargeTbl():{[id:number]:CumulativeRechargeTbl}{return this.datas["CumulativeRechargeTbl"]}
	getActivityGatherTblById(id:number):ActivityGatherTbl{return this.datas["ActivityGatherTbl"][id]}
	getActivityGatherTblList():ActivityGatherTbl[]{return this.dataLists["ActivityGatherTbl"]}
	getAllActivityGatherTbl():{[id:number]:ActivityGatherTbl}{return this.datas["ActivityGatherTbl"]}
	getActivityGatherFreeTblById(id:number):ActivityGatherFreeTbl{return this.datas["ActivityGatherFreeTbl"][id]}
	getActivityGatherFreeTblList():ActivityGatherFreeTbl[]{return this.dataLists["ActivityGatherFreeTbl"]}
	getAllActivityGatherFreeTbl():{[id:number]:ActivityGatherFreeTbl}{return this.datas["ActivityGatherFreeTbl"]}
	getNewActivityTblById(id:number):NewActivityTbl{return this.datas["NewActivityTbl"][id]}
	getNewActivityTblList():NewActivityTbl[]{return this.dataLists["NewActivityTbl"]}
	getAllNewActivityTbl():{[id:number]:NewActivityTbl}{return this.datas["NewActivityTbl"]}
	getEmployeeTblById(id:number):EmployeeTbl{return this.datas["EmployeeTbl"][id]}
	getEmployeeTblList():EmployeeTbl[]{return this.dataLists["EmployeeTbl"]}
	getAllEmployeeTbl():{[id:number]:EmployeeTbl}{return this.datas["EmployeeTbl"]}
	getSkillsTblById(id:number):SkillsTbl{return this.datas["SkillsTbl"][id]}
	getSkillsTblList():SkillsTbl[]{return this.dataLists["SkillsTbl"]}
	getAllSkillsTbl():{[id:number]:SkillsTbl}{return this.datas["SkillsTbl"]}
	getEmployeeExpTblById(id:number):EmployeeExpTbl{return this.datas["EmployeeExpTbl"][id]}
	getEmployeeExpTblList():EmployeeExpTbl[]{return this.dataLists["EmployeeExpTbl"]}
	getAllEmployeeExpTbl():{[id:number]:EmployeeExpTbl}{return this.datas["EmployeeExpTbl"]}
	getEmployeePrefixTblById(id:number):EmployeePrefixTbl{return this.datas["EmployeePrefixTbl"][id]}
	getEmployeePrefixTblList():EmployeePrefixTbl[]{return this.dataLists["EmployeePrefixTbl"]}
	getAllEmployeePrefixTbl():{[id:number]:EmployeePrefixTbl}{return this.datas["EmployeePrefixTbl"]}
	getEmployeeFragTblById(id:number):EmployeeFragTbl{return this.datas["EmployeeFragTbl"][id]}
	getEmployeeFragTblList():EmployeeFragTbl[]{return this.dataLists["EmployeeFragTbl"]}
	getAllEmployeeFragTbl():{[id:number]:EmployeeFragTbl}{return this.datas["EmployeeFragTbl"]}
	getUpStarTblById(id:number):UpStarTbl{return this.datas["UpStarTbl"][id]}
	getUpStarTblList():UpStarTbl[]{return this.dataLists["UpStarTbl"]}
	getAllUpStarTbl():{[id:number]:UpStarTbl}{return this.datas["UpStarTbl"]}
	getStarBattleTblById(id:number):StarBattleTbl{return this.datas["StarBattleTbl"][id]}
	getStarBattleTblList():StarBattleTbl[]{return this.dataLists["StarBattleTbl"]}
	getAllStarBattleTbl():{[id:number]:StarBattleTbl}{return this.datas["StarBattleTbl"]}
	getEnemyBattleTblById(id:number):EnemyBattleTbl{return this.datas["EnemyBattleTbl"][id]}
	getEnemyBattleTblList():EnemyBattleTbl[]{return this.dataLists["EnemyBattleTbl"]}
	getAllEnemyBattleTbl():{[id:number]:EnemyBattleTbl}{return this.datas["EnemyBattleTbl"]}
	getEnemyShopTblById(id:number):EnemyShopTbl{return this.datas["EnemyShopTbl"][id]}
	getEnemyShopTblList():EnemyShopTbl[]{return this.dataLists["EnemyShopTbl"]}
	getAllEnemyShopTbl():{[id:number]:EnemyShopTbl}{return this.datas["EnemyShopTbl"]}
	getForceGuideTblById(id:number):ForceGuideTbl{return this.datas["ForceGuideTbl"][id]}
	getForceGuideTblList():ForceGuideTbl[]{return this.dataLists["ForceGuideTbl"]}
	getAllForceGuideTbl():{[id:number]:ForceGuideTbl}{return this.datas["ForceGuideTbl"]}
	getGlobalActivityGatherTblById(id:number):GlobalActivityGatherTbl{return this.datas["GlobalActivityGatherTbl"][id]}
	getGlobalActivityGatherTblList():GlobalActivityGatherTbl[]{return this.dataLists["GlobalActivityGatherTbl"]}
	getAllGlobalActivityGatherTbl():{[id:number]:GlobalActivityGatherTbl}{return this.datas["GlobalActivityGatherTbl"]}
	getIntegralRewardTblById(id:number):IntegralRewardTbl{return this.datas["IntegralRewardTbl"][id]}
	getIntegralRewardTblList():IntegralRewardTbl[]{return this.dataLists["IntegralRewardTbl"]}
	getAllIntegralRewardTbl():{[id:number]:IntegralRewardTbl}{return this.datas["IntegralRewardTbl"]}
	getIntegralTaskTblById(id:number):IntegralTaskTbl{return this.datas["IntegralTaskTbl"][id]}
	getIntegralTaskTblList():IntegralTaskTbl[]{return this.dataLists["IntegralTaskTbl"]}
	getAllIntegralTaskTbl():{[id:number]:IntegralTaskTbl}{return this.datas["IntegralTaskTbl"]}
	getIntegralChestTblById(id:number):IntegralChestTbl{return this.datas["IntegralChestTbl"][id]}
	getIntegralChestTblList():IntegralChestTbl[]{return this.dataLists["IntegralChestTbl"]}
	getAllIntegralChestTbl():{[id:number]:IntegralChestTbl}{return this.datas["IntegralChestTbl"]}
	getMaterialShopTblById(id:number):MaterialShopTbl{return this.datas["MaterialShopTbl"][id]}
	getMaterialShopTblList():MaterialShopTbl[]{return this.dataLists["MaterialShopTbl"]}
	getAllMaterialShopTbl():{[id:number]:MaterialShopTbl}{return this.datas["MaterialShopTbl"]}
	getMineRewardTblById(id:number):MineRewardTbl{return this.datas["MineRewardTbl"][id]}
	getMineRewardTblList():MineRewardTbl[]{return this.dataLists["MineRewardTbl"]}
	getAllMineRewardTbl():{[id:number]:MineRewardTbl}{return this.datas["MineRewardTbl"]}
	getMineMapAreaTblById(id:number):MineMapAreaTbl{return this.datas["MineMapAreaTbl"][id]}
	getMineMapAreaTblList():MineMapAreaTbl[]{return this.dataLists["MineMapAreaTbl"]}
	getAllMineMapAreaTbl():{[id:number]:MineMapAreaTbl}{return this.datas["MineMapAreaTbl"]}
	getMineBattleMapTblById(id:number):MineBattleMapTbl{return this.datas["MineBattleMapTbl"][id]}
	getMineBattleMapTblList():MineBattleMapTbl[]{return this.dataLists["MineBattleMapTbl"]}
	getAllMineBattleMapTbl():{[id:number]:MineBattleMapTbl}{return this.datas["MineBattleMapTbl"]}
	getMineMonsterTblById(id:number):MineMonsterTbl{return this.datas["MineMonsterTbl"][id]}
	getMineMonsterTblList():MineMonsterTbl[]{return this.dataLists["MineMonsterTbl"]}
	getAllMineMonsterTbl():{[id:number]:MineMonsterTbl}{return this.datas["MineMonsterTbl"]}
	getMineShopTblById(id:number):MineShopTbl{return this.datas["MineShopTbl"][id]}
	getMineShopTblList():MineShopTbl[]{return this.dataLists["MineShopTbl"]}
	getAllMineShopTbl():{[id:number]:MineShopTbl}{return this.datas["MineShopTbl"]}
	getAchievementMissionTblById(id:number):AchievementMissionTbl{return this.datas["AchievementMissionTbl"][id]}
	getAchievementMissionTblList():AchievementMissionTbl[]{return this.dataLists["AchievementMissionTbl"]}
	getAllAchievementMissionTbl():{[id:number]:AchievementMissionTbl}{return this.datas["AchievementMissionTbl"]}
	getSubAchievementMissionTblById(id:number):SubAchievementMissionTbl{return this.datas["SubAchievementMissionTbl"][id]}
	getSubAchievementMissionTblList():SubAchievementMissionTbl[]{return this.dataLists["SubAchievementMissionTbl"]}
	getAllSubAchievementMissionTbl():{[id:number]:SubAchievementMissionTbl}{return this.datas["SubAchievementMissionTbl"]}
	getMissionTblById(id:number):MissionTbl{return this.datas["MissionTbl"][id]}
	getMissionTblList():MissionTbl[]{return this.dataLists["MissionTbl"]}
	getAllMissionTbl():{[id:number]:MissionTbl}{return this.datas["MissionTbl"]}
	getMissionLvTblById(id:number):MissionLvTbl{return this.datas["MissionLvTbl"][id]}
	getMissionLvTblList():MissionLvTbl[]{return this.dataLists["MissionLvTbl"]}
	getAllMissionLvTbl():{[id:number]:MissionLvTbl}{return this.datas["MissionLvTbl"]}
	getDailyMissionTblById(id:number):DailyMissionTbl{return this.datas["DailyMissionTbl"][id]}
	getDailyMissionTblList():DailyMissionTbl[]{return this.dataLists["DailyMissionTbl"]}
	getAllDailyMissionTbl():{[id:number]:DailyMissionTbl}{return this.datas["DailyMissionTbl"]}
	getNewbieTaskTblById(id:number):NewbieTaskTbl{return this.datas["NewbieTaskTbl"][id]}
	getNewbieTaskTblList():NewbieTaskTbl[]{return this.dataLists["NewbieTaskTbl"]}
	getAllNewbieTaskTbl():{[id:number]:NewbieTaskTbl}{return this.datas["NewbieTaskTbl"]}
	getNewbieTaskAwardTblById(id:number):NewbieTaskAwardTbl{return this.datas["NewbieTaskAwardTbl"][id]}
	getNewbieTaskAwardTblList():NewbieTaskAwardTbl[]{return this.dataLists["NewbieTaskAwardTbl"]}
	getAllNewbieTaskAwardTbl():{[id:number]:NewbieTaskAwardTbl}{return this.datas["NewbieTaskAwardTbl"]}
	getBossOrderRewardTblById(id:number):BossOrderRewardTbl{return this.datas["BossOrderRewardTbl"][id]}
	getBossOrderRewardTblList():BossOrderRewardTbl[]{return this.dataLists["BossOrderRewardTbl"]}
	getAllBossOrderRewardTbl():{[id:number]:BossOrderRewardTbl}{return this.datas["BossOrderRewardTbl"]}
	getNewYearMissionTblById(id:number):NewYearMissionTbl{return this.datas["NewYearMissionTbl"][id]}
	getNewYearMissionTblList():NewYearMissionTbl[]{return this.dataLists["NewYearMissionTbl"]}
	getAllNewYearMissionTbl():{[id:number]:NewYearMissionTbl}{return this.datas["NewYearMissionTbl"]}
	getNewYearjigsawTblById(id:number):NewYearjigsawTbl{return this.datas["NewYearjigsawTbl"][id]}
	getNewYearjigsawTblList():NewYearjigsawTbl[]{return this.dataLists["NewYearjigsawTbl"]}
	getAllNewYearjigsawTbl():{[id:number]:NewYearjigsawTbl}{return this.datas["NewYearjigsawTbl"]}
	getJigsawPngTblById(id:number):JigsawPngTbl{return this.datas["JigsawPngTbl"][id]}
	getJigsawPngTblList():JigsawPngTbl[]{return this.dataLists["JigsawPngTbl"]}
	getAllJigsawPngTbl():{[id:number]:JigsawPngTbl}{return this.datas["JigsawPngTbl"]}
	getRaceMissionTblById(id:number):RaceMissionTbl{return this.datas["RaceMissionTbl"][id]}
	getRaceMissionTblList():RaceMissionTbl[]{return this.dataLists["RaceMissionTbl"]}
	getAllRaceMissionTbl():{[id:number]:RaceMissionTbl}{return this.datas["RaceMissionTbl"]}
	getRaceRankRewardTblById(id:number):RaceRankRewardTbl{return this.datas["RaceRankRewardTbl"][id]}
	getRaceRankRewardTblList():RaceRankRewardTbl[]{return this.dataLists["RaceRankRewardTbl"]}
	getAllRaceRankRewardTbl():{[id:number]:RaceRankRewardTbl}{return this.datas["RaceRankRewardTbl"]}
	getRaceShopTblById(id:number):RaceShopTbl{return this.datas["RaceShopTbl"][id]}
	getRaceShopTblList():RaceShopTbl[]{return this.dataLists["RaceShopTbl"]}
	getAllRaceShopTbl():{[id:number]:RaceShopTbl}{return this.datas["RaceShopTbl"]}
	getRaceCaveTblById(id:number):RaceCaveTbl{return this.datas["RaceCaveTbl"][id]}
	getRaceCaveTblList():RaceCaveTbl[]{return this.dataLists["RaceCaveTbl"]}
	getAllRaceCaveTbl():{[id:number]:RaceCaveTbl}{return this.datas["RaceCaveTbl"]}
	getRaceMonsterTblById(id:number):RaceMonsterTbl{return this.datas["RaceMonsterTbl"][id]}
	getRaceMonsterTblList():RaceMonsterTbl[]{return this.dataLists["RaceMonsterTbl"]}
	getAllRaceMonsterTbl():{[id:number]:RaceMonsterTbl}{return this.datas["RaceMonsterTbl"]}
	getRaceFacilityAttrTblById(id:number):RaceFacilityAttrTbl{return this.datas["RaceFacilityAttrTbl"][id]}
	getRaceFacilityAttrTblList():RaceFacilityAttrTbl[]{return this.dataLists["RaceFacilityAttrTbl"]}
	getAllRaceFacilityAttrTbl():{[id:number]:RaceFacilityAttrTbl}{return this.datas["RaceFacilityAttrTbl"]}
	getRaceFormulaAttrTblById(id:number):RaceFormulaAttrTbl{return this.datas["RaceFormulaAttrTbl"][id]}
	getRaceFormulaAttrTblList():RaceFormulaAttrTbl[]{return this.dataLists["RaceFormulaAttrTbl"]}
	getAllRaceFormulaAttrTbl():{[id:number]:RaceFormulaAttrTbl}{return this.datas["RaceFormulaAttrTbl"]}
	getRaceChallengeRankingTblById(id:number):RaceChallengeRankingTbl{return this.datas["RaceChallengeRankingTbl"][id]}
	getRaceChallengeRankingTblList():RaceChallengeRankingTbl[]{return this.dataLists["RaceChallengeRankingTbl"]}
	getAllRaceChallengeRankingTbl():{[id:number]:RaceChallengeRankingTbl}{return this.datas["RaceChallengeRankingTbl"]}
	getRaceTeamRewardTblById(id:number):RaceTeamRewardTbl{return this.datas["RaceTeamRewardTbl"][id]}
	getRaceTeamRewardTblList():RaceTeamRewardTbl[]{return this.dataLists["RaceTeamRewardTbl"]}
	getAllRaceTeamRewardTbl():{[id:number]:RaceTeamRewardTbl}{return this.datas["RaceTeamRewardTbl"]}
	getRadarConfigTblById(id:number):RadarConfigTbl{return this.datas["RadarConfigTbl"][id]}
	getRadarConfigTblList():RadarConfigTbl[]{return this.dataLists["RadarConfigTbl"]}
	getAllRadarConfigTbl():{[id:number]:RadarConfigTbl}{return this.datas["RadarConfigTbl"]}
	getRadarBattleTblById(id:number):RadarBattleTbl{return this.datas["RadarBattleTbl"][id]}
	getRadarBattleTblList():RadarBattleTbl[]{return this.dataLists["RadarBattleTbl"]}
	getAllRadarBattleTbl():{[id:number]:RadarBattleTbl}{return this.datas["RadarBattleTbl"]}
	getRadarDialogueTblById(id:number):RadarDialogueTbl{return this.datas["RadarDialogueTbl"][id]}
	getRadarDialogueTblList():RadarDialogueTbl[]{return this.dataLists["RadarDialogueTbl"]}
	getAllRadarDialogueTbl():{[id:number]:RadarDialogueTbl}{return this.datas["RadarDialogueTbl"]}
	getRadarDialogueRequireTblById(id:number):RadarDialogueRequireTbl{return this.datas["RadarDialogueRequireTbl"][id]}
	getRadarDialogueRequireTblList():RadarDialogueRequireTbl[]{return this.dataLists["RadarDialogueRequireTbl"]}
	getAllRadarDialogueRequireTbl():{[id:number]:RadarDialogueRequireTbl}{return this.datas["RadarDialogueRequireTbl"]}
	getRadarOrderTblById(id:number):RadarOrderTbl{return this.datas["RadarOrderTbl"][id]}
	getRadarOrderTblList():RadarOrderTbl[]{return this.dataLists["RadarOrderTbl"]}
	getAllRadarOrderTbl():{[id:number]:RadarOrderTbl}{return this.datas["RadarOrderTbl"]}
	getRadarOrderTextTblById(id:number):RadarOrderTextTbl{return this.datas["RadarOrderTextTbl"][id]}
	getRadarOrderTextTblList():RadarOrderTextTbl[]{return this.dataLists["RadarOrderTextTbl"]}
	getAllRadarOrderTextTbl():{[id:number]:RadarOrderTextTbl}{return this.datas["RadarOrderTextTbl"]}
	getRecruitMissionTblById(id:number):RecruitMissionTbl{return this.datas["RecruitMissionTbl"][id]}
	getRecruitMissionTblList():RecruitMissionTbl[]{return this.dataLists["RecruitMissionTbl"]}
	getAllRecruitMissionTbl():{[id:number]:RecruitMissionTbl}{return this.datas["RecruitMissionTbl"]}
	getReShopTblById(id:number):ReShopTbl{return this.datas["ReShopTbl"][id]}
	getReShopTblList():ReShopTbl[]{return this.dataLists["ReShopTbl"]}
	getAllReShopTbl():{[id:number]:ReShopTbl}{return this.datas["ReShopTbl"]}
	getRubbishRewardTblById(id:number):RubbishRewardTbl{return this.datas["RubbishRewardTbl"][id]}
	getRubbishRewardTblList():RubbishRewardTbl[]{return this.dataLists["RubbishRewardTbl"]}
	getAllRubbishRewardTbl():{[id:number]:RubbishRewardTbl}{return this.datas["RubbishRewardTbl"]}
	getSaleStationConfigTblById(id:number):SaleStationConfigTbl{return this.datas["SaleStationConfigTbl"][id]}
	getSaleStationConfigTblList():SaleStationConfigTbl[]{return this.dataLists["SaleStationConfigTbl"]}
	getAllSaleStationConfigTbl():{[id:number]:SaleStationConfigTbl}{return this.datas["SaleStationConfigTbl"]}
	getSaleStationBuffTblById(id:number):SaleStationBuffTbl{return this.datas["SaleStationBuffTbl"][id]}
	getSaleStationBuffTblList():SaleStationBuffTbl[]{return this.dataLists["SaleStationBuffTbl"]}
	getAllSaleStationBuffTbl():{[id:number]:SaleStationBuffTbl}{return this.datas["SaleStationBuffTbl"]}
	getSaleStationJobTblById(id:number):SaleStationJobTbl{return this.datas["SaleStationJobTbl"][id]}
	getSaleStationJobTblList():SaleStationJobTbl[]{return this.dataLists["SaleStationJobTbl"]}
	getAllSaleStationJobTbl():{[id:number]:SaleStationJobTbl}{return this.datas["SaleStationJobTbl"]}
	getSaleStationTechTblById(id:number):SaleStationTechTbl{return this.datas["SaleStationTechTbl"][id]}
	getSaleStationTechTblList():SaleStationTechTbl[]{return this.dataLists["SaleStationTechTbl"]}
	getAllSaleStationTechTbl():{[id:number]:SaleStationTechTbl}{return this.datas["SaleStationTechTbl"]}
	getSaleStationTechBuffTblById(id:number):SaleStationTechBuffTbl{return this.datas["SaleStationTechBuffTbl"][id]}
	getSaleStationTechBuffTblList():SaleStationTechBuffTbl[]{return this.dataLists["SaleStationTechBuffTbl"]}
	getAllSaleStationTechBuffTbl():{[id:number]:SaleStationTechBuffTbl}{return this.datas["SaleStationTechBuffTbl"]}
	getSaleStationComboTblById(id:number):SaleStationComboTbl{return this.datas["SaleStationComboTbl"][id]}
	getSaleStationComboTblList():SaleStationComboTbl[]{return this.dataLists["SaleStationComboTbl"]}
	getAllSaleStationComboTbl():{[id:number]:SaleStationComboTbl}{return this.datas["SaleStationComboTbl"]}
	getFacilityTblById(id:number):FacilityTbl{return this.datas["FacilityTbl"][id]}
	getFacilityTblList():FacilityTbl[]{return this.dataLists["FacilityTbl"]}
	getAllFacilityTbl():{[id:number]:FacilityTbl}{return this.datas["FacilityTbl"]}
	getFacilityAttrTblById(id:number):FacilityAttrTbl{return this.datas["FacilityAttrTbl"][id]}
	getFacilityAttrTblList():FacilityAttrTbl[]{return this.dataLists["FacilityAttrTbl"]}
	getAllFacilityAttrTbl():{[id:number]:FacilityAttrTbl}{return this.datas["FacilityAttrTbl"]}
	getFormulaAttrTblById(id:number):FormulaAttrTbl{return this.datas["FormulaAttrTbl"][id]}
	getFormulaAttrTblList():FormulaAttrTbl[]{return this.dataLists["FormulaAttrTbl"]}
	getAllFormulaAttrTbl():{[id:number]:FormulaAttrTbl}{return this.datas["FormulaAttrTbl"]}
	getEventMapTblById(id:number):EventMapTbl{return this.datas["EventMapTbl"][id]}
	getEventMapTblList():EventMapTbl[]{return this.dataLists["EventMapTbl"]}
	getAllEventMapTbl():{[id:number]:EventMapTbl}{return this.datas["EventMapTbl"]}
	getEventTblById(id:number):EventTbl{return this.datas["EventTbl"][id]}
	getEventTblList():EventTbl[]{return this.dataLists["EventTbl"]}
	getAllEventTbl():{[id:number]:EventTbl}{return this.datas["EventTbl"]}
	getSignInTblById(id:number):SignInTbl{return this.datas["SignInTbl"][id]}
	getSignInTblList():SignInTbl[]{return this.dataLists["SignInTbl"]}
	getAllSignInTbl():{[id:number]:SignInTbl}{return this.datas["SignInTbl"]}
	getStatueTblById(id:number):StatueTbl{return this.datas["StatueTbl"][id]}
	getStatueTblList():StatueTbl[]{return this.dataLists["StatueTbl"]}
	getAllStatueTbl():{[id:number]:StatueTbl}{return this.datas["StatueTbl"]}
	getStatueItemTblById(id:number):StatueItemTbl{return this.datas["StatueItemTbl"][id]}
	getStatueItemTblList():StatueItemTbl[]{return this.dataLists["StatueItemTbl"]}
	getAllStatueItemTbl():{[id:number]:StatueItemTbl}{return this.datas["StatueItemTbl"]}
	getStatueUpLevelTblById(id:number):StatueUpLevelTbl{return this.datas["StatueUpLevelTbl"][id]}
	getStatueUpLevelTblList():StatueUpLevelTbl[]{return this.dataLists["StatueUpLevelTbl"]}
	getAllStatueUpLevelTbl():{[id:number]:StatueUpLevelTbl}{return this.datas["StatueUpLevelTbl"]}
	getStatueQualityTblById(id:number):StatueQualityTbl{return this.datas["StatueQualityTbl"][id]}
	getStatueQualityTblList():StatueQualityTbl[]{return this.dataLists["StatueQualityTbl"]}
	getAllStatueQualityTbl():{[id:number]:StatueQualityTbl}{return this.datas["StatueQualityTbl"]}
	getEmployeeStatueSlotTblById(id:number):EmployeeStatueSlotTbl{return this.datas["EmployeeStatueSlotTbl"][id]}
	getEmployeeStatueSlotTblList():EmployeeStatueSlotTbl[]{return this.dataLists["EmployeeStatueSlotTbl"]}
	getAllEmployeeStatueSlotTbl():{[id:number]:EmployeeStatueSlotTbl}{return this.datas["EmployeeStatueSlotTbl"]}
	getSurmountTblById(id:number):SurmountTbl{return this.datas["SurmountTbl"][id]}
	getSurmountTblList():SurmountTbl[]{return this.dataLists["SurmountTbl"]}
	getAllSurmountTbl():{[id:number]:SurmountTbl}{return this.datas["SurmountTbl"]}
	getSurmountConsumeTblById(id:number):SurmountConsumeTbl{return this.datas["SurmountConsumeTbl"][id]}
	getSurmountConsumeTblList():SurmountConsumeTbl[]{return this.dataLists["SurmountConsumeTbl"]}
	getAllSurmountConsumeTbl():{[id:number]:SurmountConsumeTbl}{return this.datas["SurmountConsumeTbl"]}
	getSystemUnlockTblById(id:number):SystemUnlockTbl{return this.datas["SystemUnlockTbl"][id]}
	getSystemUnlockTblList():SystemUnlockTbl[]{return this.dataLists["SystemUnlockTbl"]}
	getAllSystemUnlockTbl():{[id:number]:SystemUnlockTbl}{return this.datas["SystemUnlockTbl"]}
	getTalentEffectTblById(id:number):TalentEffectTbl{return this.datas["TalentEffectTbl"][id]}
	getTalentEffectTblList():TalentEffectTbl[]{return this.dataLists["TalentEffectTbl"]}
	getAllTalentEffectTbl():{[id:number]:TalentEffectTbl}{return this.datas["TalentEffectTbl"]}
	getThiefRewardTblById(id:number):ThiefRewardTbl{return this.datas["ThiefRewardTbl"][id]}
	getThiefRewardTblList():ThiefRewardTbl[]{return this.dataLists["ThiefRewardTbl"]}
	getAllThiefRewardTbl():{[id:number]:ThiefRewardTbl}{return this.datas["ThiefRewardTbl"]}
	getTowerChallengeTblById(id:number):TowerChallengeTbl{return this.datas["TowerChallengeTbl"][id]}
	getTowerChallengeTblList():TowerChallengeTbl[]{return this.dataLists["TowerChallengeTbl"]}
	getAllTowerChallengeTbl():{[id:number]:TowerChallengeTbl}{return this.datas["TowerChallengeTbl"]}
	getTowerMonsterTblById(id:number):TowerMonsterTbl{return this.datas["TowerMonsterTbl"][id]}
	getTowerMonsterTblList():TowerMonsterTbl[]{return this.dataLists["TowerMonsterTbl"]}
	getAllTowerMonsterTbl():{[id:number]:TowerMonsterTbl}{return this.datas["TowerMonsterTbl"]}
	getTreasureChestTblById(id:number):TreasureChestTbl{return this.datas["TreasureChestTbl"][id]}
	getTreasureChestTblList():TreasureChestTbl[]{return this.dataLists["TreasureChestTbl"]}
	getAllTreasureChestTbl():{[id:number]:TreasureChestTbl}{return this.datas["TreasureChestTbl"]}
	getTreasureChestPointTblById(id:number):TreasureChestPointTbl{return this.datas["TreasureChestPointTbl"][id]}
	getTreasureChestPointTblList():TreasureChestPointTbl[]{return this.dataLists["TreasureChestPointTbl"]}
	getAllTreasureChestPointTbl():{[id:number]:TreasureChestPointTbl}{return this.datas["TreasureChestPointTbl"]}
	getVideoRewardTblById(id:number):VideoRewardTbl{return this.datas["VideoRewardTbl"][id]}
	getVideoRewardTblList():VideoRewardTbl[]{return this.dataLists["VideoRewardTbl"]}
	getAllVideoRewardTbl():{[id:number]:VideoRewardTbl}{return this.datas["VideoRewardTbl"]}
	getWarOrderTblById(id:number):WarOrderTbl{return this.datas["WarOrderTbl"][id]}
	getWarOrderTblList():WarOrderTbl[]{return this.dataLists["WarOrderTbl"]}
	getAllWarOrderTbl():{[id:number]:WarOrderTbl}{return this.datas["WarOrderTbl"]}
	getWarOrderConfigTblById(id:number):WarOrderConfigTbl{return this.datas["WarOrderConfigTbl"][id]}
	getWarOrderConfigTblList():WarOrderConfigTbl[]{return this.dataLists["WarOrderConfigTbl"]}
	getAllWarOrderConfigTbl():{[id:number]:WarOrderConfigTbl}{return this.datas["WarOrderConfigTbl"]}
	getYearBeastTblById(id:number):YearBeastTbl{return this.datas["YearBeastTbl"][id]}
	getYearBeastTblList():YearBeastTbl[]{return this.dataLists["YearBeastTbl"]}
	getAllYearBeastTbl():{[id:number]:YearBeastTbl}{return this.datas["YearBeastTbl"]}
	getYearMonsterTblById(id:number):YearMonsterTbl{return this.datas["YearMonsterTbl"][id]}
	getYearMonsterTblList():YearMonsterTbl[]{return this.dataLists["YearMonsterTbl"]}
	getAllYearMonsterTbl():{[id:number]:YearMonsterTbl}{return this.datas["YearMonsterTbl"]}
	getPeakArenaShopTblById(id:number):PeakArenaShopTbl{return this.datas["PeakArenaShopTbl"][id]}
	getPeakArenaShopTblList():PeakArenaShopTbl[]{return this.dataLists["PeakArenaShopTbl"]}
	getAllPeakArenaShopTbl():{[id:number]:PeakArenaShopTbl}{return this.datas["PeakArenaShopTbl"]}
	getExchangeTaskTblById(id:number):ExchangeTaskTbl{return this.datas["ExchangeTaskTbl"][id]}
	getExchangeTaskTblList():ExchangeTaskTbl[]{return this.dataLists["ExchangeTaskTbl"]}
	getAllExchangeTaskTbl():{[id:number]:ExchangeTaskTbl}{return this.datas["ExchangeTaskTbl"]}
	getExchangeShopTblById(id:number):ExchangeShopTbl{return this.datas["ExchangeShopTbl"][id]}
	getExchangeShopTblList():ExchangeShopTbl[]{return this.dataLists["ExchangeShopTbl"]}
	getAllExchangeShopTbl():{[id:number]:ExchangeShopTbl}{return this.datas["ExchangeShopTbl"]}
	getBattleMapTblById(id:number):BattleMapTbl{return this.datas["BattleMapTbl"][id]}
	getBattleMapTblList():BattleMapTbl[]{return this.dataLists["BattleMapTbl"]}
	getAllBattleMapTbl():{[id:number]:BattleMapTbl}{return this.datas["BattleMapTbl"]}
	getMonsterTblById(id:number):MonsterTbl{return this.datas["MonsterTbl"][id]}
	getMonsterTblList():MonsterTbl[]{return this.dataLists["MonsterTbl"]}
	getAllMonsterTbl():{[id:number]:MonsterTbl}{return this.datas["MonsterTbl"]}
	getChallengePassMapTblById(id:number):ChallengePassMapTbl{return this.datas["ChallengePassMapTbl"][id]}
	getChallengePassMapTblList():ChallengePassMapTbl[]{return this.dataLists["ChallengePassMapTbl"]}
	getAllChallengePassMapTbl():{[id:number]:ChallengePassMapTbl}{return this.datas["ChallengePassMapTbl"]}
	getChallengePassInfoTblById(id:number):ChallengePassInfoTbl{return this.datas["ChallengePassInfoTbl"][id]}
	getChallengePassInfoTblList():ChallengePassInfoTbl[]{return this.dataLists["ChallengePassInfoTbl"]}
	getAllChallengePassInfoTbl():{[id:number]:ChallengePassInfoTbl}{return this.datas["ChallengePassInfoTbl"]}
	getChallengePassMonsterTblById(id:number):ChallengePassMonsterTbl{return this.datas["ChallengePassMonsterTbl"][id]}
	getChallengePassMonsterTblList():ChallengePassMonsterTbl[]{return this.dataLists["ChallengePassMonsterTbl"]}
	getAllChallengePassMonsterTbl():{[id:number]:ChallengePassMonsterTbl}{return this.datas["ChallengePassMonsterTbl"]}
	getNewsTblById(id:number):NewsTbl{return this.datas["NewsTbl"][id]}
	getNewsTblList():NewsTbl[]{return this.dataLists["NewsTbl"]}
	getAllNewsTbl():{[id:number]:NewsTbl}{return this.datas["NewsTbl"]}
	getDialogueTblById(id:number):DialogueTbl{return this.datas["DialogueTbl"][id]}
	getDialogueTblList():DialogueTbl[]{return this.dataLists["DialogueTbl"]}
	getAllDialogueTbl():{[id:number]:DialogueTbl}{return this.datas["DialogueTbl"]}
	getMiniGameAwardTblById(id:number):MiniGameAwardTbl{return this.datas["MiniGameAwardTbl"][id]}
	getMiniGameAwardTblList():MiniGameAwardTbl[]{return this.dataLists["MiniGameAwardTbl"]}
	getAllMiniGameAwardTbl():{[id:number]:MiniGameAwardTbl}{return this.datas["MiniGameAwardTbl"]}
	getEmployeePropertyEffectTblById(id:number):EmployeePropertyEffectTbl{return this.datas["EmployeePropertyEffectTbl"][id]}
	getEmployeePropertyEffectTblList():EmployeePropertyEffectTbl[]{return this.dataLists["EmployeePropertyEffectTbl"]}
	getAllEmployeePropertyEffectTbl():{[id:number]:EmployeePropertyEffectTbl}{return this.datas["EmployeePropertyEffectTbl"]}
	getLuckySpinTblById(id:number):LuckySpinTbl{return this.datas["LuckySpinTbl"][id]}
	getLuckySpinTblList():LuckySpinTbl[]{return this.dataLists["LuckySpinTbl"]}
	getAllLuckySpinTbl():{[id:number]:LuckySpinTbl}{return this.datas["LuckySpinTbl"]}
	getLuckySpinshopTblById(id:number):LuckySpinshopTbl{return this.datas["LuckySpinshopTbl"][id]}
	getLuckySpinshopTblList():LuckySpinshopTbl[]{return this.dataLists["LuckySpinshopTbl"]}
	getAllLuckySpinshopTbl():{[id:number]:LuckySpinshopTbl}{return this.datas["LuckySpinshopTbl"]}
	getRecruitActivityRewardTblById(id:number):RecruitActivityRewardTbl{return this.datas["RecruitActivityRewardTbl"][id]}
	getRecruitActivityRewardTblList():RecruitActivityRewardTbl[]{return this.dataLists["RecruitActivityRewardTbl"]}
	getAllRecruitActivityRewardTbl():{[id:number]:RecruitActivityRewardTbl}{return this.datas["RecruitActivityRewardTbl"]}
	getRecruitActivityConfigTblById(id:number):RecruitActivityConfigTbl{return this.datas["RecruitActivityConfigTbl"][id]}
	getRecruitActivityConfigTblList():RecruitActivityConfigTbl[]{return this.dataLists["RecruitActivityConfigTbl"]}
	getAllRecruitActivityConfigTbl():{[id:number]:RecruitActivityConfigTbl}{return this.datas["RecruitActivityConfigTbl"]}
	getNewPlayerSevenDayMissionTblById(id:number):NewPlayerSevenDayMissionTbl{return this.datas["NewPlayerSevenDayMissionTbl"][id]}
	getNewPlayerSevenDayMissionTblList():NewPlayerSevenDayMissionTbl[]{return this.dataLists["NewPlayerSevenDayMissionTbl"]}
	getAllNewPlayerSevenDayMissionTbl():{[id:number]:NewPlayerSevenDayMissionTbl}{return this.datas["NewPlayerSevenDayMissionTbl"]}
	getNewPlayerSevenDayRewardTblById(id:number):NewPlayerSevenDayRewardTbl{return this.datas["NewPlayerSevenDayRewardTbl"][id]}
	getNewPlayerSevenDayRewardTblList():NewPlayerSevenDayRewardTbl[]{return this.dataLists["NewPlayerSevenDayRewardTbl"]}
	getAllNewPlayerSevenDayRewardTbl():{[id:number]:NewPlayerSevenDayRewardTbl}{return this.datas["NewPlayerSevenDayRewardTbl"]}
	getNewPlayerSevenDayConfigTblById(id:number):NewPlayerSevenDayConfigTbl{return this.datas["NewPlayerSevenDayConfigTbl"][id]}
	getNewPlayerSevenDayConfigTblList():NewPlayerSevenDayConfigTbl[]{return this.dataLists["NewPlayerSevenDayConfigTbl"]}
	getAllNewPlayerSevenDayConfigTbl():{[id:number]:NewPlayerSevenDayConfigTbl}{return this.datas["NewPlayerSevenDayConfigTbl"]}
	getNewPlayerRisePackageTblById(id:number):NewPlayerRisePackageTbl{return this.datas["NewPlayerRisePackageTbl"][id]}
	getNewPlayerRisePackageTblList():NewPlayerRisePackageTbl[]{return this.dataLists["NewPlayerRisePackageTbl"]}
	getAllNewPlayerRisePackageTbl():{[id:number]:NewPlayerRisePackageTbl}{return this.datas["NewPlayerRisePackageTbl"]}
	getFirstpackageTblById(id:number):FirstpackageTbl{return this.datas["FirstpackageTbl"][id]}
	getFirstpackageTblList():FirstpackageTbl[]{return this.dataLists["FirstpackageTbl"]}
	getAllFirstpackageTbl():{[id:number]:FirstpackageTbl}{return this.datas["FirstpackageTbl"]}
	getRaceEnemyTblById(id:number):RaceEnemyTbl{return this.datas["RaceEnemyTbl"][id]}
	getRaceEnemyTblList():RaceEnemyTbl[]{return this.dataLists["RaceEnemyTbl"]}
	getAllRaceEnemyTbl():{[id:number]:RaceEnemyTbl}{return this.datas["RaceEnemyTbl"]}
	getSeedTblById(id:number):SeedTbl{return this.datas["SeedTbl"][id]}
	getSeedTblList():SeedTbl[]{return this.dataLists["SeedTbl"]}
	getAllSeedTbl():{[id:number]:SeedTbl}{return this.datas["SeedTbl"]}
	getPlantSeedlingTblById(id:number):PlantSeedlingTbl{return this.datas["PlantSeedlingTbl"][id]}
	getPlantSeedlingTblList():PlantSeedlingTbl[]{return this.dataLists["PlantSeedlingTbl"]}
	getAllPlantSeedlingTbl():{[id:number]:PlantSeedlingTbl}{return this.datas["PlantSeedlingTbl"]}
	getFlowerTblById(id:number):FlowerTbl{return this.datas["FlowerTbl"][id]}
	getFlowerTblList():FlowerTbl[]{return this.dataLists["FlowerTbl"]}
	getAllFlowerTbl():{[id:number]:FlowerTbl}{return this.datas["FlowerTbl"]}
	getPetEggsTblById(id:number):PetEggsTbl{return this.datas["PetEggsTbl"][id]}
	getPetEggsTblList():PetEggsTbl[]{return this.dataLists["PetEggsTbl"]}
	getAllPetEggsTbl():{[id:number]:PetEggsTbl}{return this.datas["PetEggsTbl"]}
	getPetSeedlingTblById(id:number):PetSeedlingTbl{return this.datas["PetSeedlingTbl"][id]}
	getPetSeedlingTblList():PetSeedlingTbl[]{return this.dataLists["PetSeedlingTbl"]}
	getAllPetSeedlingTbl():{[id:number]:PetSeedlingTbl}{return this.datas["PetSeedlingTbl"]}
	getPetTblById(id:number):PetTbl{return this.datas["PetTbl"][id]}
	getPetTblList():PetTbl[]{return this.dataLists["PetTbl"]}
	getAllPetTbl():{[id:number]:PetTbl}{return this.datas["PetTbl"]}
	getPlantUnlockTblById(id:number):PlantUnlockTbl{return this.datas["PlantUnlockTbl"][id]}
	getPlantUnlockTblList():PlantUnlockTbl[]{return this.dataLists["PlantUnlockTbl"]}
	getAllPlantUnlockTbl():{[id:number]:PlantUnlockTbl}{return this.datas["PlantUnlockTbl"]}
	getManorShopTblById(id:number):ManorShopTbl{return this.datas["ManorShopTbl"][id]}
	getManorShopTblList():ManorShopTbl[]{return this.dataLists["ManorShopTbl"]}
	getAllManorShopTbl():{[id:number]:ManorShopTbl}{return this.datas["ManorShopTbl"]}
	getManorMakeFormulaTblById(id:number):ManorMakeFormulaTbl{return this.datas["ManorMakeFormulaTbl"][id]}
	getManorMakeFormulaTblList():ManorMakeFormulaTbl[]{return this.dataLists["ManorMakeFormulaTbl"]}
	getAllManorMakeFormulaTbl():{[id:number]:ManorMakeFormulaTbl}{return this.datas["ManorMakeFormulaTbl"]}
	getFlowerSkillTblById(id:number):FlowerSkillTbl{return this.datas["FlowerSkillTbl"][id]}
	getFlowerSkillTblList():FlowerSkillTbl[]{return this.dataLists["FlowerSkillTbl"]}
	getAllFlowerSkillTbl():{[id:number]:FlowerSkillTbl}{return this.datas["FlowerSkillTbl"]}
	getPetSkillTblById(id:number):PetSkillTbl{return this.datas["PetSkillTbl"][id]}
	getPetSkillTblList():PetSkillTbl[]{return this.dataLists["PetSkillTbl"]}
	getAllPetSkillTbl():{[id:number]:PetSkillTbl}{return this.datas["PetSkillTbl"]}
	getGreenHouseUnlockTblById(id:number):GreenHouseUnlockTbl{return this.datas["GreenHouseUnlockTbl"][id]}
	getGreenHouseUnlockTblList():GreenHouseUnlockTbl[]{return this.dataLists["GreenHouseUnlockTbl"]}
	getAllGreenHouseUnlockTbl():{[id:number]:GreenHouseUnlockTbl}{return this.datas["GreenHouseUnlockTbl"]}
	getPetRankUpTblById(id:number):PetRankUpTbl{return this.datas["PetRankUpTbl"][id]}
	getPetRankUpTblList():PetRankUpTbl[]{return this.dataLists["PetRankUpTbl"]}
	getAllPetRankUpTbl():{[id:number]:PetRankUpTbl}{return this.datas["PetRankUpTbl"]}
	getMaterialTblById(id:number):MaterialTbl{return this.datas["MaterialTbl"][id]}
	getMaterialTblList():MaterialTbl[]{return this.dataLists["MaterialTbl"]}
	getAllMaterialTbl():{[id:number]:MaterialTbl}{return this.datas["MaterialTbl"]}
	getAncientTreeLevelTblById(id:number):AncientTreeLevelTbl{return this.datas["AncientTreeLevelTbl"][id]}
	getAncientTreeLevelTblList():AncientTreeLevelTbl[]{return this.dataLists["AncientTreeLevelTbl"]}
	getAllAncientTreeLevelTbl():{[id:number]:AncientTreeLevelTbl}{return this.datas["AncientTreeLevelTbl"]}
	getAncientTreePeriodTblById(id:number):AncientTreePeriodTbl{return this.datas["AncientTreePeriodTbl"][id]}
	getAncientTreePeriodTblList():AncientTreePeriodTbl[]{return this.dataLists["AncientTreePeriodTbl"]}
	getAllAncientTreePeriodTbl():{[id:number]:AncientTreePeriodTbl}{return this.datas["AncientTreePeriodTbl"]}
	getPackRuleTblById(id:number):PackRuleTbl{return this.datas["PackRuleTbl"][id]}
	getPackRuleTblList():PackRuleTbl[]{return this.dataLists["PackRuleTbl"]}
	getAllPackRuleTbl():{[id:number]:PackRuleTbl}{return this.datas["PackRuleTbl"]}
	getLevelPackageTblById(id:number):LevelPackageTbl{return this.datas["LevelPackageTbl"][id]}
	getLevelPackageTblList():LevelPackageTbl[]{return this.dataLists["LevelPackageTbl"]}
	getAllLevelPackageTbl():{[id:number]:LevelPackageTbl}{return this.datas["LevelPackageTbl"]}
	getRuleTextTblById(id:number):RuleTextTbl{return this.datas["RuleTextTbl"][id]}
	getRuleTextTblList():RuleTextTbl[]{return this.dataLists["RuleTextTbl"]}
	getAllRuleTextTbl():{[id:number]:RuleTextTbl}{return this.datas["RuleTextTbl"]}
	getNewPlayerPackageTblById(id:number):NewPlayerPackageTbl{return this.datas["NewPlayerPackageTbl"][id]}
	getNewPlayerPackageTblList():NewPlayerPackageTbl[]{return this.dataLists["NewPlayerPackageTbl"]}
	getAllNewPlayerPackageTbl():{[id:number]:NewPlayerPackageTbl}{return this.datas["NewPlayerPackageTbl"]}
	getFundtableTblById(id:number):FundtableTbl{return this.datas["FundtableTbl"][id]}
	getFundtableTblList():FundtableTbl[]{return this.dataLists["FundtableTbl"]}
	getAllFundtableTbl():{[id:number]:FundtableTbl}{return this.datas["FundtableTbl"]}
	getFundtable2TblById(id:number):Fundtable2Tbl{return this.datas["Fundtable2Tbl"][id]}
	getFundtable2TblList():Fundtable2Tbl[]{return this.dataLists["Fundtable2Tbl"]}
	getAllFundtable2Tbl():{[id:number]:Fundtable2Tbl}{return this.datas["Fundtable2Tbl"]}
	getNewYearFundTblById(id:number):NewYearFundTbl{return this.datas["NewYearFundTbl"][id]}
	getNewYearFundTblList():NewYearFundTbl[]{return this.dataLists["NewYearFundTbl"]}
	getAllNewYearFundTbl():{[id:number]:NewYearFundTbl}{return this.datas["NewYearFundTbl"]}
	getFundRewardTblById(id:number):FundRewardTbl{return this.datas["FundRewardTbl"][id]}
	getFundRewardTblList():FundRewardTbl[]{return this.dataLists["FundRewardTbl"]}
	getAllFundRewardTbl():{[id:number]:FundRewardTbl}{return this.datas["FundRewardTbl"]}
	getFundConfigTblById(id:number):FundConfigTbl{return this.datas["FundConfigTbl"][id]}
	getFundConfigTblList():FundConfigTbl[]{return this.dataLists["FundConfigTbl"]}
	getAllFundConfigTbl():{[id:number]:FundConfigTbl}{return this.datas["FundConfigTbl"]}

}

export type AreanaDailyRewardTbl = {
	/**ID*/ readonly id: number;
	/**排名范围*/ readonly rank: number[];
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type AreanaRankRewardTbl = {
	/**ID*/ readonly id: number;
	/**排名范围*/ readonly rank: number[];
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type AreanaShopTbl = {
	/**ID*/ readonly id: number;
	/**物品类型*/ readonly kind: number;
	/**物品ID*/ readonly rewardId: number;
	/**物品数量*/ readonly count: number;
	/**每日可兑换次数*/ readonly limit: number;
	/**单价（竞速币）*/ readonly price: number;
	/**开启条件（称号等级）*/ readonly condition: number;
	/**消耗ID*/ readonly costId: number;
	/**单个价值*/ readonly coin: number;
}
export type ArenaPointRewardTbl = {
	/**ID*/ readonly id: number;
	/**分数范围*/ readonly point: number[];
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type ArenaDailyPointRewardTbl = {
	/**ID*/ readonly id: number;
	/**分数范围*/ readonly point: number[];
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type PeakArenaRewardTbl = {
	/**ID*/ readonly id: number;
	/**赛季*/ readonly season: number;
	/**获胜次数*/ readonly win: number;
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type BanquetLvRewardTbl = {
	/**ID*/ readonly id: number;
	/**等级*/ readonly lv: number;
	/**到达等级所需经验*/ readonly exp: number;
	/**奖励*/ readonly reward: number[];
	/**不同等级下的图片*/ readonly img: string;
}
export type BanquetRankRewardTbl = {
	/**ID*/ readonly id: number;
	/**排名区间*/ readonly point: number[];
	/**奖励*/ readonly reward: number[];
}
export type BanquetShopTbl = {
	/**ID*/ readonly id: number;
	/**商店类型*/ readonly shopType: number;
	/**材料ID|数量*/ readonly materiai: number[];
	/**解锁条件*/ readonly unlock: number;
	/**积分消耗*/ readonly integral: number;
	/**钻石消耗*/ readonly diamond: number;
	/**粉钻消耗*/ readonly pinkDiamond: number;
	/**活动期间限购次数*/ readonly limit: number;
	/**不会用到的提示*/ readonly tip: string;
}
export type BanquetTaskTbl = {
	/**Id*/ readonly id: number;
	/**天数*/ readonly day: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述备注*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**活动道具*/ readonly score: number;
}
export type BattleSkillTbl = {
	/**ID*/ readonly id: number;
	/**备注，本字段游戏逻辑不读取*/ readonly tip: string;
	/**触发事件类型*/ readonly triggerEvent: string[];
	/**触发条件*/ readonly triggerPredicate: string;
	/**技能目标*/ readonly targetSelect: string;
	/**技能效果*/ readonly skillEffect: string[];
}
export type BattlePassiveTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**加成属性*/ readonly property: string;
	/**数值（可用公式）*/ readonly value: string;
}
export type BattleAddBuffTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**加成属性*/ readonly property: string;
	/**数值（可用公式）*/ readonly value: string;
	/**过期方式*/ readonly expireType: string;
	/**过期事件目标*/ readonly expireEventTarget: string;
	/**过期事件类型*/ readonly expireEvent: string;
	/**过期回合数*/ readonly expireRound: number;
	/**最大叠加层数*/ readonly maxLayer: number;
	/**免疫驱散*/ readonly dispelImmune: number;
}
export type BattleRandomBuffTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**独立判定概率*/ readonly probalility: number;
	/**过期方式*/ readonly expireType: string;
	/**过期事件目标*/ readonly expireEventTarget: string;
	/**过期事件类型*/ readonly expireEvent: string;
	/**过期回合数*/ readonly expireRound: number;
	/**最大叠加层数*/ readonly maxLayer: number;
	/**免疫驱散*/ readonly dispelImmune: number;
	/**buff池*/ readonly buff: string[];
}
export type BattleRecoverTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**数值（可用公式）*/ readonly value: string;
}
export type BattleDamageTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**伤害类型*/ readonly emitEvent: string;
	/**数值（可用公式）*/ readonly value: string;
	/**豁免配置*/ readonly exempt: string;
}
export type BattleAddMarkTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**标记效果触发事件*/ readonly triggerEvent: string[];
	/**标记效果触发条件*/ readonly triggerPredicate: string;
	/**标记效果目标*/ readonly effectTarget: string;
	/**标记效果*/ readonly skillEffect: string[];
	/**过期方式*/ readonly expireType: string;
	/**过期事件目标*/ readonly expireEventTarget: string;
	/**过期事件类型*/ readonly expireEvent: string;
	/**过期回合数*/ readonly expireRound: number;
	/**免疫驱散*/ readonly dispelImmune: number;
}
export type BattleAddStateTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**目标*/ readonly target: string;
	/**状态类型*/ readonly state: string;
	/**过期方式*/ readonly expireType: string;
	/**过期事件目标*/ readonly expireEventTarget: string;
	/**过期事件类型*/ readonly expireEvent: string;
	/**过期回合数*/ readonly expireRound: number;
	/**免疫驱散*/ readonly dispelImmune: number;
}
export type ChallengeHangupTbl = {
	/**ID*/ readonly id: number;
	/**层数*/ readonly challengeLv: number;
	/**挂机必得奖励*/ readonly hangupReward: number[];
	/**挂机随机奖励*/ readonly randomReward: number[];
	/**随机奖励概率*/ readonly randomProbability: number[];
}
export type ChargeTbl = {
	/**ID*/ readonly id: number;
	/**类型*/ readonly kind: number;
	/**原价(礼包)*/ readonly originPrice: number;
	/**价格*/ readonly price: number;
	/**美元*/ readonly uSDPrice: number;
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**额外赠送钻石*/ readonly extraDiamond: number;
	/**材料*/ readonly material: number[];
	/**价格标签*/ readonly priceLabel: string;
	/**价格标签*/ readonly text: string;
	/**sku(sdk需求字段+_金钱)*/ readonly sku: string;
	/**商品名(sdk需求字段)*/ readonly name: string;
	/**商品名(sdk需求字段)*/ readonly text1: string;
	/**货币编码（sdk需求字段）*/ readonly currencyCode: string;
	/**描述（sdk需求字段，选填）*/ readonly desc: string;
	/**描述（sdk需求字段，选填）*/ readonly text2: string;
	/**图片名字*/ readonly pngName: string;
	/**游逸通用sku()*/ readonly youYiExtendParams: string;
	/**易美iossku*/ readonly marIOS: string;
	/**龙锐GPsku*/ readonly loongcheerGP: string;
}
export type CollectionTbl = {
	/**Id*/ readonly id: number;
	/**图鉴名称*/ readonly name: string;
	/**图鉴名称备注*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**品质*/ readonly quality: number;
	/**描述*/ readonly description: string;
	/**描述备注*/ readonly text2: string;
	/**可开出宝箱*/ readonly treasureChest: number[];
	/**权重*/ readonly weight: number[];
}
export type CollectionBuffTbl = {
	/**Id*/ readonly id: number;
	/**图鉴Id*/ readonly collectionId: number;
	/**等级*/ readonly lv: number;
	/**buff1*/ readonly buff1: number[];
	/**Buff描述1*/ readonly buffDescription1: string;
	/**Buff描述1备注*/ readonly text: string;
	/**buff2*/ readonly buff2: number[];
	/**Buff描述2*/ readonly buffDescription2: string;
	/**buff3*/ readonly buff3: number[];
	/**Buff描述3*/ readonly buffDescription3: string;
}
export type CollectionExpTbl = {
	/**Id*/ readonly id: number;
	/**品质*/ readonly quality: number;
	/**等级*/ readonly lv: number;
	/**所需碎片*/ readonly exp: number;
}
export type GameConfigTbl = {
	/**主键，可以随便改*/ readonly id: number;
	/**配置说明*/ readonly tip: string;
	/**配置值*/ readonly config: string[];
	/**配置路径（程序配置，策划不要修改）*/ readonly configPath: string;
	/**转换器（程序配置，策划不要修改）*/ readonly adaptor: string;
}
export type BuffConfigTbl = {
	/**主键*/ readonly id: number;
	/**buff类型编号*/ readonly buffType: number;
	/**配置说明*/ readonly tip: string;
	/**buff计算公式*/ readonly config: string;
	/**竞速buff计算公式*/ readonly raceConfig: string;
	/**最终数据类型*/ readonly finalType: string;
}
export type CumulativeRechargeTbl = {
	/**Id*/ readonly id: number;
	/**累充等级*/ readonly lv: number;
	/**累充称号*/ readonly lvName: string;
	/**累充称号*/ readonly text1: string;
	/**充值累计*/ readonly chargeCumulative: number;
	/**美元累充*/ readonly dollarCumulative: number;
	/**奖励奖品id*/ readonly chargeRewardIdList: number[];
	/**奖励奖品数量*/ readonly chargeRewardCountList: number[];
	/**技能池*/ readonly skills: number[];
	/**提示描述*/ readonly tips: string;
	/**提示描述*/ readonly text2: string;
}
export type ActivityGatherTbl = {
	/**ID*/ readonly id: number;
	/**活动代码*/ readonly activityCode: number;
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**材料*/ readonly material: number[];
	/**消耗活动材料数量*/ readonly priceLabel: string;
	/**礼包名字*/ readonly name: string;
	/**礼包名字*/ readonly text: string;
	/**限购次数*/ readonly originPrice: number;
}
export type ActivityGatherFreeTbl = {
	/**ID*/ readonly id: number;
	/**活动代码*/ readonly activityCode: number;
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**材料*/ readonly material: number[];
	/**消耗活动材料数量*/ readonly priceLabel: string;
	/**礼包名字*/ readonly name: string;
	/**礼包名字*/ readonly text: string;
	/**限购次数*/ readonly originPrice: number;
}
export type NewActivityTbl = {
	/**ID*/ readonly id: number;
	/**活动代码*/ readonly activityCode: number;
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**材料*/ readonly material: number[];
	/**消耗活动材料数量*/ readonly priceLabel: string;
	/**礼包名字*/ readonly name: string;
	/**礼包名字*/ readonly text: string;
	/**限购次数*/ readonly originPrice: number;
}
export type EmployeeTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text1: string;
	/**是否图鉴*/ readonly isShow: number;
	/**图片资源*/ readonly img: string;
	/**合成所需碎片数*/ readonly frag: number[];
	/**品质*/ readonly quality: number;
	/**限定*/ readonly unique: number;
	/**抽卡出现权重*/ readonly apearWeight: number;
	/**碎片抽卡出现权重*/ readonly fragWeightTip: string;
	/**技能领悟的突破次数*/ readonly skillGet: number[];
	/**专属技能*/ readonly specialSkill: number[];
	/**技能池*/ readonly skills: number[];
	/**描述*/ readonly descriptions: string[];
	/**描述*/ readonly text2: string[];
	/**价格类型*/ readonly priceType: number;
	/**价格*/ readonly price: number;
	/**属性偏差范围*/ readonly propertyOffset: number[];
	/**基础属性*/ readonly baseProperty: number[];
	/**属性增长下限*/ readonly propertyGrowMin: number[];
	/**属性增长上限*/ readonly propertyGrowMax: number[];
	/**头像获取途径*/ readonly accessPath: string;
	/**头像获取途径*/ readonly text3: string;
	/**碎片抽卡出现权重*/ readonly fragWeight: number;
}
export type SkillsTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**品质*/ readonly quality: number;
	/**Buff类型*/ readonly buffType: number[];
	/**描述*/ readonly description: string[];
	/**描述*/ readonly text2: string[];
	/**战力*/ readonly negotiation: number;
	/**探险推荐权重*/ readonly explore: number;
	/**展示BUFF*/ readonly show: number;
}
export type EmployeeExpTbl = {
	/**ID*/ readonly id: number;
	/**等级*/ readonly level: number;
	/**所需经验*/ readonly expRequire: number;
}
export type EmployeePrefixTbl = {
	/**ID*/ readonly id: number;
	/**属性类型*/ readonly propertyType: number;
	/**质量区间*/ readonly qualityRequire: number;
	/**前缀*/ readonly prefix: string;
	/**前缀*/ readonly text: string;
}
export type EmployeeFragTbl = {
	/**ID*/ readonly id: number;
	/**品质*/ readonly quality: number;
	/**等级*/ readonly lv: number[];
	/**碎片数量*/ readonly require: number[];
	/**成长万分比*/ readonly grow: number[];
	/**告别返回的商业宝典数量*/ readonly fragReturn: number;
}
export type UpStarTbl = {
	/**ID*/ readonly id: number;
	/**星级*/ readonly star: number;
	/**消耗同名卡数*/ readonly number: number;
	/**S级消耗万能碎片*/ readonly ups: number;
	/**SS级消耗万能碎片*/ readonly upss: number;
}
export type StarBattleTbl = {
	/**ID*/ readonly id: number;
	/**星级*/ readonly star: number;
	/**品质*/ readonly quality: number;
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**增伤*/ readonly damage_enforce: number;
	/**减伤*/ readonly defend: number;
	/**战力*/ readonly negotiation: number;
}
export type EnemyBattleTbl = {
	/**Id*/ readonly id: number;
	/**排名*/ readonly rank: number;
	/**金币奖励*/ readonly coin: number;
	/**钻石奖励*/ readonly diamond: number;
	/**道具奖励*/ readonly item: number[];
	/**宝箱奖励*/ readonly chest: number[];
	/**积分*/ readonly score: number;
}
export type EnemyShopTbl = {
	/**ID*/ readonly id: number;
	/**物品类型*/ readonly kind: number;
	/**物品ID*/ readonly rewardId: number;
	/**员工碎片*/ readonly frag: number;
	/**物品数量*/ readonly count: number;
	/**单价（外敌积分）*/ readonly price: number;
}
export type ForceGuideTbl = {
	/**id*/ readonly id: number;
	/**下一级引导id*/ readonly next: number;
	/**回退任务id*/ readonly back: number;
	/**引导文本*/ readonly tip: string;
	/**引导文本*/ readonly text: string;
	/**触发条件*/ readonly triggerCondition: string[];
	/**结束条件*/ readonly guideEnd: string[];
	/**等待*/ readonly pending: number;
	/**是否保存进度*/ readonly saveData: number;
	/**该步骤之后关闭引导窗口*/ readonly closeGuideWindow: number;
	/**不显示引导*/ readonly hideGuide: number;
	/**定位节点*/ readonly node: string;
	/**特殊处理*/ readonly specialDeal: string;
	/**水平偏移量*/ readonly xOffset: number;
	/**垂直偏移量*/ readonly yOffset: number;
	/**提示是否在下方*/ readonly tipInBottom: number;
	/**是否允许通过点击建筑打开建筑详情*/ readonly unBlock: number;
}
export type GlobalActivityGatherTbl = {
	/**id*/ readonly id: number;
	/**类型*/ readonly kind: number;
	/**礼包Id*/ readonly pakageIds: number[];
	/**活动代码*/ readonly activityCode: number;
	/**活动物品*/ readonly item: number;
	/**当期角色*/ readonly employee: number;
	/**banner图片*/ readonly bannerImg: string;
	/**主场景入口图片*/ readonly entranceImg: string;
	/**活动物品提示*/ readonly tip: string;
	/**活动物品提示*/ readonly text1: string;
	/**通过游戏获得最大的道具值*/ readonly max: number;
	/**全部礼包可以购买或者兑换最大值*/ readonly maxBuy: number;
	/**活动时间(新人活动)*/ readonly time: string[];
	/**描述*/ readonly activityGatherDes: string[];
	/**描述*/ readonly text2: string[];
	/**时间描述*/ readonly timeStr: string[];
	/**咸鱼之王权重*/ readonly weight_1: number[];
	/**外敌入侵权重*/ readonly weight_2: number[];
	/**地鼠订单权重*/ readonly weight_3: number[];
	/**老板订单权重*/ readonly weight_4: number[];
	/**蜗牛订单权重*/ readonly weight_5: number[];
	/**古井挖矿权重*/ readonly weight_6: number[];
	/**打小偷权重*/ readonly weight_7: number[];
	/**捡垃圾权重*/ readonly weight_8: number[];
	/**竞技场挑战权重*/ readonly weight_9: number[];
	/**雷达玩法权重*/ readonly weight_10: number[];
}
export type IntegralRewardTbl = {
	/**ID*/ readonly id: number;
	/**等级*/ readonly lv: number;
	/**所需经验*/ readonly exp: number;
	/**奖励*/ readonly reward: number[];
}
export type IntegralTaskTbl = {
	/**Id*/ readonly id: number;
	/**需求类型*/ readonly demandType: number;
	/**初始任务数量*/ readonly startRequire: number;
	/**步长（成长）*/ readonly step: number[];
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**任务条件关联Id(没用到，但别删)*/ readonly targetId: number;
}
export type IntegralChestTbl = {
	/**Id*/ readonly id: number;
	/**宝箱名称*/ readonly name: string;
	/**宝箱名称*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**开启所需时间*/ readonly openTime: number;
	/**直接开启所需钻石*/ readonly openDiamond: number;
	/**品质*/ readonly quality: number;
	/**奖励描述文本*/ readonly rewardText: string[];
	/**奖励描述文本*/ readonly text2: string[];
	/**对应资源*/ readonly rewardPng: string[];
	/**材料独立概率*/ readonly materialProbability: number[];
	/**材料奖励Id*/ readonly materialId: number[];
	/**材料奖励最小数量*/ readonly materialMin: number[];
	/**材料奖励最大数量*/ readonly materialMax: number[];
	/**各个材料获取的系数*/ readonly lvCoefficient: number[];
	/**描述*/ readonly description: string;
	/**宝箱积分*/ readonly point: number;
}
export type MaterialShopTbl = {
	/**id*/ readonly id: number;
	/**材料ID*/ readonly materialId: number;
	/**售价金币*/ readonly moneyPrice: number;
	/**售价钻石*/ readonly diamondPrice: number;
	/**刷新权重*/ readonly weight: number;
	/**刷新数量*/ readonly countRange: number[];
	/**期望*/ readonly qiwang: string;
}
export type MineRewardTbl = {
	/**Id*/ readonly id: number;
	/**奖励类型*/ readonly rewardType: number;
	/**奖励ID*/ readonly rewardId: number;
	/**权重*/ readonly weight: number;
	/**数量*/ readonly count: number[];
	/**期望*/ readonly qiwang: string;
}
export type MineMapAreaTbl = {
	/**Id*/ readonly id: number;
	/**区域ID*/ readonly areaID: number;
	/**解锁层数*/ readonly unlockFloor: number[];
	/**列1*/ readonly col1: number;
	/**列2*/ readonly col2: number;
	/**列3*/ readonly col3: number;
	/**列4*/ readonly col4: number;
	/**列5*/ readonly col5: number;
	/**列6*/ readonly col6: number;
	/**权重*/ readonly weight: number[];
}
export type MineBattleMapTbl = {
	/**Id*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text: string;
	/**解锁层数*/ readonly unlockFloor: number[];
	/**权重*/ readonly weight: number;
	/**层数*/ readonly guard: number;
	/**怪物组合*/ readonly staff: number[];
	/**金币奖励*/ readonly coin: number;
	/**钻石奖励*/ readonly diamond: number;
	/**道具奖励*/ readonly item: number[];
	/**宝箱奖励*/ readonly chest: number[];
	/**积分*/ readonly point: number;
	/**体力消耗*/ readonly powerCost: number;
}
export type MineMonsterTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text: string;
	/**资源*/ readonly img: string;
	/**品质*/ readonly quality: number;
	/**楼层*/ readonly floor: number[];
	/**攻击*/ readonly attack: number;
	/**生命*/ readonly negotiation: number;
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**暴击抗性*/ readonly crit_immune: number;
	/**减伤*/ readonly defend: number;
	/**增伤*/ readonly damage_enforce: number;
	/**暴击伤害倍率*/ readonly crit_damage: number;
	/**暴击伤害减少*/ readonly cirt_resistance: number;
	/**战斗技能（直接填战斗技能表中的技能）*/ readonly skills: number[];
}
export type MineShopTbl = {
	/**ID*/ readonly id: number;
	/**物品类型*/ readonly kind: number;
	/**物品ID*/ readonly rewardId: number;
	/**物品数量*/ readonly count: number;
	/**每日可兑换次数*/ readonly limit: number;
	/**单价（挖矿积分）*/ readonly price: number;
	/**开启条件（挖矿层数）*/ readonly condition: number;
	/**消耗ID*/ readonly costId: number;
	/**单个价值*/ readonly coin: number;
}
export type AchievementMissionTbl = {
	/**Id*/ readonly id: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**建筑奖励*/ readonly rewardFacility: number[];
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**特殊事件标记*/ readonly specialEvent: string;
}
export type SubAchievementMissionTbl = {
	/**Id*/ readonly id: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**建筑奖励*/ readonly rewardFacility: number[];
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**特殊事件标记*/ readonly specialEvent: string;
	/**插入位置*/ readonly insertAfter: number;
}
export type MissionTbl = {
	/**Id*/ readonly id: number;
	/**图标*/ readonly icon: string;
	/**等级*/ readonly level: number;
	/**领地名称*/ readonly levelName: string;
	/**领地名称*/ readonly text1: string;
	/**品质*/ readonly color: number;
	/**格子编号*/ readonly grid: number[];
	/**前置ID*/ readonly pre: number[];
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text2: string;
	/**解锁菜谱等级*/ readonly unlockFomulaId: number;
	/**解锁建筑ID*/ readonly unlockFacilityId: number[];
	/**奖励角色*/ readonly unlockEmployee: number[];
	/**解锁层数*/ readonly unlockFloor: number;
	/**Buff*/ readonly buffReward: number[];
	/**奖杯需求数量*/ readonly trophyRequire: number;
	/**金币需求数量*/ readonly coinRequire: number;
	/**科技描述*/ readonly scienceDescription: string;
	/**科技描述*/ readonly text3: string;
	/**科技加成描述*/ readonly buffDescription: string;
	/**科技加成描述*/ readonly text4: string;
}
export type MissionLvTbl = {
	/**Id*/ readonly id: number;
	/**等级*/ readonly level: number;
	/**老板等级*/ readonly levelName: string;
	/**老板等级*/ readonly text1: string;
	/**图标*/ readonly icon: string;
	/**升级文案*/ readonly txt: string;
	/**升级文案*/ readonly text2: string;
	/**建筑等级上限*/ readonly facilityLv: number;
	/**菜谱等级上限*/ readonly fomulaLv: number;
	/**老板订单菜品种类数*/ readonly bossOrderFormula: number[];
	/**老板订单需求数量*/ readonly bossOrderRequire: number[];
	/**饕餮需求种类*/ readonly yearBeastFormula: number[];
	/**饕餮需求数量*/ readonly yearBeastCount: number[];
	/**解锁条件*/ readonly unlockMission: number[];
	/**升级消耗奖杯*/ readonly trophyRequire: number;
	/**地鼠订单数量*/ readonly orderCount: number[];
	/**地鼠刷新数量上限*/ readonly hamsterCount: number;
	/**骑手订单数量*/ readonly takeAwayOrderCount: number[];
	/**解锁层数*/ readonly unlockFloor: number;
	/**解锁建筑ID*/ readonly unlockFacilityId: number[];
	/**材料需求系数(独立乘区)*/ readonly materialReduce: number;
	/**奖杯上限*/ readonly trophyMax: undefined;
	/**员工等级上限*/ readonly levelMax: number;
	/**金币建筑系数*/ readonly coinFacility: number;
	/**天赋点*/ readonly skillPoint: number;
	/**售卖店订单数量*/ readonly salesStationOrderCount: number[];
}
export type DailyMissionTbl = {
	/**Id*/ readonly id: number;
	/**需求类型*/ readonly demandType: number;
	/**解锁条件*/ readonly unlock: number;
	/**任务需求数量*/ readonly require: number;
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**任务条件关联Id*/ readonly targetId: number;
	/**需求额外参数*/ readonly extraRequire: number[];
}
export type NewbieTaskTbl = {
	/**Id*/ readonly id: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**完成任务所奖励的进度点*/ readonly progressAward: number;
}
export type NewbieTaskAwardTbl = {
	/**Id*/ readonly id: number;
	/**完成进度所需要的进度需求*/ readonly progressDemand: number;
	/**免费奖励奖品*/ readonly freeRewardCount: number[];
	/**收费奖励奖品*/ readonly chargeRewardCount: number[];
}
export type BossOrderRewardTbl = {
	/**Id*/ readonly id: number;
	/**活跃度*/ readonly activity: number;
	/**奖励类型*/ readonly rewardType: number[];
	/**奖励数量*/ readonly rewardCount: string[];
}
export type NewYearMissionTbl = {
	/**Id*/ readonly id: number;
	/**天数*/ readonly day: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**活动道具*/ readonly score: number;
}
export type NewYearjigsawTbl = {
	/**ID*/ readonly id: number;
	/**标记*/ readonly index: number;
	/**达到点亮数量*/ readonly achieve: number;
	/**奖励数量*/ readonly rewardCount: number[];
}
export type JigsawPngTbl = {
	/**ID*/ readonly id: number;
	/**标记*/ readonly index: number;
	/**消耗虎年货币*/ readonly cost: number;
	/**图片名字*/ readonly pngName: string;
	/**奖励数量*/ readonly rewardCount: number[];
}
export type RaceMissionTbl = {
	/**ID*/ readonly id: number;
	/**任务名称*/ readonly name: string;
	/**任务名称*/ readonly text: string;
	/**类型*/ readonly kind: number;
	/**称号类型*/ readonly missionLv: number;
	/**任务需求*/ readonly require: number;
	/**金币奖励*/ readonly coin: number;
	/**积分奖励*/ readonly point: number;
	/**阶段*/ readonly stage: number;
	/**目标配方*/ readonly formula: number[];
}
export type RaceRankRewardTbl = {
	/**ID*/ readonly id: number;
	/**称号等级*/ readonly level: number;
	/**分数范围*/ readonly point: number[];
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type RaceShopTbl = {
	/**ID*/ readonly id: number;
	/**物品类型*/ readonly kind: number;
	/**物品ID*/ readonly rewardId: number;
	/**物品数量*/ readonly count: number;
	/**每日可兑换次数*/ readonly limit: number;
	/**单价（竞速币）*/ readonly price: number;
	/**开启条件（称号等级）*/ readonly condition: number;
	/**消耗ID*/ readonly costId: number;
	/**单个价值*/ readonly coin: number;
}
export type RaceCaveTbl = {
	/**ID*/ readonly id: number;
	/**称号等级*/ readonly level: number;
	/**品质*/ readonly quality: number;
	/**洞穴名称*/ readonly name: string;
	/**洞穴名称*/ readonly text: string;
	/**资源名*/ readonly img: string;
	/**物品ID*/ readonly itemId: number;
	/**每分钟产出*/ readonly produce: number;
	/**守卫怪物*/ readonly guard: number;
	/**积分*/ readonly point: number;
}
export type RaceMonsterTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text1: string;
	/**资源*/ readonly img: string;
	/**品质*/ readonly quality: number;
	/**攻击*/ readonly attack: number;
	/**谈判能力*/ readonly negotiation: number;
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**暴击抗性*/ readonly crit_immune: number;
	/**增伤*/ readonly damage_enforce: number;
	/**减伤*/ readonly defend: number;
	/**暴击伤害倍率*/ readonly crit_damage: number;
	/**暴击伤害减少*/ readonly cirt_resistance: number;
	/**战斗技能*/ readonly skills: number[];
	/**战斗力*/ readonly skillPow: number;
	/**称号等级*/ readonly level: number;
	/**采集点名称*/ readonly name01: string;
	/**采集点名称*/ readonly text2: string;
}
export type RaceFacilityAttrTbl = {
	/**id*/ readonly id: number;
	/**设施ID*/ readonly facilityId: number;
	/**设施类型*/ readonly kind: number;
	/**升级需要金币*/ readonly upgradeCoin: number[];
	/**升级可领取材料数量*/ readonly upgradeReward: number[];
	/**属性加成*/ readonly attribute: string[];
}
export type RaceFormulaAttrTbl = {
	/**id*/ readonly id: number;
	/**配方ID*/ readonly formulaID: number;
	/**配方名称*/ readonly name: string;
	/**配方名称*/ readonly text: string;
	/**配方等级*/ readonly level: number;
	/**分数*/ readonly point: number;
	/**升级/解锁条件*/ readonly condition: number[];
	/**制作时间（ms）*/ readonly time: number;
	/**合成材料表*/ readonly inputMaterial: number[];
	/**合成材料数量*/ readonly inputQuantity: number[];
	/**售价*/ readonly price: number;
}
export type RaceChallengeRankingTbl = {
	/**Id*/ readonly id: number;
	/**排名*/ readonly ranking: number;
	/**积分*/ readonly point: number;
}
export type RaceTeamRewardTbl = {
	/**ID*/ readonly id: number;
	/**称号等级*/ readonly level: number;
	/**团队积分*/ readonly teamPoint: number[];
	/**这一档奖励个人积分需求*/ readonly personPointRequire: number;
	/**金币*/ readonly coin: number;
	/**钻石*/ readonly diamond: number;
	/**物品*/ readonly item: number[];
}
export type RadarConfigTbl = {
	/**ID*/ readonly id: number;
	/**雷达配置*/ readonly config: number[];
	/**备注*/ readonly tip: string;
	/**装配字段名*/ readonly field: string;
	/**是否单值*/ readonly singleValue: number;
}
export type RadarBattleTbl = {
	/**ID*/ readonly id: number;
	/**队伍名称*/ readonly name: string;
	/**队伍名称*/ readonly text: string;
	/**攻击力系数*/ readonly attackRate: number;
	/**血量系数万分比*/ readonly lifeRate: number;
	/**敌人阵容*/ readonly enemyStaff: number[];
	/**玩家可上阵人数限制*/ readonly limit: number;
	/**战斗奖励*/ readonly rewards: number[];
	/**刷出该队伍的任务星级*/ readonly star: number;
	/**出现权重*/ readonly weight: number;
}
export type RadarDialogueTbl = {
	/**ID*/ readonly id: number;
	/**角色动画资源*/ readonly img: string;
	/**播放的动画*/ readonly animation: number;
	/**角色名*/ readonly roleName: string;
	/**角色名*/ readonly text1: string;
	/**对话内容*/ readonly text: string;
	/**对话内容*/ readonly text2: string;
	/**作为初始对话的权重*/ readonly beginWeight: number;
	/**选项1*/ readonly option1: string[];
	/**选项1*/ readonly text3: string[];
	/**选项2*/ readonly option2: string[];
	/**选项2*/ readonly text4: string[];
	/**对话奖励(结局奖励)*/ readonly rewards: number;
	/**是否对话结束*/ readonly isEnd: number;
}
export type RadarDialogueRequireTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**1星需求*/ readonly star1Require: number[];
	/**2星需求*/ readonly star2Require: number[];
	/**3星需求*/ readonly star3Require: number[];
	/**4星需求*/ readonly star4Require: number[];
	/**5星需求*/ readonly star5Require: number[];
	/**1星奖励*/ readonly star1Reward: number[];
	/**2星奖励*/ readonly star2Reward: number[];
	/**3星奖励*/ readonly star3Reward: number[];
	/**4星奖励*/ readonly star4Reward: number[];
	/**5星奖励*/ readonly star5Reward: number[];
}
export type RadarOrderTbl = {
	/**ID*/ readonly id: number;
	/**星级刷新权重*/ readonly starWeight: number[];
	/**订单奖励*/ readonly rewards: number[];
	/**奖励系数万分比*/ readonly rewardRate: number[];
	/**交菜需求系数万分比*/ readonly requireRate: number[];
	/**称号奖励系数*/ readonly rewardNum: number[];
}
export type RadarOrderTextTbl = {
	/**ID*/ readonly id: number;
	/**动画资源*/ readonly img: string;
	/**标题*/ readonly title: string;
	/**文本*/ readonly text: string;
	/**文本*/ readonly text1: string;
}
export type RecruitMissionTbl = {
	/**Id*/ readonly id: number;
	/**奖励*/ readonly reward: number[];
	/**需求招募数量*/ readonly require: number;
	/**描述文本*/ readonly text: string;
	/**描述文本*/ readonly text1: string;
}
export type ReShopTbl = {
	/**ID*/ readonly id: number;
	/**对应的礼包Id*/ readonly packageId: number;
	/**天数*/ readonly day: number;
	/**奖励物品*/ readonly items: number[];
	/**天数文本*/ readonly dayText: string;
	/**天数文本*/ readonly text: string;
}
export type RubbishRewardTbl = {
	/**Id*/ readonly id: number;
	/**奖励类型*/ readonly rewardType: number;
	/**奖励ID*/ readonly rewardId: number;
	/**权重*/ readonly weight: number;
	/**数量*/ readonly count: number[];
	/**期望*/ readonly qiwang: string;
}
export type SaleStationConfigTbl = {
	/**主键，可以随便改*/ readonly id: number;
	/**配置说明*/ readonly tip: string;
	/**装填字段*/ readonly field: string;
	/**配置值*/ readonly config: string[];
	/**是否数字*/ readonly isNumber: number;
	/**是否数组*/ readonly isArray: number;
}
export type SaleStationBuffTbl = {
	/**主键，可以随便改*/ readonly id: number;
	/**Buff类型*/ readonly buffType: number;
	/**数值显示类型*/ readonly valueType: number;
	/**默认Buff描述*/ readonly buffText: string;
	/**默认Buff描述*/ readonly text: string;
}
export type SaleStationJobTbl = {
	/**主键，可以随便改*/ readonly id: number;
	/**职业类型*/ readonly jobType: number;
	/**最低需求属性*/ readonly propertyRequire: number;
	/**任命Buff*/ readonly jobBuff: number[];
	/**属性Buff*/ readonly propertyBuff: number[];
	/**属性步长*/ readonly propertyStep: number;
}
export type SaleStationTechTbl = {
	/**主键，不可修改*/ readonly id: number;
	/**职业类型*/ readonly jobType: number;
	/**科技名称*/ readonly name: string;
	/**科技名称*/ readonly text: string;
	/**图片资源*/ readonly img: string;
}
export type SaleStationTechBuffTbl = {
	/**主键，可以修改*/ readonly id: number;
	/**升级所需称号*/ readonly unlockLevel: number;
	/**科技Id*/ readonly techId: number;
	/**科技等级*/ readonly techLv: number;
	/**科技升级需求变化返还*/ readonly techLvConvert: undefined;
	/**解锁或升级需求*/ readonly require: undefined;
	/**科技描述*/ readonly desc: string;
	/**科技描述*/ readonly text: string;
	/**科技Buff*/ readonly techBuff: number[];
	/**解锁套餐*/ readonly unlockCombo: number;
	/**解锁可放入套餐的菜品*/ readonly unlockFormulaInCombo: number[];
	/**解锁套餐等级上限*/ readonly unlockComboLvLimit: number;
}
export type SaleStationComboTbl = {
	/**主键，不可修改*/ readonly id: number;
	/**套餐名称*/ readonly name: string;
	/**套餐名称*/ readonly text: string;
	/**套餐类型*/ readonly kind: number;
	/**解锁称号*/ readonly unlockLevel: number;
	/**菜谱*/ readonly formulas: number[];
	/**前置套餐*/ readonly unlockRequire: number[];
	/**解锁消耗*/ readonly unlockCost: undefined;
	/**经验值需求*/ readonly expRequire: string;
	/**套餐金币Buff*/ readonly coinBuff: string;
	/**套餐奖杯Buff*/ readonly trophyBuff: string;
}
export type FacilityTbl = {
	/**id*/ readonly id: number;
	/**设施名字*/ readonly name: string;
	/**设施名字*/ readonly text1: string;
	/**预制体*/ readonly prefab: string[];
	/**图标名字*/ readonly image: string;
	/**设施类型*/ readonly kind: number;
	/**占地*/ readonly area: number;
	/**解锁等级*/ readonly unlockLevel: number;
	/**额外解锁条件*/ readonly condition: number[];
	/**制作标签图片*/ readonly tagImg: string;
	/**配方表*/ readonly formula: number[];
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
	/**排序*/ readonly zIndex: number;
}
export type FacilityAttrTbl = {
	/**id*/ readonly id: number;
	/**设施ID*/ readonly facilityId: number;
	/**设施类型*/ readonly kind: number;
	/**升级需要金币*/ readonly upgradeCoin: number[];
	/**升级需要钻石*/ readonly upgradeDiamond: number[];
	/**升级所需材料*/ readonly upgradeMaterial: number[];
	/**升级所需材料数量*/ readonly upgradeCount: number[];
	/**升级可领取材料数量*/ readonly upgradeReward: number[];
	/**升级条件*/ readonly condition: number[];
	/**娱乐设施减少秒数*/ readonly powerRecover: number[];
	/**属性加成*/ readonly attribute: string[];
	/**视频材料数量*/ readonly vedioCount: string[];
}
export type FormulaAttrTbl = {
	/**id*/ readonly id: number;
	/**配方ID*/ readonly formulaID: number;
	/**配方名称*/ readonly name: string;
	/**配方名称*/ readonly text: string;
	/**配方等级*/ readonly level: number;
	/**奖杯数量*/ readonly trophy: number;
	/**升级/解锁条件*/ readonly condition: number[];
	/**制作时间（ms）*/ readonly time: number;
	/**合成材料表*/ readonly inputMaterial: number[];
	/**合成材料数量*/ readonly inputQuantity: number[];
	/**售价*/ readonly price: number;
}
export type EventMapTbl = {
	/**id*/ readonly id: number;
	/**地图名字*/ readonly name: string;
	/**地图名字*/ readonly text: string;
	/**地图类型*/ readonly mapType: number;
	/**地图等级*/ readonly mapLevel: number;
	/**解锁条件*/ readonly condition: number;
	/**包含事件ID*/ readonly eventIds: number[];
	/**探索时长*/ readonly time: number;
	/**必得奖励*/ readonly reward: number[];
	/**随机奖励*/ readonly randomReward: number[];
	/**随机奖励概率*/ readonly randomProbability: number[];
	/**员工上阵等级需求*/ readonly lvRequire: number;
	/**刷新权重*/ readonly weight: number;
	/**资源名*/ readonly pic: string;
	/**品质*/ readonly quality: number;
}
export type EventTbl = {
	/**id*/ readonly id: number;
	/**事件名*/ readonly name: string;
	/**事件名*/ readonly text1: string;
	/**描述（文案）*/ readonly description: string;
	/**描述（文案）*/ readonly text2: string;
	/**事件类型*/ readonly tpye: number;
	/**触发条件*/ readonly triggerCondition: number[];
	/**独立概率*/ readonly probability: number;
	/**事件需求*/ readonly demand: number[];
	/**金币奖励x*/ readonly coinReward: string;
	/**钻石奖励y*/ readonly diamondReward: number;
	/**材料奖励z*/ readonly materialReward: number[];
}
export type SignInTbl = {
	/**Id*/ readonly id: number;
	/**奖励类型*/ readonly rewardID: number;
	/**奖励数量*/ readonly rewardCount: number;
}
export type StatueTbl = {
	/**Id*/ readonly id: number;
	/**神像等级*/ readonly level: number;
	/**升级所需金币*/ readonly coin: undefined;
	/**升级所需物品*/ readonly items: number[];
	/**升级所需称号等级*/ readonly statueLevel: number;
}
export type StatueItemTbl = {
	/**Id*/ readonly id: number;
	/**神像名称*/ readonly name: string;
	/**神像名称*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**icon图片*/ readonly smailImg: string;
	/**BUFF类型*/ readonly buffType: number;
	/**Buff目标Id*/ readonly buffTargetId: number;
	/**加成类型*/ readonly valueType: number;
	/**加成数值*/ readonly buffValue: number[];
	/**Buff描述(替换xxx_1)*/ readonly buffDescription: string;
	/**Buff描述(替换xxx_1)*/ readonly text2: string;
	/**道具介绍*/ readonly products: string;
	/**道具介绍*/ readonly text3: string;
	/**消耗金币(旧)*/ readonly oldMakeRequireCoin: number;
	/**消耗金币*/ readonly makeRequireCoin: number;
	/**制作消耗材料*/ readonly makeRequireItems: number[];
	/**配方解锁所需神像等级*/ readonly unlockLevel: number;
}
export type StatueUpLevelTbl = {
	/**ID*/ readonly id: number;
	/**等级*/ readonly level: number;
	/**升级消耗金币*/ readonly requireCoin: number;
	/**所需幸运物1*/ readonly upgradeItems_1: number[];
	/**所需幸运物2*/ readonly upgradeItems_2: number[];
	/**所需幸运物3*/ readonly upgradeItems_3: number[];
	/**所需幸运物4*/ readonly upgradeItems_4: number[];
}
export type StatueQualityTbl = {
	/**Id*/ readonly id: number;
	/**神像物品品质*/ readonly quality: number;
	/**最低对应等级*/ readonly level: number;
}
export type EmployeeStatueSlotTbl = {
	/**Id*/ readonly id: number;
	/**员工神像物品格解锁*/ readonly statueSlot: number;
	/**员工等级*/ readonly unlockLv: number;
}
export type SurmountTbl = {
	/**ID*/ readonly id: number;
	/**等级*/ readonly lv: number;
	/**员工品质*/ readonly employeeQuality: number;
	/**攻击*/ readonly attack: number;
	/**生命*/ readonly max_Life: number;
	/**暴击*/ readonly crit: number;
	/**暴击减少*/ readonly crit_Immune: number;
	/**暴伤*/ readonly crit_Damage: number;
	/**暴伤减少*/ readonly crit_Resistance: number;
	/**闪避*/ readonly agility: number;
	/**命中*/ readonly hit: number;
	/**突破消耗*/ readonly consume: number;
}
export type SurmountConsumeTbl = {
	/**ID*/ readonly id: number;
	/**等级*/ readonly lv: number;
	/**员工品质*/ readonly employeeQuality: number;
	/**攻击升级消耗*/ readonly attackConsume: number;
	/**生命升级消耗*/ readonly max_LifeConsume: number;
	/**暴击升级消耗*/ readonly critConsume: number;
	/**暴击减少升级消耗*/ readonly crit_ImmuneConsume: number;
	/**爆伤升级消耗*/ readonly crit_DamageConsume: number;
	/**暴伤减少升级消耗*/ readonly crit_ResistanceConsume: number;
	/**闪避升级消耗*/ readonly agilityConsume: number;
	/**命中升级消耗*/ readonly hitConsume: number;
	/**消耗金币*/ readonly goldConsume: number;
}
export type SystemUnlockTbl = {
	/**ID*/ readonly id: number;
	/**功能*/ readonly kind: string[];
	/**功能*/ readonly text1: string[];
	/**解锁任务ID*/ readonly missionId: number[];
	/**是否展示*/ readonly isShow: number;
	/**副标题*/ readonly title: string;
	/**副标题*/ readonly text2: string;
	/**节点*/ readonly node: string;
}
export type TalentEffectTbl = {
	/**Id*/ readonly id: number;
	/**技能代号*/ readonly skillCode: string;
	/**技能等级*/ readonly buffLevel: number;
	/**技能*/ readonly bufftype: number;
	/**技能描述*/ readonly buffDes: string;
	/**技能描述*/ readonly text: string;
	/**加成数值*/ readonly buffVal: number;
	/**消耗点数*/ readonly buffCost: number;
	/**消耗金币*/ readonly coinCost: number;
}
export type ThiefRewardTbl = {
	/**Id*/ readonly id: number;
	/**奖励类型*/ readonly rewardType: number;
	/**奖励ID*/ readonly rewardId: number;
	/**权重*/ readonly weight: number;
	/**数量*/ readonly count: number[];
	/**期望*/ readonly qiwang: string;
}
export type TowerChallengeTbl = {
	/**ID*/ readonly id: number;
	/**塔层数*/ readonly towerLv: number;
	/**敌人*/ readonly staff: number[];
	/**道具奖励*/ readonly item: number[];
	/**挂机必得奖励*/ readonly hangupReward: number[];
	/**挂机随机奖励*/ readonly randomReward: number[];
	/**随机奖励概率*/ readonly randomProbability: number[];
	/**玩家可上阵人数限制*/ readonly limit: number;
}
export type TowerMonsterTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text: string;
	/**资源*/ readonly img: string;
	/**攻击*/ readonly attack: number;
	/**谈判能力*/ readonly negotiation: number;
	/**品质*/ readonly quality: number;
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**暴击抗性*/ readonly crit_immune: number;
	/**增伤*/ readonly damage_enforce: number;
	/**减伤*/ readonly defend: number;
	/**暴击伤害倍率*/ readonly crit_damage: number;
	/**暴击伤害减少*/ readonly cirt_resistance: number;
	/**战斗技能（直接填战斗技能表中的技能）*/ readonly skills: number[];
	/**战斗力*/ readonly skillPow: number;
}
export type TreasureChestTbl = {
	/**Id*/ readonly id: number;
	/**宝箱名称*/ readonly name: string;
	/**宝箱名称*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**开启所需时间*/ readonly openTime: number;
	/**直接开启所需钻石*/ readonly openDiamond: number;
	/**品质*/ readonly quality: number;
	/**奖励描述文本*/ readonly rewardText: string[];
	/**奖励描述文本*/ readonly text2: string[];
	/**对应资源*/ readonly rewardPng: string[];
	/**金币奖励*/ readonly coin: number[];
	/**钻石奖励*/ readonly diamond: number[];
	/**图鉴奖励*/ readonly collection: number[];
	/**材料独立概率*/ readonly materialProbability: number[];
	/**材料奖励Id*/ readonly materialId: number[];
	/**材料奖励最小数量*/ readonly materialMin: number[];
	/**材料奖励最大数量*/ readonly materialMax: number[];
	/**描述*/ readonly description: string;
	/**描述*/ readonly text3: string;
	/**宝箱积分*/ readonly point: number;
}
export type TreasureChestPointTbl = {
	/**Id*/ readonly id: number;
	/**积分*/ readonly point: number;
	/**奖励*/ readonly reward: number[];
}
export type VideoRewardTbl = {
	/**Id*/ readonly id: number;
	/**奖励*/ readonly reward: number[];
	/**员工*/ readonly employee: number;
	/**视频次数*/ readonly video: number;
	/**积分*/ readonly point: number;
	/**礼包图标*/ readonly packImg: string;
}
export type WarOrderTbl = {
	/**id*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**类型*/ readonly warOrderType: number;
	/**等级*/ readonly lv: number;
	/**达成条件*/ readonly condition: number[];
	/**奖励*/ readonly reward: number[];
	/**描述*/ readonly description: string;
	/**描述*/ readonly text: string;
}
export type WarOrderConfigTbl = {
	/**ID*/ readonly id: number;
	/**战令名称*/ readonly warOrderName: string;
	/**战令类型，与WarOrder表对应
类型为1的任务完成后则开启2，顺次开启*/ readonly warOrderType: number;
	/**对应充值id
不要重复不然同样视为已购买*/ readonly packageId: number;
	/**横幅图标资源*/ readonly bannerImg: string;
	/**价值文本*/ readonly valueTxt: string[];
	/**切换时图片资源*/ readonly imgs: string[];
	/**活动时间*/ readonly fundTime: string[];
	/**解锁条件*/ readonly unlockCondition: number[];
	/**解锁需求提示*/ readonly unlockTip: string;
	/**解锁需求提示*/ readonly text: string;
}
export type YearBeastTbl = {
	/**Id*/ readonly id: number;
	/**菜谱需求*/ readonly need: number[];
	/**金币奖励*/ readonly coin: number;
	/**钻石奖励*/ readonly diamond: number;
	/**道具奖励*/ readonly item: number[];
	/**宝箱奖励*/ readonly chest: number[];
	/**时间显示*/ readonly limit: number;
	/**第几次任务*/ readonly times: number;
	/**玩家等级*/ readonly level: number;
	/**怪物组合*/ readonly staff: number[];
}
export type YearMonsterTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text: string;
	/**资源*/ readonly img: string;
	/**谈判能力*/ readonly negotiation: number;
	/**品质*/ readonly quality: number;
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**减伤*/ readonly defend: number;
	/**攻击*/ readonly attack: number;
}
export type PeakArenaShopTbl = {
	/**ID*/ readonly id: number;
	/**物品类型*/ readonly kind: number;
	/**物品ID*/ readonly rewardId: number;
	/**物品数量*/ readonly count: number;
	/**每日可兑换次数*/ readonly limit: number;
	/**单价（巅峰币）*/ readonly price: number;
	/**开启条件（）*/ readonly condition: number;
	/**消耗ID*/ readonly costId: number;
	/**单个价值*/ readonly coin: number;
}
export type ExchangeTaskTbl = {
	/**Id*/ readonly id: number;
	/**任务类型*/ readonly taskType: number;
	/**天数*/ readonly day: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励数量*/ readonly rewardCount: number[];
	/**活动道具*/ readonly score: number;
}
export type ExchangeShopTbl = {
	/**ID*/ readonly id: number;
	/**兑换类型*/ readonly exchangeType: number;
	/**材料ID|数量*/ readonly materiai: number[];
	/**等级需求，满足等级才会显示*/ readonly lvRequire: number;
	/**如果有值，则说明是付费兑换项(charge表id)
则Cost字段无效，Materiai字段无效，改用charge表中数据，
同一个ExchangeType需要保证ChargeId只有一个*/ readonly chargeId: number;
	/**需要花费的道具id*/ readonly cost: number[];
	/**活动期间限购次数*/ readonly limit: number;
	/**不会用到的提示*/ readonly tip: string;
}
export type BattleMapTbl = {
	/**ID*/ readonly id: number;
	/**怪物组合*/ readonly staff: number[];
	/**楼层*/ readonly floor: number[];
	/**建筑*/ readonly facility: number;
	/**金币奖励*/ readonly coin: number;
	/**钻石奖励*/ readonly diamond: number;
	/**道具奖励*/ readonly item: number[];
	/**宝箱奖励*/ readonly chest: number[];
}
export type MonsterTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text: string;
	/**资源*/ readonly img: string;
	/**攻击*/ readonly attack: number;
	/**谈判能力*/ readonly negotiation: number;
	/**品质*/ readonly quality: number;
	/**楼层*/ readonly floor: number[];
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**暴击抗性*/ readonly crit_immune: number;
	/**增伤*/ readonly damage_enforce: number;
	/**减伤*/ readonly defend: number;
	/**暴击伤害倍率*/ readonly crit_damage: number;
	/**暴击伤害减少*/ readonly cirt_resistance: number;
	/**技能*/ readonly skills: number[];
	/**战力*/ readonly negotiation05: number;
}
export type ChallengePassMapTbl = {
	/**ID*/ readonly id: number;
	/**章节*/ readonly chapter: number;
	/**格子信息1*/ readonly col00: string;
	/**格子信息2*/ readonly col01: string;
	/**格子信息3*/ readonly col02: string;
	/**格子信息4*/ readonly col03: string;
	/**格子信息5*/ readonly col04: string;
}
export type ChallengePassInfoTbl = {
	/**ID*/ readonly id: number;
	/**章节*/ readonly chapter: number;
	/**队名*/ readonly name: string;
	/**敌人*/ readonly staff: number[];
	/**地图名*/ readonly mapName: string;
	/**地图名*/ readonly text: string;
	/**金币奖励*/ readonly coin: number;
	/**钻石奖励*/ readonly diamond: number;
	/**道具奖励*/ readonly item: number[];
	/**宝箱奖励*/ readonly chest: number[];
	/**挑战等级*/ readonly missionLevel: number;
	/**总谈判*/ readonly all: number;
}
export type ChallengePassMonsterTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text: string;
	/**资源*/ readonly img: string;
	/**攻击*/ readonly attack: number;
	/**谈判能力*/ readonly negotiation: number;
	/**品质*/ readonly quality: number;
	/**命中*/ readonly hit: number;
	/**闪避*/ readonly agility: number;
	/**暴击*/ readonly crit: number;
	/**暴击抗性*/ readonly crit_immune: number;
	/**增伤*/ readonly damage_enforce: number;
	/**减伤*/ readonly defend: number;
	/**暴击伤害倍率*/ readonly crit_damage: number;
	/**暴击伤害减少*/ readonly cirt_resistance: number;
	/**战斗技能*/ readonly skills: number[];
	/**战斗力*/ readonly skillPow: number;
}
export type NewsTbl = {
	/**ID*/ readonly id: number;
	/**出现权重*/ readonly weight: number;
	/**描述*/ readonly description: string;
	/**影响编号*/ readonly scaleType: number[];
	/**影响物品ID*/ readonly targetId: number[];
	/**影响万分比1*/ readonly scale1: number[];
	/**影响万分比2*/ readonly scale2: number[];
	/**影响万分比3*/ readonly scale3: number[];
	/**影响万分比4*/ readonly scale4: number[];
	/**影响万分比5*/ readonly scale5: number[];
	/**开始时间*/ readonly start: number;
	/**持续时间*/ readonly duration: number;
}
export type DialogueTbl = {
	/**id*/ readonly id: number;
	/**用途*/ readonly using: string;
	/**触发条件*/ readonly triggerCondition: number[];
	/**触发事件*/ readonly triggerEvent: string;
	/**结束引导*/ readonly guide: number[];
	/**人数*/ readonly count: number;
	/**角色id*/ readonly roleId: number[];
	/**角色图片*/ readonly images: string[];
	/**内容*/ readonly content: string[];
	/**内容*/ readonly text: string[];
}
export type MiniGameAwardTbl = {
	/**ID*/ readonly id: number;
	/**物品ID*/ readonly material: number[];
}
export type EmployeePropertyEffectTbl = {
	/**Id*/ readonly id: number;
	/**分段点*/ readonly section: number;
	/**材料建筑最大容量*/ readonly facilityCapacity: number;
	/**探险收获*/ readonly exploreProduce: number;
	/**材料建筑双倍产出*/ readonly facilityCrit: number;
	/**生产建筑双倍产出*/ readonly makeCrit: number;
	/**探险特殊道具获取概率*/ readonly exploreProbability: number;
	/**材料生产效率*/ readonly facilityTimeReduce: number;
	/**食物制作时间减少*/ readonly makeTimeReduce: number;
	/**探险耗时*/ readonly exploreTimeReduce: number;
}
export type LuckySpinTbl = {
	/**ID*/ readonly id: number;
	/**名字(备注)*/ readonly name: string;
	/**奖励物品*/ readonly reward: number[];
	/**权重（和1k或者1w）*/ readonly weight: number;
}
export type LuckySpinshopTbl = {
	/**ID*/ readonly id: number;
	/**物品类型*/ readonly kind: number;
	/**物品ID*/ readonly rewardId: number;
	/**物品数量*/ readonly count: number;
	/**每日可兑换次数*/ readonly limit: number;
	/**单价（幸运水晶）*/ readonly price: number;
	/**开启条件（称号等级）*/ readonly condition: number;
	/**消耗ID*/ readonly costId: number;
	/**单个价值*/ readonly coin: number;
}
export type RecruitActivityRewardTbl = {
	/**ID*/ readonly id: number;
	/**活动编码*/ readonly activityCode: number;
	/**奖励*/ readonly reward: number[];
	/**抽卡次数*/ readonly count: number;
}
export type RecruitActivityConfigTbl = {
	/**id*/ readonly id: number;
	/**活动代码*/ readonly activityCode: number;
	/**类型*/ readonly kind: number;
	/**活动时间(新人活动)*/ readonly time: undefined;
}
export type NewPlayerSevenDayMissionTbl = {
	/**Id*/ readonly id: number;
	/**活动代码*/ readonly activityCode: number;
	/**天数*/ readonly day: number;
	/**礼包id*/ readonly packageId: number;
	/**需求类型*/ readonly demandType: number;
	/**任务条件关联Id*/ readonly targetId: number;
	/**任务需求数量*/ readonly require: number;
	/**需求额外参数*/ readonly extraRequire: number[];
	/**任务描述*/ readonly description: string;
	/**任务描述*/ readonly text: string;
	/**奖励物品*/ readonly reward: number[];
}
export type NewPlayerSevenDayRewardTbl = {
	/**Id*/ readonly id: number;
	/**活动代码*/ readonly activityCode: number;
	/**积分需求*/ readonly pointRequire: number;
	/**奖品*/ readonly reward: number[];
}
export type NewPlayerSevenDayConfigTbl = {
	/**主键*/ readonly id: number;
	/**活动编号*/ readonly activityCode: number;
	/**活动积分物品id*/ readonly pointItem: number;
	/**类型*/ readonly kind: string;
	/**活动时间*/ readonly fundTime: string[];
	/**标题*/ readonly title: string;
	/**标题*/ readonly text1: string;
	/**描述*/ readonly desc: string;
	/**描述*/ readonly text2: string;
	/**入口图标*/ readonly entrance: string;
	/**外观预制体*/ readonly theme: string;
}
export type NewPlayerRisePackageTbl = {
	/**ID*/ readonly id: number;
	/**下一个推送*/ readonly nextPackage: number;
	/**持续时间(小时)*/ readonly duration: number;
	/**奖励物品*/ readonly reward: number[];
	/**充值Id*/ readonly packageId: number;
	/**已购买人数基础值（7月26日为基础）*/ readonly basePurchaseCount: number;
	/**每小时增长人数*/ readonly groupPerHour: number;
	/**礼包价格*/ readonly price: number;
}
export type FirstpackageTbl = {
	/**ID*/ readonly id: number;
	/**天数*/ readonly day: number;
	/**物品ID*/ readonly material: number[];
	/**金币数量*/ readonly coin: number;
	/**钻石数量*/ readonly diamond: number;
}
export type RaceEnemyTbl = {
	/**id*/ readonly id: number;
	/**解锁等级*/ readonly level: number;
	/**角色ID*/ readonly role: number[];
	/**谈判能力*/ readonly negotiation: number[];
}
export type SeedTbl = {
	/**ID*/ readonly id: number;
	/**种子名字(备注)*/ readonly name: string;
	/**种子名字(备注)*/ readonly text1: string;
	/**种子品质*/ readonly quality: number;
	/**品质权重*/ readonly qualityWeight: number[];
	/**种子培育消耗*/ readonly consume: number[];
	/**种子培育上限次数（太阳/露水）*/ readonly consumeCout: number[];
	/**阶段成长时间(毫秒）*/ readonly growthTime: number;
	/**培育增加的幼苗品质权重*/ readonly addQualityWeight: number[];
	/**幼苗ID*/ readonly plantSeedlingId: number[];
	/**消耗金币*/ readonly costGold: undefined;
	/**种子图片*/ readonly img: string;
	/**种子图片*/ readonly spine: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
	/**获取途径*/ readonly acquisitionPath: string;
	/**获取途径*/ readonly text3: string;
}
export type PlantSeedlingTbl = {
	/**ID*/ readonly id: number;
	/**幼苗名字(备注)*/ readonly name: string;
	/**幼苗名字(备注)*/ readonly text1: string;
	/**品质*/ readonly quality: number;
	/**花朵品质权重*/ readonly aptitudes: number[];
	/**生产数量(区间随机)*/ readonly yieldCount: number[];
	/**二阶段成长时间(毫秒）*/ readonly growthTime: number[];
	/**成品(成品ID)*/ readonly madeUpArticlesID: number[];
	/**图片*/ readonly img: string;
	/**种子图片*/ readonly spine: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
}
export type FlowerTbl = {
	/**ID*/ readonly id: number;
	/**花名字(备注)*/ readonly name: string;
	/**花名字(备注)*/ readonly text1: string;
	/**花品质*/ readonly quality: number;
	/**花资质范围*/ readonly flowerQualifications: number[];
	/**售卖价格(货币|数量)*/ readonly sellingPrice: number[];
	/**图片*/ readonly img: string;
	/**种子图片*/ readonly spine: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
	/**颜色*/ readonly colour: number;
}
export type PetEggsTbl = {
	/**ID*/ readonly id: number;
	/**宠物名字*/ readonly name: string;
	/**宠物名字*/ readonly text1: string;
	/**宠物品质*/ readonly quality: number;
	/**品质权重*/ readonly qualityWeight: number[];
	/**孵化消耗*/ readonly consume: number[];
	/**蛋培育上限次数（太阳/露水）*/ readonly consumeCout: number[];
	/**孵化时间(毫秒）*/ readonly growthTime: number;
	/**培育增加的幼苗品质权重*/ readonly addQualityWeight: number[];
	/**宠物幼崽ID*/ readonly plantSeedlingId: number[];
	/**消耗金币*/ readonly costGold: undefined;
	/**宠物蛋图片*/ readonly img: string;
	/**宠物蛋图片*/ readonly spine: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
	/**获取途径*/ readonly acquisitionPath: string;
	/**获取途径*/ readonly text3: string;
}
export type PetSeedlingTbl = {
	/**ID*/ readonly id: number;
	/**幼苗名字(备注)*/ readonly name: string;
	/**幼苗名字(备注)*/ readonly text1: string;
	/**宠物品质*/ readonly quality: number;
	/**宠物初始资质*/ readonly aptitudes: number[];
	/**生产数量(区间随机)*/ readonly yieldCount: number[];
	/**二阶段成长时间(毫秒）*/ readonly growthTime: number[];
	/**成品(成品ID)*/ readonly madeUpArticlesID: number;
	/**图片*/ readonly img: string;
	/**宠物蛋图片*/ readonly spine: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
}
export type PetTbl = {
	/**ID*/ readonly id: number;
	/**宠物名字(备注)*/ readonly name: string;
	/**宠物名字(备注)*/ readonly text1: string;
	/**升阶材料编号*/ readonly rankUpCode: number;
	/**宠物品质*/ readonly quality: number;
	/**售卖价格(货币|数量)*/ readonly sellingPrice: number[];
	/**宠物技能*/ readonly skils: number[];
	/**技能权重*/ readonly skilsWeight: number[];
	/**生命值范围*/ readonly hpRange: number[];
	/**攻击力范围*/ readonly atkRange: number[];
	/**图片*/ readonly img: string;
	/**宠物蛋图片*/ readonly spine: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
}
export type PlantUnlockTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text1: string;
	/**缩略图*/ readonly icon: string;
	/**预制体*/ readonly prefab: string;
	/**图片偏移量*/ readonly imgOffset: number[];
	/**大小*/ readonly area: number[];
	/**装饰物编号*/ readonly decorationCode: number;
	/**建造物类型*/ readonly kind: number;
	/**前置条件*/ readonly precondition: number;
	/**解锁称号*/ readonly unlicklv: number;
	/**解锁条件*/ readonly unlickCondition: undefined;
	/**建筑buff*/ readonly buff: number[];
	/**建筑buff文本*/ readonly buffText: string[];
	/**建筑buff文本*/ readonly text2: string[];
	/**详情文本*/ readonly description: string;
	/**详情文本*/ readonly text3: string;
}
export type ManorShopTbl = {
	/**ID*/ readonly id: number;
	/**商品*/ readonly item: number[];
	/**每日可兑换次数*/ readonly limit: number;
	/**单价*/ readonly price: number[];
	/**称号限制*/ readonly lvCondition: number;
}
export type ManorMakeFormulaTbl = {
	/**ID*/ readonly id: number;
	/**类型*/ readonly kind: number;
	/**万能配方权重*/ readonly allPurposeWeight: number;
	/**配方编号*/ readonly formulaCode: number;
	/**名字*/ readonly name: string;
	/**名字*/ readonly text1: string;
	/**品质*/ readonly quality: number;
	/**资质范围*/ readonly aptitudes: number;
	/**材料配方*/ readonly materialArr: number[];
	/**大小*/ readonly area: number[];
	/**售卖价格(货币|数量)*/ readonly sellingPrice: number[];
	/**品质系数*/ readonly qualitySelling: number;
	/**技能*/ readonly skill: number[];
	/**技能权重*/ readonly skillWeight: number[];
	/**图片*/ readonly img: string;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
}
export type FlowerSkillTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**品质*/ readonly quality: number;
	/**解锁资质下限*/ readonly aptitudesRequire: number;
	/**Buff类型*/ readonly buffType: number[];
	/**描述*/ readonly description: string[];
	/**描述*/ readonly text2: string[];
}
export type PetSkillTbl = {
	/**ID*/ readonly id: number;
	/**名称*/ readonly name: string;
	/**名称*/ readonly text1: string;
	/**图片资源*/ readonly img: string;
	/**解锁资质下限*/ readonly aptitudesRequire: number;
	/**品质*/ readonly quality: number;
	/**Buff类型*/ readonly buffType: number[];
	/**描述*/ readonly description: string[];
	/**描述*/ readonly text2: string[];
	/**技能组编号*/ readonly skillCode: number;
	/**对应的宠物阶数*/ readonly petlevel: number;
}
export type GreenHouseUnlockTbl = {
	/**ID*/ readonly id: number;
	/**类型*/ readonly kind: number;
	/**前置*/ readonly pre: number;
	/**序号*/ readonly index: number;
	/**解锁消耗*/ readonly cost: number[];
	/**解锁等级*/ readonly unlockLv: number;
}
export type PetRankUpTbl = {
	/**ID*/ readonly id: number;
	/**宠物id*/ readonly petId: number;
	/**升阶数*/ readonly rank: number;
	/**限定id材料*/ readonly fixIdCost: number[];
	/**某一品质材料*/ readonly qualityCost: number[];
	/**生命加成*/ readonly hp: number[];
	/**攻击加成*/ readonly atk: number[];
}
export type MaterialTbl = {
	/**id*/ readonly id: number;
	/**材料名称*/ readonly name: string;
	/**材料名称*/ readonly text1: string;
	/**材料图片*/ readonly image: string;
	/**类型*/ readonly kind: number;
	/**质量*/ readonly quality: number;
	/**解锁条件*/ readonly condition: number[];
	/**餐厅等级*/ readonly facilityLevel: number[];
	/**售价*/ readonly price: number;
	/**描述*/ readonly description: string;
	/**描述*/ readonly text2: string;
	/**描述x字段*/ readonly descriptionX: string;
	/**描述x字段*/ readonly text3: string;
	/**描述y字段*/ readonly descriptionY: string;
	/**描述y字段*/ readonly test4: string;
	/**解锁员工*/ readonly employeeId: number;
	/**合成*/ readonly comp: number[];
	/**合成,但是指可以合成的目标*/ readonly compReverse: number[];
	/**可选奖励*/ readonly selectableReward: number[];
}
export type AncientTreeLevelTbl = {
	/**ID*/ readonly id: number;
	/**成长期*/ readonly period: number;
	/**阶*/ readonly rank: number;
	/**星级*/ readonly star: number;
	/**升级露水需求*/ readonly dewRequire: number;
	/**升级其他物品需求*/ readonly require: number[];
	/**固定奖励列表*/ readonly reward: number[];
	/**玩家可自选奖励列表*/ readonly selectableReward: number[];
	/**可以自选的数量*/ readonly selectableCount: number;
	/**挂机收益1 奖杯*/ readonly afkReward1: number[];
	/**挂机收益2*/ readonly afkReward2: number[];
	/**挂机收益3*/ readonly afkReward3: number[];
	/**浇水消耗*/ readonly waterCost: number[];
	/**浇水收益*/ readonly waterReward: number[];
}
export type AncientTreePeriodTbl = {
	/**ID*/ readonly id: number;
	/**成长期*/ readonly period: number;
	/**图片*/ readonly img: string;
	/**等级名称*/ readonly name: string;
	/**等级名称*/ readonly text: string;
}
export type PackRuleTbl = {
	/**ID*/ readonly id: number;
	/**备注*/ readonly tip: string;
	/**标记*/ readonly ruleCode: number;
	/**触发事件*/ readonly triggerEvent: string[];
	/**触发条件判断*/ readonly triggerPredicate: string[];
	/**玩家充值档位*/ readonly playerClass: number[];
	/**充值档位推送的礼包id*/ readonly packageId: number[];
	/**持续时间(小时)*/ readonly duration: number;
	/**推送次数限制*/ readonly limit: number;
	/**礼包组（存在同一礼包组未过期时规则不推送）*/ readonly group: number;
	/**主界面入口图标*/ readonly entranceImg: string;
	/**礼包标题图片资源*/ readonly titleImg: string;
}
export type LevelPackageTbl = {
	/**ID*/ readonly id: number;
	/**礼包名称*/ readonly packName: string;
	/**礼包名称*/ readonly text: string;
	/**称号等级*/ readonly missionLv: number;
	/**持续时间(小时)*/ readonly duration: number;
	/**奖励物品*/ readonly reward: undefined;
	/**充值Id*/ readonly packageId: number;
	/**主图显示类型*/ readonly showType: number;
	/**图片资源*/ readonly img: string;
	/**礼包价格*/ readonly price: number;
}
export type RuleTextTbl = {
	/**ID*/ readonly id: number;
	/**规则*/ readonly config: string[];
	/**规则*/ readonly text: string[];
	/**备注*/ readonly tip: string;
	/**装配字段名*/ readonly field: string;
}
export type NewPlayerPackageTbl = {
	/**ID*/ readonly id: number;
	/**礼包名称*/ readonly packName: string;
	/**礼包名称*/ readonly text: string;
	/**奖励物品*/ readonly reward: number[];
	/**充值Id*/ readonly packageId: number;
	/**兼容标记*/ readonly compatibleMark: string;
	/**主图显示类型*/ readonly showType: number;
	/**图片资源*/ readonly img: string;
}
export type FundtableTbl = {
	/**ID*/ readonly id: number;
	/**天数*/ readonly day: number;
	/**免费奖励ID|数量*/ readonly freeGet: number[];
	/**免费钻石数量*/ readonly freeDiamond: number;
	/**免费金币数量*/ readonly freeCoin: number;
	/**充值道具ID|数量*/ readonly topupGet: number[];
	/**充值钻石数量*/ readonly topupDiamond: number;
	/**充值金币数量*/ readonly topupCoin: number;
}
export type Fundtable2Tbl = {
	/**ID*/ readonly id: number;
	/**天数*/ readonly day: number;
	/**免费奖励ID|数量*/ readonly freeGet: number[];
	/**免费钻石数量*/ readonly freeDiamond: number;
	/**免费金币数量*/ readonly freeCoin: number;
	/**充值道具ID|数量*/ readonly topupGet: number[];
	/**充值钻石数量*/ readonly topupDiamond: number;
	/**充值金币数量*/ readonly topupCoin: number;
}
export type NewYearFundTbl = {
	/**ID*/ readonly id: number;
	/**天数*/ readonly day: number;
	/**免费奖励ID|数量*/ readonly freeGet: number[];
	/**免费钻石数量*/ readonly freeDiamond: number;
	/**免费金币数量*/ readonly freeCoin: number;
	/**充值道具ID|数量*/ readonly topupGet: number[];
	/**充值钻石数量*/ readonly topupDiamond: number;
	/**充值金币数量*/ readonly topupCoin: number;
}
export type FundRewardTbl = {
	/**ID*/ readonly id: number;
	/**通行证编号*/ readonly fundCode: number;
	/**天数*/ readonly day: number;
	/**免费奖励ID|数量*/ readonly freeItem: number[];
	/**充值道具ID|数量*/ readonly rechargeItem: number[];
}
export type FundConfigTbl = {
	/**ID*/ readonly id: number;
	/**通行证编号*/ readonly fundCode: number;
	/**类型*/ readonly kind: string;
	/**对应充值id*/ readonly packageId: number;
	/**现金价值文本*/ readonly valueTxt: string;
	/**现金价值文本*/ readonly text1: string;
	/**入口按钮图片资源(NeoShop下)*/ readonly toggleImg: string;
	/**基金名*/ readonly fundName: string;
	/**基金名*/ readonly text2: string;
	/**场景入口图标资源*/ readonly entranceImg: string;
	/**窗口图片资源*/ readonly imgs: string[];
	/**活动时间*/ readonly fundTime: string[];
	/**活动时间文本*/ readonly fundTimeStr: string;
}
