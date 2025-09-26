import EventName from "../Config/EventName"
import GameDef from "../Config/GameDef"
import BanquetManager from "../DataManager/BanquetManager"
import BattleManager from "../DataManager/BattleManager"
import CardPoolManager from "../DataManager/CardPoolManager"
import ChallengePassManager from "../DataManager/ChallengePassManager"
import CumulativeRechargeManager from "../DataManager/CumulativeRechargeManager"
import EmployeeManager from "../DataManager/EmployeeManager"
import EnemyManager from "../DataManager/EnemyManager"
import FacilityManager from "../DataManager/FacilityManager"
import FormulaManager from "../DataManager/FormulaManager"
import GameDataManager from "../DataManager/GameDataManager"
import GodManager from "../DataManager/GodManager"
import IntegralChestManager from "../DataManager/IntegralChestManager"
import KnapsackManager from "../DataManager/KnapsackManager"
import ManorManager from "../DataManager/ManorManager"
import MaterialTransformManager from "../DataManager/MaterialTransformManager"
import MineAndRaceShopManager from "../DataManager/MineAndRaceShopManager"
import MineManager from "../DataManager/MineManager"
import MissionManualManager from "../DataManager/MissionManualManager"
import NetworkManager from "../DataManager/NetworkManager"
import NewBossOrderManager from "../DataManager/NewBossOrderManager"
import NewYearManager from "../DataManager/NewYearManager"
import ChargeManager from "../DataManager/Pack/ChargeManager"
import PlayerManager from "../DataManager/PlayerManager"
import PropertyManager from "../DataManager/PropertyManager"
import RadarManager from "../DataManager/Radar/RadarManager"
import SDKManager from "../DataManager/SDKManager"
import SkinManager from "../DataManager/SkinManager"
import StatisticsManager, { StaticsKey } from "../DataManager/StatisticsManager"
import WheelSurfManager from "../DataManager/WheelSurfManager"
import YearBeastManager from "../DataManager/YearBeastManager"
import { Dispatcher } from "../Framework/Events/Dispatcher"
import { BaseMgr } from "../Framework/Manager/BaseManager"
import Secure from "../Framework/Secure/Secure"
import ActivityHelper, { ActivityType } from "../Helper/Activitys/ActivityHelper"
import BattleObject from "../Helper/Battle/BattleObject"
import { BattleProcessor } from "../Helper/Battle/BattleProcessor"
import BattleCalculateHelper from "../Helper/BattleCalculateHelper"
import BattleHelper from "../Helper/BattleHelper"
import BattleInfoBuilder from "../Helper/BattleInfoBuilder"
import BattleNetWorkHelper from "../Helper/BattleNetWorkHelper"
import BuffHelper from "../Helper/BuffHelper"
import GetRewardHelper from "../Helper/GetRewardHelper"
import DmpUtil from "../Helper/SaveData/DmpUtil"
import SaveDataHelper from "../Helper/SaveData/SaveDataHelper"
import ToastHelper from "../Helper/ToastHelper"
import TodoList, { TodoKeys } from "../Helper/TodoList"
import WindowHelper from "../Helper/WindowHelper"
import VersionControl from "../HotUpdate/VersionControl"
import RaceData from "../Race/Data/RaceData"
import RaceController from "../Race/RaceController"
import RaceWindowHelper from "../Race/Window/RaceWindowHelper"
import RaceWindowName from "../Race/Window/RaceWindowName"
import SdkShared from "../SdkWrapper/shared/SdkShared"
import { CollectionTbl } from "../tblDataManager/CollectionTbl"
import { MaterialTbl } from "../tblDataManager/MaterialTbl"
import { PetTbl } from "../tblDataManager/PetTbl"
import ArrayTool from "../Utils/ArrayTool"
import DateTool, { GameDate } from "../Utils/DateTool"
import numToString from "../Utils/numToString"
import ProbabilityTool from "../Utils/ProbabilityTool"
import { SeedRand } from "../Utils/SeedRand"

// 开发时的功能测试代码
export default class Test {
	static isBattleDebug = false
	static debugSkill1 = []
	static debugSkill2 = []

	public static addDay(n: number) {
		this.addTime(DateTool.OneDay * n)
	}

	public static showCurrentDate() {
		console.log((new Date(GameDataManager.s_instance.getDateNow())).toLocaleString())
	}

	public static addRandom10Pet() {
		const tbls: PetTbl[] = ArrayTool.ObjectToArray(GTable.getAllPetTbl())
		for (let i = 0; i < 10; i++) {
			const t = ArrayTool.getRandomElement(tbls)
			const q = 1000
			ManorManager.s_instance.addPet(t.id, q, 1)
		}
	}
	public static testb() {
		console.log('缓存资源的集合', cc.assetManager.assets.count)
		console.log('场景名称:', cc.director.getScene().name)
	}
	public static resetManor() {
		ManorManager.s_instance.resetManor()
	}
	public static resetManorForceGuide() {
		ManorManager.s_instance.resetManor()
	}
	public static dispatchEvent(str: string) {
		Dispatcher.dispatchEvent(str)
	}
	public static resetDailyBundleData() {
		ChargeManager.s_instance.resetDailyBundleData()
	}


	public static setChallengeLv(lv: number) {
		ChallengePassManager.s_instance.setCurLv(lv)
	}
	public static getChallengeLv() {
		return ChallengePassManager.s_instance.getCurLv()
	}
	public static addPet(id: number, q: number) {
		ManorManager.s_instance.addPet(id, q, 1)
	}

	public static getRemoteTable() {
		VersionControl.s_instance.getTableData(data => console.log(data), () => { })
	}
	public static resetAllfacilityAdorments() {
		FacilityManager.s_instance.resetAllfacilityAdorments()
	}

	public static replay(json) {
		const { seed, attackTeam, defendTeam } = JSON.parse(json)
		BattleHelper.s_instance.replayBattle(attackTeam, defendTeam, seed)
		attackTeam.map(o => new BattleObject(o)).forEach(o => {
			const bp = BattleCalculateHelper.getBattlePoint(o)
			console.log(`attack ${o.name} ${bp}`)
		})
		defendTeam.map(o => new BattleObject(o)).forEach(o => {
			const bp = BattleCalculateHelper.getBattlePoint(o)
			console.log(`defend ${o.name} ${bp}`)
		})
	}

	public static openBattleLog() {
		BattleProcessor.debugLog = true
	}

	public static setSkillDebug(id1: number[], id2: number[]) {
		this.isBattleDebug = true
		this.debugSkill1 = id1
		this.debugSkill2 = id2
		GameDef.Battle.battleDuration = 1
	}

	public static openWindow() {
		WindowHelper.s_instance.openWnd("Employee")
	}

	public static setBuffDebug(open: boolean) {
		BuffHelper.setDebug(open);
	}

	public static testError() {
		GServer.request("testError", {}).then((res) => { });
	}

	public static testChest() {
		WindowHelper.s_instance.openWnd("Chest");
	}

	public static testWishTree() {
		WindowHelper.s_instance.openWnd("WishTree");
	}

	public static serverSaveData() {
		GServer.request("getSaveData", {}).then((res) => {
			console.log(JSON.parse(res));
		});
	}

	public static showItemInfo(id: number) {
		const s = KnapsackManager.s_instance.getGoodsById(id);
		const acc = KnapsackManager.s_instance.getAccGoodsById(id);
		const accCost = KnapsackManager.s_instance.getAccCostGoodsById(id);
		console.log(`id:${id} 库存${s} 累计获取${acc} 累计消耗${accCost}`);
	}

	public static subLuckyItem(id: number, level: number, count: number) {
		GodManager.s_instance.addStatueData(id, level, -count);
	}

	public static testWeather() {
		NetworkManager.request("game/weather", {}).then((res) => {
			console.log(res);
		});
	}
	public static addIntegralPoint(n: number) {
		IntegralChestManager.s_instance.addPoint(n);
	}
	public static addIntegralChest(id: number, count: number) {
		IntegralChestManager.s_instance.addIntegralChest([
			{ id: id, count: count },
		]);
	}
	public static testFriend() {
		WindowHelper.s_instance.openWnd("FriendsWindow");
	}
	public static setintegrationCount(n: number) {
		BanquetManager.s_instance.setintegrationCount(n);
	}
	public static setBanquetLvExp(n: number) {
		BanquetManager.s_instance.setBanquetLvExp(n);
	}
	public static getCardCount(n: number) {
		CardPoolManager.s_instance.getCardCount(n);
	}
	public static deleteEmployee(id: number) {
		const employeeList = EmployeeManager.s_instance
			.getEmployeeList()
			.filter((exp) => exp.getId() === id);
		employeeList.forEach((exp) => {
			delete EmployeeManager.s_instance.getData().employee[exp.getUniqueId()];
		});
	}

	public static deleteFacility() {
		FacilityManager.s_instance.getData().map[3][1] = 4;
		FacilityManager.s_instance.getData().map[3][2] = 120003;
	}
	public static addFlower() {

	}
	public static async getNextUploadVersion() {
		const basePath = "https://helloboss.handsome.fun/";
		const res = await fetch(basePath + "version/getNextGameResVersion", {
			method: "POST",
			body: JSON.stringify({ secret: " " }),
		});
		const result = await res.json();
		console.log(result);
	}

	public static async addUpload() {
		const basePath = "https://helloboss.handsome.fun/";
		const res = await fetch(basePath + "version/addUploadVersion", {
			method: "POST",
			body: JSON.stringify({
				version_path: "https://cdn.handsome.fun/h…e/1.0.50.2/table.json",
				version_name: "1.0.98",
				tip: "测试",
				type: "gameRes",
				secret: " ",
			}),
		});
		const result = await res.json();
		console.log(result);
	}

	public static fixFacilityLv() {
		FacilityManager.s_instance.getData().levels[140021] = 14;
	}

	public static resetLevelPackage() {
		ChargeManager.s_instance.getData().levelPackage = {};
	}

	public static resetMonthCard() {
		const mon_1 = PropertyManager.s_instance.get("monCard_1");
		const mon_2 = PropertyManager.s_instance.get("monCard_2");
		mon_1.isTrue = false;
		mon_1.time = 0;
		mon_1.getCount = 0;
		mon_1.day = 0;
		mon_2.isTrue = false;
		mon_2.time = 0;
		mon_2.getCount = 0;
		mon_2.day = 0;
	}

	public static luckyRollingTest() {
		// 连续请求1000次服务器作为测试，使用这个方法前一定要确认使用了哪个服务器
		let totalLucky = 0;
		let cristalGet = 0;
		for (let i = 0; i < 1000; i++) {
			const random = 1;
			NetworkManager.request("luckyRolling/roll", { lucky: random }).then(
				(res) => {
					totalLucky += random;
					if (res.cristal) cristalGet++;
					console.log(
						`第${i + 1
						}次请求,全服幸运值:${totalLucky} 幸运值:${random},总计水晶:${cristalGet}`
					);
				}
			);
		}
	}

	public static resetLuckyItem() {
		const godData = GodManager.s_instance.getData();
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		godData.StatueData = {};
		employeeList.forEach((e) => {
			e.godList = e.godList.map((g) => [0, 0]);
		});
	}

	public static setId(id: number) {
		GameDataManager.s_instance.setUserId(id);
	}

	public static testGetOrder() {
		ChargeManager.s_instance.fixOrderHasGet();
	}

	public static testGetOrderReward() {
		ChargeManager.s_instance.checkOrder();
	}

	public static testHideManufacture() {
		cc.find("Canvas/MainUI/Bottom/ManufactureListContainer").active = !cc.find(
			"Canvas/MainUI/Bottom/ManufactureListContainer"
		).active;
	}

	public static forceClearItem(id: number) {
		const data = KnapsackManager.s_instance.getData();
		data.acc[id] = 0;
		data.storage[id] = 0;
		data.accCost[id] = 0;
	}
	public static setcount(n: number) {
		PropertyManager.s_instance.set("activity_info_dailyGather_Free", n);
	}

	public static PeakAreanHistory(
		playerId: number,
		stage: number,
		subStage: number
	) {
		if (playerId && stage && subStage) {
			console.log(`id:${playerId}  stage:${stage}`);
			NetworkManager.request("peakarena/finalsBattleReport", {
				playerId: playerId,
				stage: stage,
				subStage: subStage,
			}).then((data) => {
				let battleAtt = BattleNetWorkHelper.infoObjectToData(data.attack);
				let battleDef = BattleNetWorkHelper.infoObjectToData(data.defend);
				const i = BattleInfoBuilder.buildHistoryRecordInfo(
					battleAtt,
					battleDef,
					data.seed
				);
				i.option.winCallBack = () => {
					ToastHelper.showTip("展示完毕");
				};
				BattleHelper.s_instance.initWithInfo(i);
			});
		}
	}

	public static testReport(event_type: string, data: any = null) {
		let _mData = {};
		if (data) _mData = data;
		GHttp.request(
			NetworkManager.addressServer + "attributionReports",
			{
				clue_token: "1631518677072900,1727615094120487",
				union_id: "",
				open_id: "opROP5B605NNpzGSRpE2fAOjHkro",
				event_type: event_type,
				props: _mData,
			},
			(res) => {
				console.log("res", res);
				if (res.data.status == 200) {
					console.log("ok");
				}
			},
			{ requestType: "POST", contentType: "application/json" }
		);
	}

	public static get save() {
		SaveDataHelper.s_instance.save();
		return;
	}
	public static addGoods(id: number, count: number) {
		KnapsackManager.s_instance.addGoods(id, count);
	}
	public static subGoods(id: number, count: number) {
		KnapsackManager.s_instance.subGoods(id, count);
	}
	public static resetTransform() {
		MaterialTransformManager.s_instance.reset();
	}
	public static resetPromotionRecharge() {
		PlayerManager.s_instance.resetPromotionRecharge();
	}
	public static resetPromotionRechargeWeekDay() {
		PlayerManager.s_instance.resetPromotionRechargeWeekDay();
	}
	public static getWeekTime() {
		DateTool.getWeekEndingTime(0);
	}
	public static resetChargeCount() {
		CumulativeRechargeManager.s_instance.resetChargeCount();
	}

	public static testDailyBundle() {
		WindowHelper.s_instance.openWnd("ChargeDailyBundle");
	}

	public static diff(t1, t2) {
		console.log(DmpUtil.dmp.diff_main(t1, t2, false));
	}

	public static testGodItemReward(id, count) {
		GetRewardHelper.getItemReward(id, count);
	}

	public static testAncientTree() {
		WindowHelper.s_instance.openWnd("AncientTree");
	}

	public static base64Encode(str: string) {
		console.log(JSON.parse(Secure.Base64Decode(str)));
	}

	public static showStatic() {
		console.log(
			StatisticsManager.s_instance.getStatics(StaticsKey.ACC_COST_DIAMOND)
		);
		console.log(
			StatisticsManager.s_instance.getStatics(StaticsKey.ACC_DIAMOND)
		);
	}

	public static showItemBias() {
		const data = KnapsackManager.s_instance.getData();
		Object.keys(data.storage).forEach((key) => {
			const id = Number(key);
			if (data.accCost[id] !== undefined) {
				if (data.accCost[id] + data.storage[id] !== data.acc[id]) {
					console.log(
						`id ${id}, 累计获取${data.acc[id]}, 累计消耗${data.accCost[id]
						}, 库存${data.storage[id]}, 差额${data.acc[id] - data.storage[id] - data.accCost[id]
						} `
					);
				}
			}
		});
	}

	public static fixEmployeePower() {
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		employeeList.forEach((exp) => {
			exp.lastPowerRefreshTime = 0;
			exp.refPower(1);
		});
		MineManager.s_instance.getData().lastPowerRefreshTime = 0;
		MineManager.s_instance.getData().dayTime = 0;
		NewBossOrderManager.s_instance.getData().stamp = 0;
		MissionManualManager.s_instance.getData().dailyMissionTime = 0;
		PropertyManager.s_instance.set("stamp", 0);
		RadarManager.s_instance.getData().dailyStamp = 0;
		RadarManager.s_instance.getData().lastRefreshTime = 0;
		EnemyManager.s_instance.getData().dayTime = 0;
		YearBeastManager.s_instance.getData().dayTime = 0;
		GameDataManager.s_instance.saveToServer();
	}

	public static fqhtest() {
		// KnapsackManager.s_instance.getGoodsById(GameDef.expStoneId);
		KnapsackManager.s_instance.addGoods(GameDef.expStoneId, 999999999);
	}
	public static get gm() {
		WindowHelper.s_instance.openWnd("GM");
		return;
	}
	public static get restart() {
		cc.game.restart();
		return;
	}
	public static showRadar() {
		WindowHelper.s_instance.openWnd("Radar");
	}

	public static showDispatcher() {
		Dispatcher.showEventMap();
	}

	public static seedRandTest(seed: number) {
		const sr = new SeedRand(seed);
		for (let i = 0; i < 100; i++) {
			console.log(sr.next());
		}
	}

	public static getStatics() {
		const data = StatisticsManager.s_instance.getData();
		console.log(data);
		console.log(Secure.AESDecrypt(data.statics));
	}

	public static testaes(text: string) {
		const enc = Secure.AESEncryptOrigin(text);
		console.log(enc);
		const dec = Secure.AESDecrypt(enc);
		console.log(dec);
	}

	public static addRaceMoney() {
		RaceData.s_instance.getManager("Player").add("money", 1000000000);
	}

	public static openRaceReward() {
		RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceRankReward);
	}

	public static testRaceUIBug() {
		RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCave);
		RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceRank);
	}
	public static testComment() {
		WindowHelper.s_instance.openWnd("CommentFeedbackWindow")
	}
	public static showRaceData() {
		console.log(RaceData.s_instance.getSaveData());
	}

	public static GM() {
		WindowHelper.s_instance.openWnd("GM");
	}

	public static showRace() {
		RaceController.s_instance.showRaceScene();
	}

	public static showGameData() {
		let list = BaseMgr.Mgrs;

		let data = {};
		list.forEach((mgr) => {
			if (mgr.id != null) data[mgr.id] = mgr.getData();
		});
		return data
	}

	public static showGameDataJson() {
		let list = BaseMgr.Mgrs;

		let data = {};
		list.forEach((mgr) => {
			if (mgr.id != null) data[mgr.id] = mgr.getData();
		});
		console.log(JSON.stringify(data));
	}

	public static getBuff() {
		const m: MaterialTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()
		);
		const f = m.filter((t) => t.Type === 1);
		f.forEach((t) => {
			console.log(t.id + "+" + BuffHelper.getFormulaCritBuff(t.id));
		});
	}

	public static addEmployee(id: number) {
		EmployeeManager.s_instance.addEmployeeById(id, true);
	}

	public static addItem(id: number, count: number) {
		GetRewardHelper.getItemReward(id, count);
	}

	public static testChargeConfirm() {
		SDKManager.s_instance.chargeConfirm(true);
	}

	public static completeBattle(floor: number) {
		for (let i = 1; i <= 9; i++) {
			BattleManager.s_instance.completeFloor(floor, i);
		}
	}

	public static addTime(time: number) {
		GameDef.Debug.timeOffset += time;
	}

	public static openAllFloor() {
		for (let i = 2; i <= 9; i++) {
			this.completeBattle(i);
		}
	}

	public static getOrderPlanner() {
		return OrderPlanner.s_instance;
	}

	public static CollectionWeight: {
		[ChestId: number]: { CollectionId: number; Weight: number }[];
	} = {};
	public static ChestTest(id: number) {
		this.CollectionWeight = {};
		const CollectionTbls: CollectionTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllCollectionTbl()
		);
		CollectionTbls.forEach((tbl) => {
			tbl.TreasureChest.forEach((chestId, index) => {
				if (!this.CollectionWeight[chestId]) {
					this.CollectionWeight[chestId] = [];
				}
				this.CollectionWeight[chestId].push({
					CollectionId: tbl.id,
					Weight: tbl.Weight[index],
				});
			});
		});

		let result = [];
		let quality = [0, 0, 0, 0];

		for (let i = 0; i <= 100; i++) {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getTreasureChestTblById(id);
			const rewardList: { id: number; count: number }[] = [];
			if (ProbabilityTool.isHappend(tbl.Coin[0] / 10000)) {
				const count = ProbabilityTool.getRandomInt(tbl.Coin[1], tbl.Coin[2]);
				const money = Math.round(
					(FormulaManager.s_instance.getMostExpensivePrice() * count) / 10000
				);
				rewardList.push({ id: 0, count: money });
			}
			if (ProbabilityTool.isHappend(tbl.Diamond[0] / 10000)) {
				const diamond = ProbabilityTool.getRandomInt(
					tbl.Diamond[1],
					tbl.Diamond[2]
				);
				rewardList.push({ id: 1, count: diamond });
			}
			if (ProbabilityTool.isHappend(tbl.Collection[0] / 10000)) {
				const weights = this.CollectionWeight[id].map((data) => data.Weight);
				const collectionIds = this.CollectionWeight[id].map(
					(data) => data.CollectionId
				);
				const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
				const cId = collectionIds[rdIndex];
				const count = ProbabilityTool.getRandomInt(
					tbl.Collection[1],
					tbl.Collection[2]
				);
				rewardList.push({ id: cId, count: count });
				result.push({ id: cId, count: count });
				const cTbl = GameDataManager.s_instance
					.getConfigPool()
					.getCollectionTblById(cId);
				quality[cTbl.Quality] += 1;
			}
			tbl.MaterialProbability.forEach((p, i) => {
				if (ProbabilityTool.isHappend(p / 10000)) {
					const count = ProbabilityTool.getRandomInt(
						tbl.MaterialMin[i],
						tbl.MaterialMax[i]
					);
					if (rewardList.length <= 6) {
						rewardList.push({ id: tbl.MaterialId[i], count: count });
					}
				}
			});
		}
		console.log(result);
		console.log(quality);
	}

	public static test() {
		let set = PropertyManager.s_instance.get("monCard_1");
		set.time -= 86400000;
		PropertyManager.s_instance.set("monCard_1", set);

		let set2 = PropertyManager.s_instance.get("monCard_2");
		set2.time -= 86400000;
		PropertyManager.s_instance.set("monCard_2", set2);
	}

	public static test2(foodID: number, num: number) {
		// this.test();
		// Dispatcher.dispatchEvent(EventName.fundCharge);
		KnapsackManager.s_instance.addGoods(foodID, num);
		// KnapsackManager.s_instance.addGoods(30012, 100)
		// WindowHelper.s_instance.openWnd(WindowName.MonthCardWindow, null, []);
		// let data: EmailData[] = [
		//     {
		//         coin: 0, // 金币
		//         desc: "老板，这是xx月卡的每日奖励，新的一天也要元气满满嗷！", // 邮件内容
		//         diamond: 180, // 钻石
		//         id: 123121242353, // 邮件ID
		//         isGet: false, // 是否领取
		//         other: "",  // 其他
		//         title: "xx月卡每日奖励",   // 标题
		//         userid: Number(GameDataManager.s_instance.getUserId()),   // 用户ID
		//         validity_time: "2021-11-10",    // 有效领取时间
		//         isLocal: true, // 是否本地邮件
		//     }
		// ];
		// EmailHelper.s_instance.addLocal(data);
		// Dispatcher.dispatchEvent(EventName.checkEmailBtnShow);
	}

	public static charge(id) {
		PlayerManager.s_instance.chargeDiamond(id);
	}

	public static openWin() {
		WindowHelper.s_instance.openWnd("TimeRecruitingWindow");
	}

	public static updateShop() {
		MineAndRaceShopManager.s_instance.getMineData().dayTime =
			GameDataManager.s_instance.getDateNow();
		MineAndRaceShopManager.s_instance.getRaceData().dayTime =
			GameDataManager.s_instance.getDateNow();
		MineAndRaceShopManager.s_instance.getArenaData().dayTime =
			GameDataManager.s_instance.getDateNow();

		MineAndRaceShopManager.s_instance.refMineShopItems();
		MineAndRaceShopManager.s_instance.refRaceShopItems();
		MineAndRaceShopManager.s_instance.refArenaShopItems();
	}

	public static addBattleLevelByOne() {
		ChallengePassManager.s_instance.addBattleLevelByOne();
	}

	public static addBattleLevelByten() {
		ChallengePassManager.s_instance.addBattleLevelByTen();
	}

	public static subBattleLevelByOne() {
		ChallengePassManager.s_instance.subBattleLevelByOne();
	}

	public static subBattleLevelByten() {
		ChallengePassManager.s_instance.subBattleLevelByten();
	}

	public static resetBattleLevel() {
		ChallengePassManager.s_instance.setBattleLV();
	}

	public static resetSkinInfo() {
		SkinManager.s_instance.resetSkinInfo();
	}

	public static resetYearBeastInfo() {
		YearBeastManager.s_instance.resetYearBeastInfo();
	}

	public static resetEnemyBuyTimes() {
		EnemyManager.s_instance.resetEnemyBuyTimes();
	}

	public static resetEnemyChallengeTimes() {
		EnemyManager.s_instance.resetEnemyChallengeTimes();
	}

	public static resetEnemyInfo() {
		EnemyManager.s_instance.resetEnemyInfo();
	}

	public static resetEnemyInfoTwo() {
		EnemyManager.s_instance.resetEnemyInfoTwo();
	}

	public static setMiniGamePower() {
		let data = PropertyManager.s_instance.get("miniGameUser_info");
		data.power = 20;
		data.getAward = 0;
		PropertyManager.s_instance.set("miniGameUser_info", data);
	}

	public static resetNewYearInfo() {
		NewYearManager.s_instance.resetNewYearInfo();
	}

	public static removeAllFundTime() {
		PropertyManager.s_instance.set("timeFundChargeTIme", 0);
		PropertyManager.s_instance.set("timeFundChargeCount", 1);
		PropertyManager.s_instance.set("isTimeFundCharge", 0);
		PropertyManager.s_instance.set("freeTimeFundChargeData", []);
		PropertyManager.s_instance.set("topupTimeFundChargeData", []);
	}

	public static setTimeFundTime() {
		let nowTime = Date.now();
		PropertyManager.s_instance.set(
			"timeFundChargeTIme",
			nowTime - DateTool.getDayTime(nowTime)
		);
		Dispatcher.dispatchEvent(EventName.checkUnlockUI);
	}

	public static openTimeFundTime() {
		WindowHelper.s_instance.openWnd("TimeFundWindow");
	}

	public static addNewYearDay() {
		NewYearManager.s_instance.addNewYearDay();
	}

	public static subNewYearDay() {
		NewYearManager.s_instance.subNewYearDay();
	}

	public static resetNewYearDay() {
		NewYearManager.s_instance.resetNewYearDay();
	}

	public static resetFreeDiamondTime() {
		PlayerManager.s_instance.setFreeDiamondTime(0);
	}

	public static resetDailyGather() {
		PropertyManager.s_instance.set("activity_info_dailyGather", 0);
		PropertyManager.s_instance.set("activity_info_freeArr", []);
		PropertyManager.s_instance.set("activity_info_giftArr", []);
	}

	public static showGodWindow() {
		WindowHelper.s_instance.openWnd("GodWindow");
	}

	public static runDailyGather() {
		for (let i = 0; i < 10000; i++) {
			let id = ArrayTool.randomInt([0, 7]);
			// 活动道具
			let activity = ActivityHelper.s_instance.activityDailyGatherCount(id);
			if (activity) {
				activity.forEach((m) => {
					KnapsackManager.s_instance.addGoods(m.id, m.count);
					ActivityHelper.s_instance.saveActivityDailyGather(
						m.count,
						m.ActivityEnum
					);
				});
			}
		}
	}
	public static showCongratulation() {
		WindowHelper.s_instance.openWnd("Congratulation", () => { }, [
			{ reward: [{ id: 1, count: 100 }] },
		]);
	}

	public static changeFacilityData(id: number, level: number) {
		console.log("-- id =", id)//130004
		console.log("-- level =", level)
		FacilityManager.s_instance["facilityData"].levels[id] = level
	}


	public static showArborDayFreeWindow() {
		WindowHelper.s_instance.openWnd("NewActivityWindow");
	}

	public static saveActivityDailyGather() {
		PropertyManager.s_instance.set("activity_info_dailyGather_Free", 0);
		ActivityHelper.s_instance.activityDailyGatherCount(5);
		ActivityHelper.s_instance.saveActivityDailyGather(290, ActivityType.Normal);
	}

	public static openWheelSurfWnd() {
		WindowHelper.s_instance.openWnd("WheelSurf");
	}

	public static switchGlobalSkin(id = null) {
		Dispatcher.dispatchEvent(EventName.switchGlobalSkin, [id]);
	}

	public static addGlobalSkin(id = null) {
		let items = SkinManager.s_instance.getAllGlobalSkinItems();
		if (id) {
			items.push({ id: id });
			SkinManager.s_instance.setAllGlobalSkinItems(items);
		}
	}

	public static removeGlobalSkin() {
		let item = { id: 30076 };
		let items = [item];
		SkinManager.s_instance.setAllGlobalSkinItems(items);
		SkinManager.s_instance.setGlobalSkin(item);
	}

	// 跳庄园
	public static jumpManor() {
		GAssets.loadScene("Manor/Manor.fire", (err, scene) => {
			if (!err) {
				WindowHelper.s_instance.reInit();
			}
		});
	}

	public static WanxinTest() {
		NetworkManager.post(
			"WanXinGetChargeReward",
			{
				userId: GameDataManager.s_instance.getUserId(),
			},
			(e) => {
				if (e.data) {
					e.data.forEach((data) => {
						console.log("data:", data);
						let tbl = PlayerManager.s_instance
							.getDiamondChargeTbl()
							.filter((tbl) => tbl.sku === data.product_id)[0];
						console.log("tbl:", tbl);
						TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
							PlayerManager.s_instance.getChargeRewardBySku(tbl.sku);
						});
					});
					TodoList.s_instance.Next(TodoKeys.CHARGE);
				}
			},
			() => {
			}
		);
	}

	public static openCharge() {
		WindowHelper.s_instance.openWnd("Combine3Window");
	}

	/**修复幸运值超120 兑换水晶 */
	public static removeWheelSurf() {
		let data = WheelSurfManager.s_instance.get("luckyData");
		let _luckyData_luckyCount = WheelSurfManager.s_instance.getValue(data.luckyCount.key, data.luckyCount.num);
		let yu = _luckyData_luckyCount % 120;
		let shang = 0;
		while (_luckyData_luckyCount >= 120) {
			shang++;
			_luckyData_luckyCount -= 120;
		}
		data.luckyCount = WheelSurfManager.s_instance.setValue(yu);
		WheelSurfManager.s_instance.set("luckyData", data);
		for (let index = 0; index < shang; index++) {
			// 上报
			NetworkManager.request("luckyRolling/reportCrystal", {});
		}
		let award = [];
		award.push({ id: 30075, count: shang });
		// icon 不能合在一起
		WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: award, skipCombine: true }]);
	}

	public static testSaveData = ``;

	public static showTotalTreasury() {
		console.log(CumulativeRechargeManager.s_instance["data"].totalTreasury)
	}

	public static checkOrder() {
		SdkShared.chargeConfirm();
	}

	public static resetItem(id: number) {
		KnapsackManager.s_instance["knapsackData"].acc[id] = 0
		KnapsackManager.s_instance["knapsackData"].storage[id] = 0
		KnapsackManager.s_instance["knapsackData"].accCost[id] = 0
	}

	public static async testOldId(open_id: string): Promise<string> {
		const res = await NetworkManager.postWithoutDefaultParamPromise("snk/check", { open_id })
		return (res as any).data.uid
	}
}

cc["test"] = Test;
