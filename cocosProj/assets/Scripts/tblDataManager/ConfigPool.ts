import { BaseClass } from '../BaseClass';
import { TableType } from './TableConsts';
import { ConfigBase } from '../ConfigBase';
import GameDataManager from '../DataManager/GameDataManager';
import { AchievementMissionTbl } from './AchievementMissionTbl';
import { ActivityGatherTbl } from './ActivityGatherTbl';
import { ActivityGatherFreeTbl } from './ActivityGatherFreeTbl';
import { AncientTreeLevelTbl } from './AncientTreeLevelTbl';
import { AncientTreePeriodTbl } from './AncientTreePeriodTbl';
import { AreanaDailyRewardTbl } from './AreanaDailyRewardTbl';
import { AreanaRankRewardTbl } from './AreanaRankRewardTbl';
import { AreanaShopTbl } from './AreanaShopTbl';
import { ArenaDailyPointRewardTbl } from './ArenaDailyPointRewardTbl';
import { ArenaPointRewardTbl } from './ArenaPointRewardTbl';
import { BanquetLvRewardTbl } from './BanquetLvRewardTbl';
import { BanquetRankRewardTbl } from './BanquetRankRewardTbl';
import { BanquetShopTbl } from './BanquetShopTbl';
import { BanquetTaskTbl } from './BanquetTaskTbl';
import { BanquetTeamBuyTbl } from './BanquetTeamBuyTbl';
import { BattleAddBuffTbl } from './BattleAddBuffTbl';
import { BattleAddMarkTbl } from './BattleAddMarkTbl';
import { BattleAddStateTbl } from './BattleAddStateTbl';
import { BattleDamageTbl } from './BattleDamageTbl';
import { BattleMapTbl } from './BattleMapTbl';
import { BattlePassiveTbl } from './BattlePassiveTbl';
import { BattleRandomBuffTbl } from './BattleRandomBuffTbl';
import { BattleRecoverTbl } from './BattleRecoverTbl';
import { BattleSkillTbl } from './BattleSkillTbl';
import { BossOrderRewardTbl } from './BossOrderRewardTbl';
import { BuffConfigTbl } from './BuffConfigTbl';
import { CatVendorAwardTbl } from './CatVendorAwardTbl';
import { CatVendorShopTbl } from './CatVendorShopTbl';
import { CatVendorTaskTbl } from './CatVendorTaskTbl';
import { ChallengeHangupTbl } from './ChallengeHangupTbl';
import { ChallengePassInfoTbl } from './ChallengePassInfoTbl';
import { ChallengePassMapTbl } from './ChallengePassMapTbl';
import { ChallengePassMonsterTbl } from './ChallengePassMonsterTbl';
import { ChargeTbl } from './ChargeTbl';
import { CollectionTbl } from './CollectionTbl';
import { CollectionBuffTbl } from './CollectionBuffTbl';
import { CollectionExpTbl } from './CollectionExpTbl';
import { ContinuedPackageTbl } from './ContinuedPackageTbl';
import { CumulativeRechargeTbl } from './CumulativeRechargeTbl';
import { DailyMissionTbl } from './DailyMissionTbl';
import { DayBagGiftTbl } from './DayBagGiftTbl';
import { DialogueTbl } from './DialogueTbl';
import { EmployeeTbl } from './EmployeeTbl';
import { EmployeeCollectionTbl } from './EmployeeCollectionTbl';
import { EmployeeCollectionLevelRewardTbl } from './EmployeeCollectionLevelRewardTbl';
import { EmployeeCollectionPointTbl } from './EmployeeCollectionPointTbl';
import { EmployeeExpTbl } from './EmployeeExpTbl';
import { EmployeeFragTbl } from './EmployeeFragTbl';
import { EmployeePrefixTbl } from './EmployeePrefixTbl';
import { EmployeePropertyEffectTbl } from './EmployeePropertyEffectTbl';
import { EmployeeStatueSlotTbl } from './EmployeeStatueSlotTbl';
import { EnemyBattleTbl } from './EnemyBattleTbl';
import { EnemyShopTbl } from './EnemyShopTbl';
import { EventTbl } from './EventTbl';
import { EventMapTbl } from './EventMapTbl';
import { ExchangeShopTbl } from './ExchangeShopTbl';
import { ExchangeTaskTbl } from './ExchangeTaskTbl';
import { FacilityTbl } from './FacilityTbl';
import { FacilityAttrTbl } from './FacilityAttrTbl';
import { FirstpackageTbl } from './FirstpackageTbl';
import { FlowerTbl } from './FlowerTbl';
import { FlowerSkillTbl } from './FlowerSkillTbl';
import { ForceGuideTbl } from './ForceGuideTbl';
import { FormulaAttrTbl } from './FormulaAttrTbl';
import { FundConfigTbl } from './FundConfigTbl';
import { FundRewardTbl } from './FundRewardTbl';
import { FundtableTbl } from './FundtableTbl';
import { Fundtable2Tbl } from './Fundtable2Tbl';
import { GameConfigTbl } from './GameConfigTbl';
import { GlobalActivityGatherTbl } from './GlobalActivityGatherTbl';
import { GreenHouseUnlockTbl } from './GreenHouseUnlockTbl';
import { IntegralChestTbl } from './IntegralChestTbl';
import { IntegralRewardTbl } from './IntegralRewardTbl';
import { IntegralTaskTbl } from './IntegralTaskTbl';
import { JigsawPngTbl } from './JigsawPngTbl';
import { LevelPackageTbl } from './LevelPackageTbl';
import { LuckySpinTbl } from './LuckySpinTbl';
import { LuckySpinshopTbl } from './LuckySpinshopTbl';
import { ManorForceGuideTbl } from './ManorForceGuideTbl';
import { ManorMakeFormulaTbl } from './ManorMakeFormulaTbl';
import { ManorShopTbl } from './ManorShopTbl';
import { MaterialTbl } from './MaterialTbl';
import { MaterialShopTbl } from './MaterialShopTbl';
import { MineBattleMapTbl } from './MineBattleMapTbl';
import { MineMapAreaTbl } from './MineMapAreaTbl';
import { MineMonsterTbl } from './MineMonsterTbl';
import { MineRewardTbl } from './MineRewardTbl';
import { MineShopTbl } from './MineShopTbl';
import { MiniGameAwardTbl } from './MiniGameAwardTbl';
import { MissionTbl } from './MissionTbl';
import { MissionLvTbl } from './MissionLvTbl';
import { MonsterTbl } from './MonsterTbl';
import { NewActivityTbl } from './NewActivityTbl';
import { NewBagGiftTbl } from './NewBagGiftTbl';
import { NewbieTaskTbl } from './NewbieTaskTbl';
import { NewbieTaskAwardTbl } from './NewbieTaskAwardTbl';
import { NewPackageTbl } from './NewPackageTbl';
import { NewPlayerPackageTbl } from './NewPlayerPackageTbl';
import { NewPlayerRisePackageTbl } from './NewPlayerRisePackageTbl';
import { NewPlayerSevenDayConfigTbl } from './NewPlayerSevenDayConfigTbl';
import { NewPlayerSevenDayMissionTbl } from './NewPlayerSevenDayMissionTbl';
import { NewPlayerSevenDayRewardTbl } from './NewPlayerSevenDayRewardTbl';
import { NewsTbl } from './NewsTbl';
import { NewTalentEffectTbl } from './NewTalentEffectTbl';
import { NewYearFundTbl } from './NewYearFundTbl';
import { NewYearjigsawTbl } from './NewYearjigsawTbl';
import { NewYearMissionTbl } from './NewYearMissionTbl';
import { PackRuleTbl } from './PackRuleTbl';
import { PeakArenaRewardTbl } from './PeakArenaRewardTbl';
import { PeakArenaShopTbl } from './PeakArenaShopTbl';
import { PetTbl } from './PetTbl';
import { PetEggsTbl } from './PetEggsTbl';
import { PetRankUpTbl } from './PetRankUpTbl';
import { PetSeedlingTbl } from './PetSeedlingTbl';
import { PetSkillTbl } from './PetSkillTbl';
import { PlantSeedlingTbl } from './PlantSeedlingTbl';
import { PlantUnlockTbl } from './PlantUnlockTbl';
import { RaceCaveTbl } from './RaceCaveTbl';
import { RaceChallengeRankingTbl } from './RaceChallengeRankingTbl';
import { RaceEnemyTbl } from './RaceEnemyTbl';
import { RaceFacilityAttrTbl } from './RaceFacilityAttrTbl';
import { RaceFormulaAttrTbl } from './RaceFormulaAttrTbl';
import { RaceMissionTbl } from './RaceMissionTbl';
import { RaceMonsterTbl } from './RaceMonsterTbl';
import { RaceRankRewardTbl } from './RaceRankRewardTbl';
import { RaceShopTbl } from './RaceShopTbl';
import { RaceTeamRewardTbl } from './RaceTeamRewardTbl';
import { RadarBossTbl } from './RadarBossTbl';
import { RadarMapTbl } from './RadarMapTbl';
import { RadarMonsterTbl } from './RadarMonsterTbl';
import { RadarOrderTbl } from './RadarOrderTbl';
import { RadarOrderTextTbl } from './RadarOrderTextTbl';
import { RadarResourceTbl } from './RadarResourceTbl';
import { RadarTechTbl } from './RadarTechTbl';
import { RadarTechBuffTbl } from './RadarTechBuffTbl';
import { RecruitActivityConfigTbl } from './RecruitActivityConfigTbl';
import { RecruitActivityRewardTbl } from './RecruitActivityRewardTbl';
import { RecruitMissionTbl } from './RecruitMissionTbl';
import { ReShopTbl } from './ReShopTbl';
import { RubbishRewardTbl } from './RubbishRewardTbl';
import { RuleTextTbl } from './RuleTextTbl';
import { SaleStationBuffTbl } from './SaleStationBuffTbl';
import { SaleStationComboTbl } from './SaleStationComboTbl';
import { SaleStationConfigTbl } from './SaleStationConfigTbl';
import { SaleStationJobTbl } from './SaleStationJobTbl';
import { SaleStationTechTbl } from './SaleStationTechTbl';
import { SaleStationTechBuffTbl } from './SaleStationTechBuffTbl';
import { SeedTbl } from './SeedTbl';
import { SignInTbl } from './SignInTbl';
import { SkillsTbl } from './SkillsTbl';
import { SmallTreasuryTbl } from './SmallTreasuryTbl';
import { StarBattleTbl } from './StarBattleTbl';
import { StatueTbl } from './StatueTbl';
import { StatueItemTbl } from './StatueItemTbl';
import { StatueQualityTbl } from './StatueQualityTbl';
import { StatueUpLevelTbl } from './StatueUpLevelTbl';
import { SubAchievementMissionTbl } from './SubAchievementMissionTbl';
import { SurmountTbl } from './SurmountTbl';
import { SurmountConsumeTbl } from './SurmountConsumeTbl';
import { SystemUnlockTbl } from './SystemUnlockTbl';
import { TalentEffectTbl } from './TalentEffectTbl';
import { ThiefRewardTbl } from './ThiefRewardTbl';
import { TowerChallengeTbl } from './TowerChallengeTbl';
import { TowerMonsterTbl } from './TowerMonsterTbl';
import { TreasureChestTbl } from './TreasureChestTbl';
import { TreasureChestPointTbl } from './TreasureChestPointTbl';
import { UpStarTbl } from './UpStarTbl';
import { VideoRewardTbl } from './VideoRewardTbl';
import { WarOrderTbl } from './WarOrderTbl';
import { WarOrderConfigTbl } from './WarOrderConfigTbl';
import { WeekendGiftTbl } from './WeekendGiftTbl';
import { YearBeastTbl } from './YearBeastTbl';
import { YearMonsterTbl } from './YearMonsterTbl';


import VersionControl from '../HotUpdate/VersionControl';
import GameDef from '../Config/GameDef';
import WindowHelper from '../Helper/WindowHelper';

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConfigPool extends BaseClass {

	private onConfigLoadComplete:Function;
	private onConfigLoadProgress:Function;
	private onResourceLoadTarget:any;
	private idx :number=0;
	private configURL:string;
	public constructor() {
		super();
	}

	private loadList:string[] =["AchievementMission.json","ActivityGather.json","ActivityGatherFree.json","AncientTreeLevel.json","AncientTreePeriod.json","AreanaDailyReward.json","AreanaRankReward.json","AreanaShop.json","ArenaDailyPointReward.json","ArenaPointReward.json","BanquetLvReward.json","BanquetRankReward.json","BanquetShop.json","BanquetTask.json","BanquetTeamBuy.json","BattleAddBuff.json","BattleAddMark.json","BattleAddState.json","BattleDamage.json","BattleMap.json","BattlePassive.json","BattleRandomBuff.json","BattleRecover.json","BattleSkill.json","BossOrderReward.json","BuffConfig.json","CatVendorAward.json","CatVendorShop.json","CatVendorTask.json","ChallengeHangup.json","ChallengePassInfo.json","ChallengePassMap.json","ChallengePassMonster.json","Charge.json","Collection.json","CollectionBuff.json","CollectionExp.json","ContinuedPackage.json","CumulativeRecharge.json","DailyMission.json","DayBagGift.json","Dialogue.json","Employee.json","EmployeeCollection.json","EmployeeCollectionLevelReward.json","EmployeeCollectionPoint.json","EmployeeExp.json","EmployeeFrag.json","EmployeePrefix.json","EmployeePropertyEffect.json","EmployeeStatueSlot.json","EnemyBattle.json","EnemyShop.json","Event.json","EventMap.json","ExchangeShop.json","ExchangeTask.json","Facility.json","FacilityAttr.json","Firstpackage.json","Flower.json","FlowerSkill.json","ForceGuide.json","FormulaAttr.json","FundConfig.json","FundReward.json","Fundtable.json","Fundtable2.json","GameConfig.json","GlobalActivityGather.json","GreenHouseUnlock.json","IntegralChest.json","IntegralReward.json","IntegralTask.json","JigsawPng.json","LevelPackage.json","LuckySpin.json","LuckySpinshop.json","ManorForceGuide.json","ManorMakeFormula.json","ManorShop.json","Material.json","MaterialShop.json","MineBattleMap.json","MineMapArea.json","MineMonster.json","MineReward.json","MineShop.json","MiniGameAward.json","Mission.json","MissionLv.json","Monster.json","NewActivity.json","NewBagGift.json","NewbieTask.json","NewbieTaskAward.json","NewPackage.json","NewPlayerPackage.json","NewPlayerRisePackage.json","NewPlayerSevenDayConfig.json","NewPlayerSevenDayMission.json","NewPlayerSevenDayReward.json","News.json","NewTalentEffect.json","NewYearFund.json","NewYearjigsaw.json","NewYearMission.json","PackRule.json","PeakArenaReward.json","PeakArenaShop.json","Pet.json","PetEggs.json","PetRankUp.json","PetSeedling.json","PetSkill.json","PlantSeedling.json","PlantUnlock.json","RaceCave.json","RaceChallengeRanking.json","RaceEnemy.json","RaceFacilityAttr.json","RaceFormulaAttr.json","RaceMission.json","RaceMonster.json","RaceRankReward.json","RaceShop.json","RaceTeamReward.json","RadarBoss.json","RadarMap.json","RadarMonster.json","RadarOrder.json","RadarOrderText.json","RadarResource.json","RadarTech.json","RadarTechBuff.json","RecruitActivityConfig.json","RecruitActivityReward.json","RecruitMission.json","ReShop.json","RubbishReward.json","RuleText.json","SaleStationBuff.json","SaleStationCombo.json","SaleStationConfig.json","SaleStationJob.json","SaleStationTech.json","SaleStationTechBuff.json","Seed.json","SignIn.json","Skills.json","SmallTreasury.json","StarBattle.json","Statue.json","StatueItem.json","StatueQuality.json","StatueUpLevel.json","SubAchievementMission.json","Surmount.json","SurmountConsume.json","SystemUnlock.json","TalentEffect.json","ThiefReward.json","TowerChallenge.json","TowerMonster.json","TreasureChest.json","TreasureChestPoint.json","UpStar.json","VideoReward.json","WarOrder.json","WarOrderConfig.json","WeekendGift.json","YearBeast.json","YearMonster.json"];

	private datas ={};

	public startLoadTbl(cb?: Function) {
		return new Promise<void>((resolve, reject) => {
			if (GameDef.SystemInclude.loadRemoteTable) {
				VersionControl.s_instance.getTableData((data) => {
					this.loadList.forEach((tableName, type) => {
						this.doConfig(type, data[tableName + '.txt']);
					})
					resolve();
				}, () => {
					WindowHelper.s_instance.openWnd(
						'CommonConfirm',
						null,
						['gkey_5821', () => { cc.game.restart() }, () => { cc.game.end() }, 'gkey_5804', 'gkey_5805']
					);
					return reject();
				})
			} else {
				cc.resources.loadDir('Table', cc.TextAsset, (progress, total, item) => {
					if (cb) cb(progress / total / 4);
				}, (err, assets) => {
					if (err == null) {
						for (var i = 0; i < assets.length; ++i) {
							let type = this.loadList.findIndex(str => str == assets[i].name);
							this.doConfig(type, assets[i]['text']);
						}
						return resolve();
					} else {
						return reject();
					}
				});
			}
		})
	}

    private doConfig(idx:number,str:string):void
    {
        var strs:string[] = str.split("\n");

		var obj = {};
        var tem=this.getConfig(idx);
		for(var i=3;i<strs.length;i++)
		{
			var config=tem.create();
            config.init(strs[i]);
            if(isNaN(config.id))
                continue;
			obj[config.id] = config;
		}
		this.datas[idx] =obj;
    }

	public getConfig(idx:number):ConfigBase
	{
		var config :ConfigBase;
		switch(idx)
		{
			case TableType.AchievementMission:
				config=new AchievementMissionTbl()
				break;
			case TableType.ActivityGather:
				config=new ActivityGatherTbl()
				break;
			case TableType.ActivityGatherFree:
				config=new ActivityGatherFreeTbl()
				break;
			case TableType.AncientTreeLevel:
				config=new AncientTreeLevelTbl()
				break;
			case TableType.AncientTreePeriod:
				config=new AncientTreePeriodTbl()
				break;
			case TableType.AreanaDailyReward:
				config=new AreanaDailyRewardTbl()
				break;
			case TableType.AreanaRankReward:
				config=new AreanaRankRewardTbl()
				break;
			case TableType.AreanaShop:
				config=new AreanaShopTbl()
				break;
			case TableType.ArenaDailyPointReward:
				config=new ArenaDailyPointRewardTbl()
				break;
			case TableType.ArenaPointReward:
				config=new ArenaPointRewardTbl()
				break;
			case TableType.BanquetLvReward:
				config=new BanquetLvRewardTbl()
				break;
			case TableType.BanquetRankReward:
				config=new BanquetRankRewardTbl()
				break;
			case TableType.BanquetShop:
				config=new BanquetShopTbl()
				break;
			case TableType.BanquetTask:
				config=new BanquetTaskTbl()
				break;
			case TableType.BanquetTeamBuy:
				config=new BanquetTeamBuyTbl()
				break;
			case TableType.BattleAddBuff:
				config=new BattleAddBuffTbl()
				break;
			case TableType.BattleAddMark:
				config=new BattleAddMarkTbl()
				break;
			case TableType.BattleAddState:
				config=new BattleAddStateTbl()
				break;
			case TableType.BattleDamage:
				config=new BattleDamageTbl()
				break;
			case TableType.BattleMap:
				config=new BattleMapTbl()
				break;
			case TableType.BattlePassive:
				config=new BattlePassiveTbl()
				break;
			case TableType.BattleRandomBuff:
				config=new BattleRandomBuffTbl()
				break;
			case TableType.BattleRecover:
				config=new BattleRecoverTbl()
				break;
			case TableType.BattleSkill:
				config=new BattleSkillTbl()
				break;
			case TableType.BossOrderReward:
				config=new BossOrderRewardTbl()
				break;
			case TableType.BuffConfig:
				config=new BuffConfigTbl()
				break;
			case TableType.CatVendorAward:
				config=new CatVendorAwardTbl()
				break;
			case TableType.CatVendorShop:
				config=new CatVendorShopTbl()
				break;
			case TableType.CatVendorTask:
				config=new CatVendorTaskTbl()
				break;
			case TableType.ChallengeHangup:
				config=new ChallengeHangupTbl()
				break;
			case TableType.ChallengePassInfo:
				config=new ChallengePassInfoTbl()
				break;
			case TableType.ChallengePassMap:
				config=new ChallengePassMapTbl()
				break;
			case TableType.ChallengePassMonster:
				config=new ChallengePassMonsterTbl()
				break;
			case TableType.Charge:
				config=new ChargeTbl()
				break;
			case TableType.Collection:
				config=new CollectionTbl()
				break;
			case TableType.CollectionBuff:
				config=new CollectionBuffTbl()
				break;
			case TableType.CollectionExp:
				config=new CollectionExpTbl()
				break;
			case TableType.ContinuedPackage:
				config=new ContinuedPackageTbl()
				break;
			case TableType.CumulativeRecharge:
				config=new CumulativeRechargeTbl()
				break;
			case TableType.DailyMission:
				config=new DailyMissionTbl()
				break;
			case TableType.DayBagGift:
				config=new DayBagGiftTbl()
				break;
			case TableType.Dialogue:
				config=new DialogueTbl()
				break;
			case TableType.Employee:
				config=new EmployeeTbl()
				break;
			case TableType.EmployeeCollection:
				config=new EmployeeCollectionTbl()
				break;
			case TableType.EmployeeCollectionLevelReward:
				config=new EmployeeCollectionLevelRewardTbl()
				break;
			case TableType.EmployeeCollectionPoint:
				config=new EmployeeCollectionPointTbl()
				break;
			case TableType.EmployeeExp:
				config=new EmployeeExpTbl()
				break;
			case TableType.EmployeeFrag:
				config=new EmployeeFragTbl()
				break;
			case TableType.EmployeePrefix:
				config=new EmployeePrefixTbl()
				break;
			case TableType.EmployeePropertyEffect:
				config=new EmployeePropertyEffectTbl()
				break;
			case TableType.EmployeeStatueSlot:
				config=new EmployeeStatueSlotTbl()
				break;
			case TableType.EnemyBattle:
				config=new EnemyBattleTbl()
				break;
			case TableType.EnemyShop:
				config=new EnemyShopTbl()
				break;
			case TableType.Event:
				config=new EventTbl()
				break;
			case TableType.EventMap:
				config=new EventMapTbl()
				break;
			case TableType.ExchangeShop:
				config=new ExchangeShopTbl()
				break;
			case TableType.ExchangeTask:
				config=new ExchangeTaskTbl()
				break;
			case TableType.Facility:
				config=new FacilityTbl()
				break;
			case TableType.FacilityAttr:
				config=new FacilityAttrTbl()
				break;
			case TableType.Firstpackage:
				config=new FirstpackageTbl()
				break;
			case TableType.Flower:
				config=new FlowerTbl()
				break;
			case TableType.FlowerSkill:
				config=new FlowerSkillTbl()
				break;
			case TableType.ForceGuide:
				config=new ForceGuideTbl()
				break;
			case TableType.FormulaAttr:
				config=new FormulaAttrTbl()
				break;
			case TableType.FundConfig:
				config=new FundConfigTbl()
				break;
			case TableType.FundReward:
				config=new FundRewardTbl()
				break;
			case TableType.Fundtable:
				config=new FundtableTbl()
				break;
			case TableType.Fundtable2:
				config=new Fundtable2Tbl()
				break;
			case TableType.GameConfig:
				config=new GameConfigTbl()
				break;
			case TableType.GlobalActivityGather:
				config=new GlobalActivityGatherTbl()
				break;
			case TableType.GreenHouseUnlock:
				config=new GreenHouseUnlockTbl()
				break;
			case TableType.IntegralChest:
				config=new IntegralChestTbl()
				break;
			case TableType.IntegralReward:
				config=new IntegralRewardTbl()
				break;
			case TableType.IntegralTask:
				config=new IntegralTaskTbl()
				break;
			case TableType.JigsawPng:
				config=new JigsawPngTbl()
				break;
			case TableType.LevelPackage:
				config=new LevelPackageTbl()
				break;
			case TableType.LuckySpin:
				config=new LuckySpinTbl()
				break;
			case TableType.LuckySpinshop:
				config=new LuckySpinshopTbl()
				break;
			case TableType.ManorForceGuide:
				config=new ManorForceGuideTbl()
				break;
			case TableType.ManorMakeFormula:
				config=new ManorMakeFormulaTbl()
				break;
			case TableType.ManorShop:
				config=new ManorShopTbl()
				break;
			case TableType.Material:
				config=new MaterialTbl()
				break;
			case TableType.MaterialShop:
				config=new MaterialShopTbl()
				break;
			case TableType.MineBattleMap:
				config=new MineBattleMapTbl()
				break;
			case TableType.MineMapArea:
				config=new MineMapAreaTbl()
				break;
			case TableType.MineMonster:
				config=new MineMonsterTbl()
				break;
			case TableType.MineReward:
				config=new MineRewardTbl()
				break;
			case TableType.MineShop:
				config=new MineShopTbl()
				break;
			case TableType.MiniGameAward:
				config=new MiniGameAwardTbl()
				break;
			case TableType.Mission:
				config=new MissionTbl()
				break;
			case TableType.MissionLv:
				config=new MissionLvTbl()
				break;
			case TableType.Monster:
				config=new MonsterTbl()
				break;
			case TableType.NewActivity:
				config=new NewActivityTbl()
				break;
			case TableType.NewBagGift:
				config=new NewBagGiftTbl()
				break;
			case TableType.NewbieTask:
				config=new NewbieTaskTbl()
				break;
			case TableType.NewbieTaskAward:
				config=new NewbieTaskAwardTbl()
				break;
			case TableType.NewPackage:
				config=new NewPackageTbl()
				break;
			case TableType.NewPlayerPackage:
				config=new NewPlayerPackageTbl()
				break;
			case TableType.NewPlayerRisePackage:
				config=new NewPlayerRisePackageTbl()
				break;
			case TableType.NewPlayerSevenDayConfig:
				config=new NewPlayerSevenDayConfigTbl()
				break;
			case TableType.NewPlayerSevenDayMission:
				config=new NewPlayerSevenDayMissionTbl()
				break;
			case TableType.NewPlayerSevenDayReward:
				config=new NewPlayerSevenDayRewardTbl()
				break;
			case TableType.News:
				config=new NewsTbl()
				break;
			case TableType.NewTalentEffect:
				config=new NewTalentEffectTbl()
				break;
			case TableType.NewYearFund:
				config=new NewYearFundTbl()
				break;
			case TableType.NewYearjigsaw:
				config=new NewYearjigsawTbl()
				break;
			case TableType.NewYearMission:
				config=new NewYearMissionTbl()
				break;
			case TableType.PackRule:
				config=new PackRuleTbl()
				break;
			case TableType.PeakArenaReward:
				config=new PeakArenaRewardTbl()
				break;
			case TableType.PeakArenaShop:
				config=new PeakArenaShopTbl()
				break;
			case TableType.Pet:
				config=new PetTbl()
				break;
			case TableType.PetEggs:
				config=new PetEggsTbl()
				break;
			case TableType.PetRankUp:
				config=new PetRankUpTbl()
				break;
			case TableType.PetSeedling:
				config=new PetSeedlingTbl()
				break;
			case TableType.PetSkill:
				config=new PetSkillTbl()
				break;
			case TableType.PlantSeedling:
				config=new PlantSeedlingTbl()
				break;
			case TableType.PlantUnlock:
				config=new PlantUnlockTbl()
				break;
			case TableType.RaceCave:
				config=new RaceCaveTbl()
				break;
			case TableType.RaceChallengeRanking:
				config=new RaceChallengeRankingTbl()
				break;
			case TableType.RaceEnemy:
				config=new RaceEnemyTbl()
				break;
			case TableType.RaceFacilityAttr:
				config=new RaceFacilityAttrTbl()
				break;
			case TableType.RaceFormulaAttr:
				config=new RaceFormulaAttrTbl()
				break;
			case TableType.RaceMission:
				config=new RaceMissionTbl()
				break;
			case TableType.RaceMonster:
				config=new RaceMonsterTbl()
				break;
			case TableType.RaceRankReward:
				config=new RaceRankRewardTbl()
				break;
			case TableType.RaceShop:
				config=new RaceShopTbl()
				break;
			case TableType.RaceTeamReward:
				config=new RaceTeamRewardTbl()
				break;
			case TableType.RadarBoss:
				config=new RadarBossTbl()
				break;
			case TableType.RadarMap:
				config=new RadarMapTbl()
				break;
			case TableType.RadarMonster:
				config=new RadarMonsterTbl()
				break;
			case TableType.RadarOrder:
				config=new RadarOrderTbl()
				break;
			case TableType.RadarOrderText:
				config=new RadarOrderTextTbl()
				break;
			case TableType.RadarResource:
				config=new RadarResourceTbl()
				break;
			case TableType.RadarTech:
				config=new RadarTechTbl()
				break;
			case TableType.RadarTechBuff:
				config=new RadarTechBuffTbl()
				break;
			case TableType.RecruitActivityConfig:
				config=new RecruitActivityConfigTbl()
				break;
			case TableType.RecruitActivityReward:
				config=new RecruitActivityRewardTbl()
				break;
			case TableType.RecruitMission:
				config=new RecruitMissionTbl()
				break;
			case TableType.ReShop:
				config=new ReShopTbl()
				break;
			case TableType.RubbishReward:
				config=new RubbishRewardTbl()
				break;
			case TableType.RuleText:
				config=new RuleTextTbl()
				break;
			case TableType.SaleStationBuff:
				config=new SaleStationBuffTbl()
				break;
			case TableType.SaleStationCombo:
				config=new SaleStationComboTbl()
				break;
			case TableType.SaleStationConfig:
				config=new SaleStationConfigTbl()
				break;
			case TableType.SaleStationJob:
				config=new SaleStationJobTbl()
				break;
			case TableType.SaleStationTech:
				config=new SaleStationTechTbl()
				break;
			case TableType.SaleStationTechBuff:
				config=new SaleStationTechBuffTbl()
				break;
			case TableType.Seed:
				config=new SeedTbl()
				break;
			case TableType.SignIn:
				config=new SignInTbl()
				break;
			case TableType.Skills:
				config=new SkillsTbl()
				break;
			case TableType.SmallTreasury:
				config=new SmallTreasuryTbl()
				break;
			case TableType.StarBattle:
				config=new StarBattleTbl()
				break;
			case TableType.Statue:
				config=new StatueTbl()
				break;
			case TableType.StatueItem:
				config=new StatueItemTbl()
				break;
			case TableType.StatueQuality:
				config=new StatueQualityTbl()
				break;
			case TableType.StatueUpLevel:
				config=new StatueUpLevelTbl()
				break;
			case TableType.SubAchievementMission:
				config=new SubAchievementMissionTbl()
				break;
			case TableType.Surmount:
				config=new SurmountTbl()
				break;
			case TableType.SurmountConsume:
				config=new SurmountConsumeTbl()
				break;
			case TableType.SystemUnlock:
				config=new SystemUnlockTbl()
				break;
			case TableType.TalentEffect:
				config=new TalentEffectTbl()
				break;
			case TableType.ThiefReward:
				config=new ThiefRewardTbl()
				break;
			case TableType.TowerChallenge:
				config=new TowerChallengeTbl()
				break;
			case TableType.TowerMonster:
				config=new TowerMonsterTbl()
				break;
			case TableType.TreasureChest:
				config=new TreasureChestTbl()
				break;
			case TableType.TreasureChestPoint:
				config=new TreasureChestPointTbl()
				break;
			case TableType.UpStar:
				config=new UpStarTbl()
				break;
			case TableType.VideoReward:
				config=new VideoRewardTbl()
				break;
			case TableType.WarOrder:
				config=new WarOrderTbl()
				break;
			case TableType.WarOrderConfig:
				config=new WarOrderConfigTbl()
				break;
			case TableType.WeekendGift:
				config=new WeekendGiftTbl()
				break;
			case TableType.YearBeast:
				config=new YearBeastTbl()
				break;
			case TableType.YearMonster:
				config=new YearMonsterTbl()
				break;
		}

		return config;
	}

    private load(type:TableType):void
    {
		cc.resources.load('Table/'+this.loadList[type], cc.TextAsset, function(err, asset){
			this.doConfig(type,asset.text);
		}.bind(this));
    }


	public getAllConfig(type:TableType):Object
	{
        if(this.datas[type]==null)
            this.load(type);
		return this.datas[type];

	}

	public getConfigById(type:TableType,id:number):ConfigBase
	{
         if(this.datas[type]==null)
            this.load(type);
		return this.datas[type][id] as ConfigBase;
	}

	public getAchievementMissionTblById(id:number):AchievementMissionTbl
	{
		return this.getConfigById(TableType.AchievementMission,id) as AchievementMissionTbl;
	}
	public getAllAchievementMissionTbl():Object
	{
		return this.getAllConfig(TableType.AchievementMission) as Object;
	}
	public getActivityGatherTblById(id:number):ActivityGatherTbl
	{
		return this.getConfigById(TableType.ActivityGather,id) as ActivityGatherTbl;
	}
	public getAllActivityGatherTbl():Object
	{
		return this.getAllConfig(TableType.ActivityGather) as Object;
	}
	public getActivityGatherFreeTblById(id:number):ActivityGatherFreeTbl
	{
		return this.getConfigById(TableType.ActivityGatherFree,id) as ActivityGatherFreeTbl;
	}
	public getAllActivityGatherFreeTbl():Object
	{
		return this.getAllConfig(TableType.ActivityGatherFree) as Object;
	}
	public getAncientTreeLevelTblById(id:number):AncientTreeLevelTbl
	{
		return this.getConfigById(TableType.AncientTreeLevel,id) as AncientTreeLevelTbl;
	}
	public getAllAncientTreeLevelTbl():Object
	{
		return this.getAllConfig(TableType.AncientTreeLevel) as Object;
	}
	public getAncientTreePeriodTblById(id:number):AncientTreePeriodTbl
	{
		return this.getConfigById(TableType.AncientTreePeriod,id) as AncientTreePeriodTbl;
	}
	public getAllAncientTreePeriodTbl():Object
	{
		return this.getAllConfig(TableType.AncientTreePeriod) as Object;
	}
	public getAreanaDailyRewardTblById(id:number):AreanaDailyRewardTbl
	{
		return this.getConfigById(TableType.AreanaDailyReward,id) as AreanaDailyRewardTbl;
	}
	public getAllAreanaDailyRewardTbl():Object
	{
		return this.getAllConfig(TableType.AreanaDailyReward) as Object;
	}
	public getAreanaRankRewardTblById(id:number):AreanaRankRewardTbl
	{
		return this.getConfigById(TableType.AreanaRankReward,id) as AreanaRankRewardTbl;
	}
	public getAllAreanaRankRewardTbl():Object
	{
		return this.getAllConfig(TableType.AreanaRankReward) as Object;
	}
	public getAreanaShopTblById(id:number):AreanaShopTbl
	{
		return this.getConfigById(TableType.AreanaShop,id) as AreanaShopTbl;
	}
	public getAllAreanaShopTbl():Object
	{
		return this.getAllConfig(TableType.AreanaShop) as Object;
	}
	public getArenaDailyPointRewardTblById(id:number):ArenaDailyPointRewardTbl
	{
		return this.getConfigById(TableType.ArenaDailyPointReward,id) as ArenaDailyPointRewardTbl;
	}
	public getAllArenaDailyPointRewardTbl():Object
	{
		return this.getAllConfig(TableType.ArenaDailyPointReward) as Object;
	}
	public getArenaPointRewardTblById(id:number):ArenaPointRewardTbl
	{
		return this.getConfigById(TableType.ArenaPointReward,id) as ArenaPointRewardTbl;
	}
	public getAllArenaPointRewardTbl():Object
	{
		return this.getAllConfig(TableType.ArenaPointReward) as Object;
	}
	public getBanquetLvRewardTblById(id:number):BanquetLvRewardTbl
	{
		return this.getConfigById(TableType.BanquetLvReward,id) as BanquetLvRewardTbl;
	}
	public getAllBanquetLvRewardTbl():Object
	{
		return this.getAllConfig(TableType.BanquetLvReward) as Object;
	}
	public getBanquetRankRewardTblById(id:number):BanquetRankRewardTbl
	{
		return this.getConfigById(TableType.BanquetRankReward,id) as BanquetRankRewardTbl;
	}
	public getAllBanquetRankRewardTbl():Object
	{
		return this.getAllConfig(TableType.BanquetRankReward) as Object;
	}
	public getBanquetShopTblById(id:number):BanquetShopTbl
	{
		return this.getConfigById(TableType.BanquetShop,id) as BanquetShopTbl;
	}
	public getAllBanquetShopTbl():Object
	{
		return this.getAllConfig(TableType.BanquetShop) as Object;
	}
	public getBanquetTaskTblById(id:number):BanquetTaskTbl
	{
		return this.getConfigById(TableType.BanquetTask,id) as BanquetTaskTbl;
	}
	public getAllBanquetTaskTbl():Object
	{
		return this.getAllConfig(TableType.BanquetTask) as Object;
	}
	public getBanquetTeamBuyTblById(id:number):BanquetTeamBuyTbl
	{
		return this.getConfigById(TableType.BanquetTeamBuy,id) as BanquetTeamBuyTbl;
	}
	public getAllBanquetTeamBuyTbl():Object
	{
		return this.getAllConfig(TableType.BanquetTeamBuy) as Object;
	}
	public getBattleAddBuffTblById(id:number):BattleAddBuffTbl
	{
		return this.getConfigById(TableType.BattleAddBuff,id) as BattleAddBuffTbl;
	}
	public getAllBattleAddBuffTbl():Object
	{
		return this.getAllConfig(TableType.BattleAddBuff) as Object;
	}
	public getBattleAddMarkTblById(id:number):BattleAddMarkTbl
	{
		return this.getConfigById(TableType.BattleAddMark,id) as BattleAddMarkTbl;
	}
	public getAllBattleAddMarkTbl():Object
	{
		return this.getAllConfig(TableType.BattleAddMark) as Object;
	}
	public getBattleAddStateTblById(id:number):BattleAddStateTbl
	{
		return this.getConfigById(TableType.BattleAddState,id) as BattleAddStateTbl;
	}
	public getAllBattleAddStateTbl():Object
	{
		return this.getAllConfig(TableType.BattleAddState) as Object;
	}
	public getBattleDamageTblById(id:number):BattleDamageTbl
	{
		return this.getConfigById(TableType.BattleDamage,id) as BattleDamageTbl;
	}
	public getAllBattleDamageTbl():Object
	{
		return this.getAllConfig(TableType.BattleDamage) as Object;
	}
	public getBattleMapTblById(id:number):BattleMapTbl
	{
		return this.getConfigById(TableType.BattleMap,id) as BattleMapTbl;
	}
	public getAllBattleMapTbl():Object
	{
		return this.getAllConfig(TableType.BattleMap) as Object;
	}
	public getBattlePassiveTblById(id:number):BattlePassiveTbl
	{
		return this.getConfigById(TableType.BattlePassive,id) as BattlePassiveTbl;
	}
	public getAllBattlePassiveTbl():Object
	{
		return this.getAllConfig(TableType.BattlePassive) as Object;
	}
	public getBattleRandomBuffTblById(id:number):BattleRandomBuffTbl
	{
		return this.getConfigById(TableType.BattleRandomBuff,id) as BattleRandomBuffTbl;
	}
	public getAllBattleRandomBuffTbl():Object
	{
		return this.getAllConfig(TableType.BattleRandomBuff) as Object;
	}
	public getBattleRecoverTblById(id:number):BattleRecoverTbl
	{
		return this.getConfigById(TableType.BattleRecover,id) as BattleRecoverTbl;
	}
	public getAllBattleRecoverTbl():Object
	{
		return this.getAllConfig(TableType.BattleRecover) as Object;
	}
	public getBattleSkillTblById(id:number):BattleSkillTbl
	{
		return this.getConfigById(TableType.BattleSkill,id) as BattleSkillTbl;
	}
	public getAllBattleSkillTbl():Object
	{
		return this.getAllConfig(TableType.BattleSkill) as Object;
	}
	public getBossOrderRewardTblById(id:number):BossOrderRewardTbl
	{
		return this.getConfigById(TableType.BossOrderReward,id) as BossOrderRewardTbl;
	}
	public getAllBossOrderRewardTbl():Object
	{
		return this.getAllConfig(TableType.BossOrderReward) as Object;
	}
	public getBuffConfigTblById(id:number):BuffConfigTbl
	{
		return this.getConfigById(TableType.BuffConfig,id) as BuffConfigTbl;
	}
	public getAllBuffConfigTbl():Object
	{
		return this.getAllConfig(TableType.BuffConfig) as Object;
	}
	public getCatVendorAwardTblById(id:number):CatVendorAwardTbl
	{
		return this.getConfigById(TableType.CatVendorAward,id) as CatVendorAwardTbl;
	}
	public getAllCatVendorAwardTbl():Object
	{
		return this.getAllConfig(TableType.CatVendorAward) as Object;
	}
	public getCatVendorShopTblById(id:number):CatVendorShopTbl
	{
		return this.getConfigById(TableType.CatVendorShop,id) as CatVendorShopTbl;
	}
	public getAllCatVendorShopTbl():Object
	{
		return this.getAllConfig(TableType.CatVendorShop) as Object;
	}
	public getCatVendorTaskTblById(id:number):CatVendorTaskTbl
	{
		return this.getConfigById(TableType.CatVendorTask,id) as CatVendorTaskTbl;
	}
	public getAllCatVendorTaskTbl():Object
	{
		return this.getAllConfig(TableType.CatVendorTask) as Object;
	}
	public getChallengeHangupTblById(id:number):ChallengeHangupTbl
	{
		return this.getConfigById(TableType.ChallengeHangup,id) as ChallengeHangupTbl;
	}
	public getAllChallengeHangupTbl():Object
	{
		return this.getAllConfig(TableType.ChallengeHangup) as Object;
	}
	public getChallengePassInfoTblById(id:number):ChallengePassInfoTbl
	{
		return this.getConfigById(TableType.ChallengePassInfo,id) as ChallengePassInfoTbl;
	}
	public getAllChallengePassInfoTbl():Object
	{
		return this.getAllConfig(TableType.ChallengePassInfo) as Object;
	}
	public getChallengePassMapTblById(id:number):ChallengePassMapTbl
	{
		return this.getConfigById(TableType.ChallengePassMap,id) as ChallengePassMapTbl;
	}
	public getAllChallengePassMapTbl():Object
	{
		return this.getAllConfig(TableType.ChallengePassMap) as Object;
	}
	public getChallengePassMonsterTblById(id:number):ChallengePassMonsterTbl
	{
		return this.getConfigById(TableType.ChallengePassMonster,id) as ChallengePassMonsterTbl;
	}
	public getAllChallengePassMonsterTbl():Object
	{
		return this.getAllConfig(TableType.ChallengePassMonster) as Object;
	}
	public getChargeTblById(id:number):ChargeTbl
	{
		return this.getConfigById(TableType.Charge,id) as ChargeTbl;
	}
	public getAllChargeTbl():Object
	{
		return this.getAllConfig(TableType.Charge) as Object;
	}
	public getCollectionTblById(id:number):CollectionTbl
	{
		return this.getConfigById(TableType.Collection,id) as CollectionTbl;
	}
	public getAllCollectionTbl():Object
	{
		return this.getAllConfig(TableType.Collection) as Object;
	}
	public getCollectionBuffTblById(id:number):CollectionBuffTbl
	{
		return this.getConfigById(TableType.CollectionBuff,id) as CollectionBuffTbl;
	}
	public getAllCollectionBuffTbl():Object
	{
		return this.getAllConfig(TableType.CollectionBuff) as Object;
	}
	public getCollectionExpTblById(id:number):CollectionExpTbl
	{
		return this.getConfigById(TableType.CollectionExp,id) as CollectionExpTbl;
	}
	public getAllCollectionExpTbl():Object
	{
		return this.getAllConfig(TableType.CollectionExp) as Object;
	}
	public getContinuedPackageTblById(id:number):ContinuedPackageTbl
	{
		return this.getConfigById(TableType.ContinuedPackage,id) as ContinuedPackageTbl;
	}
	public getAllContinuedPackageTbl():Object
	{
		return this.getAllConfig(TableType.ContinuedPackage) as Object;
	}
	public getCumulativeRechargeTblById(id:number):CumulativeRechargeTbl
	{
		return this.getConfigById(TableType.CumulativeRecharge,id) as CumulativeRechargeTbl;
	}
	public getAllCumulativeRechargeTbl():Object
	{
		return this.getAllConfig(TableType.CumulativeRecharge) as Object;
	}
	public getDailyMissionTblById(id:number):DailyMissionTbl
	{
		return this.getConfigById(TableType.DailyMission,id) as DailyMissionTbl;
	}
	public getAllDailyMissionTbl():Object
	{
		return this.getAllConfig(TableType.DailyMission) as Object;
	}
	public getDayBagGiftTblById(id:number):DayBagGiftTbl
	{
		return this.getConfigById(TableType.DayBagGift,id) as DayBagGiftTbl;
	}
	public getAllDayBagGiftTbl():Object
	{
		return this.getAllConfig(TableType.DayBagGift) as Object;
	}
	public getDialogueTblById(id:number):DialogueTbl
	{
		return this.getConfigById(TableType.Dialogue,id) as DialogueTbl;
	}
	public getAllDialogueTbl():Object
	{
		return this.getAllConfig(TableType.Dialogue) as Object;
	}
	public getEmployeeTblById(id:number):EmployeeTbl
	{
		return this.getConfigById(TableType.Employee,id) as EmployeeTbl;
	}
	public getAllEmployeeTbl():Object
	{
		return this.getAllConfig(TableType.Employee) as Object;
	}
	public getEmployeeCollectionTblById(id:number):EmployeeCollectionTbl
	{
		return this.getConfigById(TableType.EmployeeCollection,id) as EmployeeCollectionTbl;
	}
	public getAllEmployeeCollectionTbl():Object
	{
		return this.getAllConfig(TableType.EmployeeCollection) as Object;
	}
	public getEmployeeCollectionLevelRewardTblById(id:number):EmployeeCollectionLevelRewardTbl
	{
		return this.getConfigById(TableType.EmployeeCollectionLevelReward,id) as EmployeeCollectionLevelRewardTbl;
	}
	public getAllEmployeeCollectionLevelRewardTbl():Object
	{
		return this.getAllConfig(TableType.EmployeeCollectionLevelReward) as Object;
	}
	public getEmployeeCollectionPointTblById(id:number):EmployeeCollectionPointTbl
	{
		return this.getConfigById(TableType.EmployeeCollectionPoint,id) as EmployeeCollectionPointTbl;
	}
	public getAllEmployeeCollectionPointTbl():Object
	{
		return this.getAllConfig(TableType.EmployeeCollectionPoint) as Object;
	}
	public getEmployeeExpTblById(id:number):EmployeeExpTbl
	{
		return this.getConfigById(TableType.EmployeeExp,id) as EmployeeExpTbl;
	}
	public getAllEmployeeExpTbl():Object
	{
		return this.getAllConfig(TableType.EmployeeExp) as Object;
	}
	public getEmployeeFragTblById(id:number):EmployeeFragTbl
	{
		return this.getConfigById(TableType.EmployeeFrag,id) as EmployeeFragTbl;
	}
	public getAllEmployeeFragTbl():Object
	{
		return this.getAllConfig(TableType.EmployeeFrag) as Object;
	}
	public getEmployeePrefixTblById(id:number):EmployeePrefixTbl
	{
		return this.getConfigById(TableType.EmployeePrefix,id) as EmployeePrefixTbl;
	}
	public getAllEmployeePrefixTbl():Object
	{
		return this.getAllConfig(TableType.EmployeePrefix) as Object;
	}
	public getEmployeePropertyEffectTblById(id:number):EmployeePropertyEffectTbl
	{
		return this.getConfigById(TableType.EmployeePropertyEffect,id) as EmployeePropertyEffectTbl;
	}
	public getAllEmployeePropertyEffectTbl():Object
	{
		return this.getAllConfig(TableType.EmployeePropertyEffect) as Object;
	}
	public getEmployeeStatueSlotTblById(id:number):EmployeeStatueSlotTbl
	{
		return this.getConfigById(TableType.EmployeeStatueSlot,id) as EmployeeStatueSlotTbl;
	}
	public getAllEmployeeStatueSlotTbl():Object
	{
		return this.getAllConfig(TableType.EmployeeStatueSlot) as Object;
	}
	public getEnemyBattleTblById(id:number):EnemyBattleTbl
	{
		return this.getConfigById(TableType.EnemyBattle,id) as EnemyBattleTbl;
	}
	public getAllEnemyBattleTbl():Object
	{
		return this.getAllConfig(TableType.EnemyBattle) as Object;
	}
	public getEnemyShopTblById(id:number):EnemyShopTbl
	{
		return this.getConfigById(TableType.EnemyShop,id) as EnemyShopTbl;
	}
	public getAllEnemyShopTbl():Object
	{
		return this.getAllConfig(TableType.EnemyShop) as Object;
	}
	public getEventTblById(id:number):EventTbl
	{
		return this.getConfigById(TableType.Event,id) as EventTbl;
	}
	public getAllEventTbl():Object
	{
		return this.getAllConfig(TableType.Event) as Object;
	}
	public getEventMapTblById(id:number):EventMapTbl
	{
		return this.getConfigById(TableType.EventMap,id) as EventMapTbl;
	}
	public getAllEventMapTbl():Object
	{
		return this.getAllConfig(TableType.EventMap) as Object;
	}
	public getExchangeShopTblById(id:number):ExchangeShopTbl
	{
		return this.getConfigById(TableType.ExchangeShop,id) as ExchangeShopTbl;
	}
	public getAllExchangeShopTbl():Object
	{
		return this.getAllConfig(TableType.ExchangeShop) as Object;
	}
	public getExchangeTaskTblById(id:number):ExchangeTaskTbl
	{
		return this.getConfigById(TableType.ExchangeTask,id) as ExchangeTaskTbl;
	}
	public getAllExchangeTaskTbl():Object
	{
		return this.getAllConfig(TableType.ExchangeTask) as Object;
	}
	public getFacilityTblById(id:number):FacilityTbl
	{
		return this.getConfigById(TableType.Facility,id) as FacilityTbl;
	}
	public getAllFacilityTbl():Object
	{
		return this.getAllConfig(TableType.Facility) as Object;
	}
	public getFacilityAttrTblById(id:number):FacilityAttrTbl
	{
		return this.getConfigById(TableType.FacilityAttr,id) as FacilityAttrTbl;
	}
	public getAllFacilityAttrTbl():Object
	{
		return this.getAllConfig(TableType.FacilityAttr) as Object;
	}
	public getFirstpackageTblById(id:number):FirstpackageTbl
	{
		return this.getConfigById(TableType.Firstpackage,id) as FirstpackageTbl;
	}
	public getAllFirstpackageTbl():Object
	{
		return this.getAllConfig(TableType.Firstpackage) as Object;
	}
	public getFlowerTblById(id:number):FlowerTbl
	{
		return this.getConfigById(TableType.Flower,id) as FlowerTbl;
	}
	public getAllFlowerTbl():Object
	{
		return this.getAllConfig(TableType.Flower) as Object;
	}
	public getFlowerSkillTblById(id:number):FlowerSkillTbl
	{
		return this.getConfigById(TableType.FlowerSkill,id) as FlowerSkillTbl;
	}
	public getAllFlowerSkillTbl():Object
	{
		return this.getAllConfig(TableType.FlowerSkill) as Object;
	}
	public getForceGuideTblById(id:number):ForceGuideTbl
	{
		return this.getConfigById(TableType.ForceGuide,id) as ForceGuideTbl;
	}
	public getAllForceGuideTbl():Object
	{
		return this.getAllConfig(TableType.ForceGuide) as Object;
	}
	public getFormulaAttrTblById(id:number):FormulaAttrTbl
	{
		return this.getConfigById(TableType.FormulaAttr,id) as FormulaAttrTbl;
	}
	public getAllFormulaAttrTbl():Object
	{
		return this.getAllConfig(TableType.FormulaAttr) as Object;
	}
	public getFundConfigTblById(id:number):FundConfigTbl
	{
		return this.getConfigById(TableType.FundConfig,id) as FundConfigTbl;
	}
	public getAllFundConfigTbl():Object
	{
		return this.getAllConfig(TableType.FundConfig) as Object;
	}
	public getFundRewardTblById(id:number):FundRewardTbl
	{
		return this.getConfigById(TableType.FundReward,id) as FundRewardTbl;
	}
	public getAllFundRewardTbl():Object
	{
		return this.getAllConfig(TableType.FundReward) as Object;
	}
	public getFundtableTblById(id:number):FundtableTbl
	{
		return this.getConfigById(TableType.Fundtable,id) as FundtableTbl;
	}
	public getAllFundtableTbl():Object
	{
		return this.getAllConfig(TableType.Fundtable) as Object;
	}
	public getFundtable2TblById(id:number):Fundtable2Tbl
	{
		return this.getConfigById(TableType.Fundtable2,id) as Fundtable2Tbl;
	}
	public getAllFundtable2Tbl():Object
	{
		return this.getAllConfig(TableType.Fundtable2) as Object;
	}
	public getGameConfigTblById(id:number):GameConfigTbl
	{
		return this.getConfigById(TableType.GameConfig,id) as GameConfigTbl;
	}
	public getAllGameConfigTbl():Object
	{
		return this.getAllConfig(TableType.GameConfig) as Object;
	}
	public getGlobalActivityGatherTblById(id:number):GlobalActivityGatherTbl
	{
		return this.getConfigById(TableType.GlobalActivityGather,id) as GlobalActivityGatherTbl;
	}
	public getAllGlobalActivityGatherTbl():Object
	{
		return this.getAllConfig(TableType.GlobalActivityGather) as Object;
	}
	public getGreenHouseUnlockTblById(id:number):GreenHouseUnlockTbl
	{
		return this.getConfigById(TableType.GreenHouseUnlock,id) as GreenHouseUnlockTbl;
	}
	public getAllGreenHouseUnlockTbl():Object
	{
		return this.getAllConfig(TableType.GreenHouseUnlock) as Object;
	}
	public getIntegralChestTblById(id:number):IntegralChestTbl
	{
		return this.getConfigById(TableType.IntegralChest,id) as IntegralChestTbl;
	}
	public getAllIntegralChestTbl():Object
	{
		return this.getAllConfig(TableType.IntegralChest) as Object;
	}
	public getIntegralRewardTblById(id:number):IntegralRewardTbl
	{
		return this.getConfigById(TableType.IntegralReward,id) as IntegralRewardTbl;
	}
	public getAllIntegralRewardTbl():Object
	{
		return this.getAllConfig(TableType.IntegralReward) as Object;
	}
	public getIntegralTaskTblById(id:number):IntegralTaskTbl
	{
		return this.getConfigById(TableType.IntegralTask,id) as IntegralTaskTbl;
	}
	public getAllIntegralTaskTbl():Object
	{
		return this.getAllConfig(TableType.IntegralTask) as Object;
	}
	public getJigsawPngTblById(id:number):JigsawPngTbl
	{
		return this.getConfigById(TableType.JigsawPng,id) as JigsawPngTbl;
	}
	public getAllJigsawPngTbl():Object
	{
		return this.getAllConfig(TableType.JigsawPng) as Object;
	}
	public getLevelPackageTblById(id:number):LevelPackageTbl
	{
		return this.getConfigById(TableType.LevelPackage,id) as LevelPackageTbl;
	}
	public getAllLevelPackageTbl():Object
	{
		return this.getAllConfig(TableType.LevelPackage) as Object;
	}
	public getLuckySpinTblById(id:number):LuckySpinTbl
	{
		return this.getConfigById(TableType.LuckySpin,id) as LuckySpinTbl;
	}
	public getAllLuckySpinTbl():Object
	{
		return this.getAllConfig(TableType.LuckySpin) as Object;
	}
	public getLuckySpinshopTblById(id:number):LuckySpinshopTbl
	{
		return this.getConfigById(TableType.LuckySpinshop,id) as LuckySpinshopTbl;
	}
	public getAllLuckySpinshopTbl():Object
	{
		return this.getAllConfig(TableType.LuckySpinshop) as Object;
	}
	public getManorForceGuideTblById(id:number):ManorForceGuideTbl
	{
		return this.getConfigById(TableType.ManorForceGuide,id) as ManorForceGuideTbl;
	}
	public getAllManorForceGuideTbl():Object
	{
		return this.getAllConfig(TableType.ManorForceGuide) as Object;
	}
	public getManorMakeFormulaTblById(id:number):ManorMakeFormulaTbl
	{
		return this.getConfigById(TableType.ManorMakeFormula,id) as ManorMakeFormulaTbl;
	}
	public getAllManorMakeFormulaTbl():Object
	{
		return this.getAllConfig(TableType.ManorMakeFormula) as Object;
	}
	public getManorShopTblById(id:number):ManorShopTbl
	{
		return this.getConfigById(TableType.ManorShop,id) as ManorShopTbl;
	}
	public getAllManorShopTbl():Object
	{
		return this.getAllConfig(TableType.ManorShop) as Object;
	}
	public getMaterialTblById(id:number):MaterialTbl
	{
		return this.getConfigById(TableType.Material,id) as MaterialTbl;
	}
	public getAllMaterialTbl():Object
	{
		return this.getAllConfig(TableType.Material) as Object;
	}
	public getMaterialShopTblById(id:number):MaterialShopTbl
	{
		return this.getConfigById(TableType.MaterialShop,id) as MaterialShopTbl;
	}
	public getAllMaterialShopTbl():Object
	{
		return this.getAllConfig(TableType.MaterialShop) as Object;
	}
	public getMineBattleMapTblById(id:number):MineBattleMapTbl
	{
		return this.getConfigById(TableType.MineBattleMap,id) as MineBattleMapTbl;
	}
	public getAllMineBattleMapTbl():Object
	{
		return this.getAllConfig(TableType.MineBattleMap) as Object;
	}
	public getMineMapAreaTblById(id:number):MineMapAreaTbl
	{
		return this.getConfigById(TableType.MineMapArea,id) as MineMapAreaTbl;
	}
	public getAllMineMapAreaTbl():Object
	{
		return this.getAllConfig(TableType.MineMapArea) as Object;
	}
	public getMineMonsterTblById(id:number):MineMonsterTbl
	{
		return this.getConfigById(TableType.MineMonster,id) as MineMonsterTbl;
	}
	public getAllMineMonsterTbl():Object
	{
		return this.getAllConfig(TableType.MineMonster) as Object;
	}
	public getMineRewardTblById(id:number):MineRewardTbl
	{
		return this.getConfigById(TableType.MineReward,id) as MineRewardTbl;
	}
	public getAllMineRewardTbl():Object
	{
		return this.getAllConfig(TableType.MineReward) as Object;
	}
	public getMineShopTblById(id:number):MineShopTbl
	{
		return this.getConfigById(TableType.MineShop,id) as MineShopTbl;
	}
	public getAllMineShopTbl():Object
	{
		return this.getAllConfig(TableType.MineShop) as Object;
	}
	public getMiniGameAwardTblById(id:number):MiniGameAwardTbl
	{
		return this.getConfigById(TableType.MiniGameAward,id) as MiniGameAwardTbl;
	}
	public getAllMiniGameAwardTbl():Object
	{
		return this.getAllConfig(TableType.MiniGameAward) as Object;
	}
	public getMissionTblById(id:number):MissionTbl
	{
		return this.getConfigById(TableType.Mission,id) as MissionTbl;
	}
	public getAllMissionTbl():Object
	{
		return this.getAllConfig(TableType.Mission) as Object;
	}
	public getMissionLvTblById(id:number):MissionLvTbl
	{
		return this.getConfigById(TableType.MissionLv,id) as MissionLvTbl;
	}
	public getAllMissionLvTbl():Object
	{
		return this.getAllConfig(TableType.MissionLv) as Object;
	}
	public getMonsterTblById(id:number):MonsterTbl
	{
		return this.getConfigById(TableType.Monster,id) as MonsterTbl;
	}
	public getAllMonsterTbl():Object
	{
		return this.getAllConfig(TableType.Monster) as Object;
	}
	public getNewActivityTblById(id:number):NewActivityTbl
	{
		return this.getConfigById(TableType.NewActivity,id) as NewActivityTbl;
	}
	public getAllNewActivityTbl():Object
	{
		return this.getAllConfig(TableType.NewActivity) as Object;
	}
	public getNewBagGiftTblById(id:number):NewBagGiftTbl
	{
		return this.getConfigById(TableType.NewBagGift,id) as NewBagGiftTbl;
	}
	public getAllNewBagGiftTbl():Object
	{
		return this.getAllConfig(TableType.NewBagGift) as Object;
	}
	public getNewbieTaskTblById(id:number):NewbieTaskTbl
	{
		return this.getConfigById(TableType.NewbieTask,id) as NewbieTaskTbl;
	}
	public getAllNewbieTaskTbl():Object
	{
		return this.getAllConfig(TableType.NewbieTask) as Object;
	}
	public getNewbieTaskAwardTblById(id:number):NewbieTaskAwardTbl
	{
		return this.getConfigById(TableType.NewbieTaskAward,id) as NewbieTaskAwardTbl;
	}
	public getAllNewbieTaskAwardTbl():Object
	{
		return this.getAllConfig(TableType.NewbieTaskAward) as Object;
	}
	public getNewPackageTblById(id:number):NewPackageTbl
	{
		return this.getConfigById(TableType.NewPackage,id) as NewPackageTbl;
	}
	public getAllNewPackageTbl():Object
	{
		return this.getAllConfig(TableType.NewPackage) as Object;
	}
	public getNewPlayerPackageTblById(id:number):NewPlayerPackageTbl
	{
		return this.getConfigById(TableType.NewPlayerPackage,id) as NewPlayerPackageTbl;
	}
	public getAllNewPlayerPackageTbl():Object
	{
		return this.getAllConfig(TableType.NewPlayerPackage) as Object;
	}
	public getNewPlayerRisePackageTblById(id:number):NewPlayerRisePackageTbl
	{
		return this.getConfigById(TableType.NewPlayerRisePackage,id) as NewPlayerRisePackageTbl;
	}
	public getAllNewPlayerRisePackageTbl():Object
	{
		return this.getAllConfig(TableType.NewPlayerRisePackage) as Object;
	}
	public getNewPlayerSevenDayConfigTblById(id:number):NewPlayerSevenDayConfigTbl
	{
		return this.getConfigById(TableType.NewPlayerSevenDayConfig,id) as NewPlayerSevenDayConfigTbl;
	}
	public getAllNewPlayerSevenDayConfigTbl():Object
	{
		return this.getAllConfig(TableType.NewPlayerSevenDayConfig) as Object;
	}
	public getNewPlayerSevenDayMissionTblById(id:number):NewPlayerSevenDayMissionTbl
	{
		return this.getConfigById(TableType.NewPlayerSevenDayMission,id) as NewPlayerSevenDayMissionTbl;
	}
	public getAllNewPlayerSevenDayMissionTbl():Object
	{
		return this.getAllConfig(TableType.NewPlayerSevenDayMission) as Object;
	}
	public getNewPlayerSevenDayRewardTblById(id:number):NewPlayerSevenDayRewardTbl
	{
		return this.getConfigById(TableType.NewPlayerSevenDayReward,id) as NewPlayerSevenDayRewardTbl;
	}
	public getAllNewPlayerSevenDayRewardTbl():Object
	{
		return this.getAllConfig(TableType.NewPlayerSevenDayReward) as Object;
	}
	public getNewsTblById(id:number):NewsTbl
	{
		return this.getConfigById(TableType.News,id) as NewsTbl;
	}
	public getAllNewsTbl():Object
	{
		return this.getAllConfig(TableType.News) as Object;
	}
	public getNewTalentEffectTblById(id:number):NewTalentEffectTbl
	{
		return this.getConfigById(TableType.NewTalentEffect,id) as NewTalentEffectTbl;
	}
	public getAllNewTalentEffectTbl():Object
	{
		return this.getAllConfig(TableType.NewTalentEffect) as Object;
	}
	public getNewYearFundTblById(id:number):NewYearFundTbl
	{
		return this.getConfigById(TableType.NewYearFund,id) as NewYearFundTbl;
	}
	public getAllNewYearFundTbl():Object
	{
		return this.getAllConfig(TableType.NewYearFund) as Object;
	}
	public getNewYearjigsawTblById(id:number):NewYearjigsawTbl
	{
		return this.getConfigById(TableType.NewYearjigsaw,id) as NewYearjigsawTbl;
	}
	public getAllNewYearjigsawTbl():Object
	{
		return this.getAllConfig(TableType.NewYearjigsaw) as Object;
	}
	public getNewYearMissionTblById(id:number):NewYearMissionTbl
	{
		return this.getConfigById(TableType.NewYearMission,id) as NewYearMissionTbl;
	}
	public getAllNewYearMissionTbl():Object
	{
		return this.getAllConfig(TableType.NewYearMission) as Object;
	}
	public getPackRuleTblById(id:number):PackRuleTbl
	{
		return this.getConfigById(TableType.PackRule,id) as PackRuleTbl;
	}
	public getAllPackRuleTbl():Object
	{
		return this.getAllConfig(TableType.PackRule) as Object;
	}
	public getPeakArenaRewardTblById(id:number):PeakArenaRewardTbl
	{
		return this.getConfigById(TableType.PeakArenaReward,id) as PeakArenaRewardTbl;
	}
	public getAllPeakArenaRewardTbl():Object
	{
		return this.getAllConfig(TableType.PeakArenaReward) as Object;
	}
	public getPeakArenaShopTblById(id:number):PeakArenaShopTbl
	{
		return this.getConfigById(TableType.PeakArenaShop,id) as PeakArenaShopTbl;
	}
	public getAllPeakArenaShopTbl():Object
	{
		return this.getAllConfig(TableType.PeakArenaShop) as Object;
	}
	public getPetTblById(id:number):PetTbl
	{
		return this.getConfigById(TableType.Pet,id) as PetTbl;
	}
	public getAllPetTbl():Object
	{
		return this.getAllConfig(TableType.Pet) as Object;
	}
	public getPetEggsTblById(id:number):PetEggsTbl
	{
		return this.getConfigById(TableType.PetEggs,id) as PetEggsTbl;
	}
	public getAllPetEggsTbl():Object
	{
		return this.getAllConfig(TableType.PetEggs) as Object;
	}
	public getPetRankUpTblById(id:number):PetRankUpTbl
	{
		return this.getConfigById(TableType.PetRankUp,id) as PetRankUpTbl;
	}
	public getAllPetRankUpTbl():Object
	{
		return this.getAllConfig(TableType.PetRankUp) as Object;
	}
	public getPetSeedlingTblById(id:number):PetSeedlingTbl
	{
		return this.getConfigById(TableType.PetSeedling,id) as PetSeedlingTbl;
	}
	public getAllPetSeedlingTbl():Object
	{
		return this.getAllConfig(TableType.PetSeedling) as Object;
	}
	public getPetSkillTblById(id:number):PetSkillTbl
	{
		return this.getConfigById(TableType.PetSkill,id) as PetSkillTbl;
	}
	public getAllPetSkillTbl():Object
	{
		return this.getAllConfig(TableType.PetSkill) as Object;
	}
	public getPlantSeedlingTblById(id:number):PlantSeedlingTbl
	{
		return this.getConfigById(TableType.PlantSeedling,id) as PlantSeedlingTbl;
	}
	public getAllPlantSeedlingTbl():Object
	{
		return this.getAllConfig(TableType.PlantSeedling) as Object;
	}
	public getPlantUnlockTblById(id:number):PlantUnlockTbl
	{
		return this.getConfigById(TableType.PlantUnlock,id) as PlantUnlockTbl;
	}
	public getAllPlantUnlockTbl():Object
	{
		return this.getAllConfig(TableType.PlantUnlock) as Object;
	}
	public getRaceCaveTblById(id:number):RaceCaveTbl
	{
		return this.getConfigById(TableType.RaceCave,id) as RaceCaveTbl;
	}
	public getAllRaceCaveTbl():Object
	{
		return this.getAllConfig(TableType.RaceCave) as Object;
	}
	public getRaceChallengeRankingTblById(id:number):RaceChallengeRankingTbl
	{
		return this.getConfigById(TableType.RaceChallengeRanking,id) as RaceChallengeRankingTbl;
	}
	public getAllRaceChallengeRankingTbl():Object
	{
		return this.getAllConfig(TableType.RaceChallengeRanking) as Object;
	}
	public getRaceEnemyTblById(id:number):RaceEnemyTbl
	{
		return this.getConfigById(TableType.RaceEnemy,id) as RaceEnemyTbl;
	}
	public getAllRaceEnemyTbl():Object
	{
		return this.getAllConfig(TableType.RaceEnemy) as Object;
	}
	public getRaceFacilityAttrTblById(id:number):RaceFacilityAttrTbl
	{
		return this.getConfigById(TableType.RaceFacilityAttr,id) as RaceFacilityAttrTbl;
	}
	public getAllRaceFacilityAttrTbl():Object
	{
		return this.getAllConfig(TableType.RaceFacilityAttr) as Object;
	}
	public getRaceFormulaAttrTblById(id:number):RaceFormulaAttrTbl
	{
		return this.getConfigById(TableType.RaceFormulaAttr,id) as RaceFormulaAttrTbl;
	}
	public getAllRaceFormulaAttrTbl():Object
	{
		return this.getAllConfig(TableType.RaceFormulaAttr) as Object;
	}
	public getRaceMissionTblById(id:number):RaceMissionTbl
	{
		return this.getConfigById(TableType.RaceMission,id) as RaceMissionTbl;
	}
	public getAllRaceMissionTbl():Object
	{
		return this.getAllConfig(TableType.RaceMission) as Object;
	}
	public getRaceMonsterTblById(id:number):RaceMonsterTbl
	{
		return this.getConfigById(TableType.RaceMonster,id) as RaceMonsterTbl;
	}
	public getAllRaceMonsterTbl():Object
	{
		return this.getAllConfig(TableType.RaceMonster) as Object;
	}
	public getRaceRankRewardTblById(id:number):RaceRankRewardTbl
	{
		return this.getConfigById(TableType.RaceRankReward,id) as RaceRankRewardTbl;
	}
	public getAllRaceRankRewardTbl():Object
	{
		return this.getAllConfig(TableType.RaceRankReward) as Object;
	}
	public getRaceShopTblById(id:number):RaceShopTbl
	{
		return this.getConfigById(TableType.RaceShop,id) as RaceShopTbl;
	}
	public getAllRaceShopTbl():Object
	{
		return this.getAllConfig(TableType.RaceShop) as Object;
	}
	public getRaceTeamRewardTblById(id:number):RaceTeamRewardTbl
	{
		return this.getConfigById(TableType.RaceTeamReward,id) as RaceTeamRewardTbl;
	}
	public getAllRaceTeamRewardTbl():Object
	{
		return this.getAllConfig(TableType.RaceTeamReward) as Object;
	}
	public getRadarBossTblById(id:number):RadarBossTbl
	{
		return this.getConfigById(TableType.RadarBoss,id) as RadarBossTbl;
	}
	public getAllRadarBossTbl():Object
	{
		return this.getAllConfig(TableType.RadarBoss) as Object;
	}
	public getRadarMapTblById(id:number):RadarMapTbl
	{
		return this.getConfigById(TableType.RadarMap,id) as RadarMapTbl;
	}
	public getAllRadarMapTbl():Object
	{
		return this.getAllConfig(TableType.RadarMap) as Object;
	}
	public getRadarMonsterTblById(id:number):RadarMonsterTbl
	{
		return this.getConfigById(TableType.RadarMonster,id) as RadarMonsterTbl;
	}
	public getAllRadarMonsterTbl():Object
	{
		return this.getAllConfig(TableType.RadarMonster) as Object;
	}
	public getRadarOrderTblById(id:number):RadarOrderTbl
	{
		return this.getConfigById(TableType.RadarOrder,id) as RadarOrderTbl;
	}
	public getAllRadarOrderTbl():Object
	{
		return this.getAllConfig(TableType.RadarOrder) as Object;
	}
	public getRadarOrderTextTblById(id:number):RadarOrderTextTbl
	{
		return this.getConfigById(TableType.RadarOrderText,id) as RadarOrderTextTbl;
	}
	public getAllRadarOrderTextTbl():Object
	{
		return this.getAllConfig(TableType.RadarOrderText) as Object;
	}
	public getRadarResourceTblById(id:number):RadarResourceTbl
	{
		return this.getConfigById(TableType.RadarResource,id) as RadarResourceTbl;
	}
	public getAllRadarResourceTbl():Object
	{
		return this.getAllConfig(TableType.RadarResource) as Object;
	}
	public getRadarTechTblById(id:number):RadarTechTbl
	{
		return this.getConfigById(TableType.RadarTech,id) as RadarTechTbl;
	}
	public getAllRadarTechTbl():Object
	{
		return this.getAllConfig(TableType.RadarTech) as Object;
	}
	public getRadarTechBuffTblById(id:number):RadarTechBuffTbl
	{
		return this.getConfigById(TableType.RadarTechBuff,id) as RadarTechBuffTbl;
	}
	public getAllRadarTechBuffTbl():Object
	{
		return this.getAllConfig(TableType.RadarTechBuff) as Object;
	}
	public getRecruitActivityConfigTblById(id:number):RecruitActivityConfigTbl
	{
		return this.getConfigById(TableType.RecruitActivityConfig,id) as RecruitActivityConfigTbl;
	}
	public getAllRecruitActivityConfigTbl():Object
	{
		return this.getAllConfig(TableType.RecruitActivityConfig) as Object;
	}
	public getRecruitActivityRewardTblById(id:number):RecruitActivityRewardTbl
	{
		return this.getConfigById(TableType.RecruitActivityReward,id) as RecruitActivityRewardTbl;
	}
	public getAllRecruitActivityRewardTbl():Object
	{
		return this.getAllConfig(TableType.RecruitActivityReward) as Object;
	}
	public getRecruitMissionTblById(id:number):RecruitMissionTbl
	{
		return this.getConfigById(TableType.RecruitMission,id) as RecruitMissionTbl;
	}
	public getAllRecruitMissionTbl():Object
	{
		return this.getAllConfig(TableType.RecruitMission) as Object;
	}
	public getReShopTblById(id:number):ReShopTbl
	{
		return this.getConfigById(TableType.ReShop,id) as ReShopTbl;
	}
	public getAllReShopTbl():Object
	{
		return this.getAllConfig(TableType.ReShop) as Object;
	}
	public getRubbishRewardTblById(id:number):RubbishRewardTbl
	{
		return this.getConfigById(TableType.RubbishReward,id) as RubbishRewardTbl;
	}
	public getAllRubbishRewardTbl():Object
	{
		return this.getAllConfig(TableType.RubbishReward) as Object;
	}
	public getRuleTextTblById(id:number):RuleTextTbl
	{
		return this.getConfigById(TableType.RuleText,id) as RuleTextTbl;
	}
	public getAllRuleTextTbl():Object
	{
		return this.getAllConfig(TableType.RuleText) as Object;
	}
	public getSaleStationBuffTblById(id:number):SaleStationBuffTbl
	{
		return this.getConfigById(TableType.SaleStationBuff,id) as SaleStationBuffTbl;
	}
	public getAllSaleStationBuffTbl():Object
	{
		return this.getAllConfig(TableType.SaleStationBuff) as Object;
	}
	public getSaleStationComboTblById(id:number):SaleStationComboTbl
	{
		return this.getConfigById(TableType.SaleStationCombo,id) as SaleStationComboTbl;
	}
	public getAllSaleStationComboTbl():Object
	{
		return this.getAllConfig(TableType.SaleStationCombo) as Object;
	}
	public getSaleStationConfigTblById(id:number):SaleStationConfigTbl
	{
		return this.getConfigById(TableType.SaleStationConfig,id) as SaleStationConfigTbl;
	}
	public getAllSaleStationConfigTbl():Object
	{
		return this.getAllConfig(TableType.SaleStationConfig) as Object;
	}
	public getSaleStationJobTblById(id:number):SaleStationJobTbl
	{
		return this.getConfigById(TableType.SaleStationJob,id) as SaleStationJobTbl;
	}
	public getAllSaleStationJobTbl():Object
	{
		return this.getAllConfig(TableType.SaleStationJob) as Object;
	}
	public getSaleStationTechTblById(id:number):SaleStationTechTbl
	{
		return this.getConfigById(TableType.SaleStationTech,id) as SaleStationTechTbl;
	}
	public getAllSaleStationTechTbl():Object
	{
		return this.getAllConfig(TableType.SaleStationTech) as Object;
	}
	public getSaleStationTechBuffTblById(id:number):SaleStationTechBuffTbl
	{
		return this.getConfigById(TableType.SaleStationTechBuff,id) as SaleStationTechBuffTbl;
	}
	public getAllSaleStationTechBuffTbl():Object
	{
		return this.getAllConfig(TableType.SaleStationTechBuff) as Object;
	}
	public getSeedTblById(id:number):SeedTbl
	{
		return this.getConfigById(TableType.Seed,id) as SeedTbl;
	}
	public getAllSeedTbl():Object
	{
		return this.getAllConfig(TableType.Seed) as Object;
	}
	public getSignInTblById(id:number):SignInTbl
	{
		return this.getConfigById(TableType.SignIn,id) as SignInTbl;
	}
	public getAllSignInTbl():Object
	{
		return this.getAllConfig(TableType.SignIn) as Object;
	}
	public getSkillsTblById(id:number):SkillsTbl
	{
		return this.getConfigById(TableType.Skills,id) as SkillsTbl;
	}
	public getAllSkillsTbl():Object
	{
		return this.getAllConfig(TableType.Skills) as Object;
	}
	public getSmallTreasuryTblById(id:number):SmallTreasuryTbl
	{
		return this.getConfigById(TableType.SmallTreasury,id) as SmallTreasuryTbl;
	}
	public getAllSmallTreasuryTbl():Object
	{
		return this.getAllConfig(TableType.SmallTreasury) as Object;
	}
	public getStarBattleTblById(id:number):StarBattleTbl
	{
		return this.getConfigById(TableType.StarBattle,id) as StarBattleTbl;
	}
	public getAllStarBattleTbl():Object
	{
		return this.getAllConfig(TableType.StarBattle) as Object;
	}
	public getStatueTblById(id:number):StatueTbl
	{
		return this.getConfigById(TableType.Statue,id) as StatueTbl;
	}
	public getAllStatueTbl():Object
	{
		return this.getAllConfig(TableType.Statue) as Object;
	}
	public getStatueItemTblById(id:number):StatueItemTbl
	{
		return this.getConfigById(TableType.StatueItem,id) as StatueItemTbl;
	}
	public getAllStatueItemTbl():Object
	{
		return this.getAllConfig(TableType.StatueItem) as Object;
	}
	public getStatueQualityTblById(id:number):StatueQualityTbl
	{
		return this.getConfigById(TableType.StatueQuality,id) as StatueQualityTbl;
	}
	public getAllStatueQualityTbl():Object
	{
		return this.getAllConfig(TableType.StatueQuality) as Object;
	}
	public getStatueUpLevelTblById(id:number):StatueUpLevelTbl
	{
		return this.getConfigById(TableType.StatueUpLevel,id) as StatueUpLevelTbl;
	}
	public getAllStatueUpLevelTbl():Object
	{
		return this.getAllConfig(TableType.StatueUpLevel) as Object;
	}
	public getSubAchievementMissionTblById(id:number):SubAchievementMissionTbl
	{
		return this.getConfigById(TableType.SubAchievementMission,id) as SubAchievementMissionTbl;
	}
	public getAllSubAchievementMissionTbl():Object
	{
		return this.getAllConfig(TableType.SubAchievementMission) as Object;
	}
	public getSurmountTblById(id:number):SurmountTbl
	{
		return this.getConfigById(TableType.Surmount,id) as SurmountTbl;
	}
	public getAllSurmountTbl():Object
	{
		return this.getAllConfig(TableType.Surmount) as Object;
	}
	public getSurmountConsumeTblById(id:number):SurmountConsumeTbl
	{
		return this.getConfigById(TableType.SurmountConsume,id) as SurmountConsumeTbl;
	}
	public getAllSurmountConsumeTbl():Object
	{
		return this.getAllConfig(TableType.SurmountConsume) as Object;
	}
	public getSystemUnlockTblById(id:number):SystemUnlockTbl
	{
		return this.getConfigById(TableType.SystemUnlock,id) as SystemUnlockTbl;
	}
	public getAllSystemUnlockTbl():Object
	{
		return this.getAllConfig(TableType.SystemUnlock) as Object;
	}
	public getTalentEffectTblById(id:number):TalentEffectTbl
	{
		return this.getConfigById(TableType.TalentEffect,id) as TalentEffectTbl;
	}
	public getAllTalentEffectTbl():Object
	{
		return this.getAllConfig(TableType.TalentEffect) as Object;
	}
	public getThiefRewardTblById(id:number):ThiefRewardTbl
	{
		return this.getConfigById(TableType.ThiefReward,id) as ThiefRewardTbl;
	}
	public getAllThiefRewardTbl():Object
	{
		return this.getAllConfig(TableType.ThiefReward) as Object;
	}
	public getTowerChallengeTblById(id:number):TowerChallengeTbl
	{
		return this.getConfigById(TableType.TowerChallenge,id) as TowerChallengeTbl;
	}
	public getAllTowerChallengeTbl():Object
	{
		return this.getAllConfig(TableType.TowerChallenge) as Object;
	}
	public getTowerMonsterTblById(id:number):TowerMonsterTbl
	{
		return this.getConfigById(TableType.TowerMonster,id) as TowerMonsterTbl;
	}
	public getAllTowerMonsterTbl():Object
	{
		return this.getAllConfig(TableType.TowerMonster) as Object;
	}
	public getTreasureChestTblById(id:number):TreasureChestTbl
	{
		return this.getConfigById(TableType.TreasureChest,id) as TreasureChestTbl;
	}
	public getAllTreasureChestTbl():Object
	{
		return this.getAllConfig(TableType.TreasureChest) as Object;
	}
	public getTreasureChestPointTblById(id:number):TreasureChestPointTbl
	{
		return this.getConfigById(TableType.TreasureChestPoint,id) as TreasureChestPointTbl;
	}
	public getAllTreasureChestPointTbl():Object
	{
		return this.getAllConfig(TableType.TreasureChestPoint) as Object;
	}
	public getUpStarTblById(id:number):UpStarTbl
	{
		return this.getConfigById(TableType.UpStar,id) as UpStarTbl;
	}
	public getAllUpStarTbl():Object
	{
		return this.getAllConfig(TableType.UpStar) as Object;
	}
	public getVideoRewardTblById(id:number):VideoRewardTbl
	{
		return this.getConfigById(TableType.VideoReward,id) as VideoRewardTbl;
	}
	public getAllVideoRewardTbl():Object
	{
		return this.getAllConfig(TableType.VideoReward) as Object;
	}
	public getWarOrderTblById(id:number):WarOrderTbl
	{
		return this.getConfigById(TableType.WarOrder,id) as WarOrderTbl;
	}
	public getAllWarOrderTbl():Object
	{
		return this.getAllConfig(TableType.WarOrder) as Object;
	}
	public getWarOrderConfigTblById(id:number):WarOrderConfigTbl
	{
		return this.getConfigById(TableType.WarOrderConfig,id) as WarOrderConfigTbl;
	}
	public getAllWarOrderConfigTbl():Object
	{
		return this.getAllConfig(TableType.WarOrderConfig) as Object;
	}
	public getWeekendGiftTblById(id:number):WeekendGiftTbl
	{
		return this.getConfigById(TableType.WeekendGift,id) as WeekendGiftTbl;
	}
	public getAllWeekendGiftTbl():Object
	{
		return this.getAllConfig(TableType.WeekendGift) as Object;
	}
	public getYearBeastTblById(id:number):YearBeastTbl
	{
		return this.getConfigById(TableType.YearBeast,id) as YearBeastTbl;
	}
	public getAllYearBeastTbl():Object
	{
		return this.getAllConfig(TableType.YearBeast) as Object;
	}
	public getYearMonsterTblById(id:number):YearMonsterTbl
	{
		return this.getConfigById(TableType.YearMonster,id) as YearMonsterTbl;
	}
	public getAllYearMonsterTbl():Object
	{
		return this.getAllConfig(TableType.YearMonster) as Object;
	}

}