import { ReadyFightInitObject } from "../Window/CommonReadyFightWindow";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BattleObject from "../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../Helper/BattleCalculateHelper";
import BattleHelper from "../Helper/BattleHelper";
import BattleInfoBuilder from "../Helper/BattleInfoBuilder";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import { EnemyBattleTbl } from "../tblDataManager/EnemyBattleTbl";
import { EnemyShopTbl } from "../tblDataManager/EnemyShopTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import EmployeeManager from "./EmployeeManager";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PropertyManager from "./PropertyManager";
import SDKManager from "./SDKManager";

enum scoreType {
	attack = 30031,
	price = 20,
}

enum limit {
	buy = 10,
	challenge = 10,
}

enum playerState {
	normal = 0,
	repeled = 1,
}

// enum percent {
//     upVal = 1.05,
//     eqVal = 1,
//     downVal = 0.9,
// }

enum nextRefreshTime {
	time1 = DateTool.OneHour * 12,
	time2 = DateTool.OneHour * 6,
}

export default class EnemyManager extends BaseMgr {
	protected id: string = "EnemyManager";
	protected localDataKey = GameDef.EnemyManager;

	private static _instance: EnemyManager;

	public static get s_instance(): EnemyManager {
		if (!EnemyManager._instance) {
			EnemyManager._instance = new EnemyManager();
		}
		return EnemyManager._instance;
	}

	private data: ShopDataStruck;
	private ShopTbls: EnemyShopTbl[];
	private BattleTbls: EnemyBattleTbl[];

	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

		this.ShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEnemyShopTbl()
		);

		this.BattleTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEnemyBattleTbl()
		);

		if (!this.data) {
			this.data = new ShopDataStruck();
			this.initEnemyTeamList();
		}
	}

	static release() {
		this._instance = null;
	}

	buyItem(index: number) {
		const shopTbl = this.ShopTbls[index];
		//埋点
		SDKManager.s_instance.onEvent("Enemy", { skinId: shopTbl.Type == 1 ? shopTbl.RewardId : shopTbl.Frag });

		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(scoreType.attack);

		let sum = KnapsackManager.s_instance.getGoodsById(tbl.id);
		if (sum < shopTbl.Price) {
			ToastHelper.showTip(
				tbl.Name + MultilingualAllCode.Global.common_tip.lack
			);
			return;
		} else {
			KnapsackManager.s_instance.subGoods(tbl.id, shopTbl.Price);
		}

		if (shopTbl.Type == 1) {
			GetRewardHelper.getItemReward(shopTbl.RewardId, shopTbl.Count)
		} else {
			GetRewardHelper.getItemReward(shopTbl.RewardId, shopTbl.Count)
		}

		this.saveData();

		MissionManager.s_instance.updateMissionProgress(
			MissionType.SHOP_ITEM,
			0,
			1
		);
		Dispatcher.dispatchEvent(EventName.refEnemyShop);
	}

	getShopTbls() {
		return this.ShopTbls;
	}

	getBattleTbls() {
		return this.BattleTbls;
	}

	getScoreType() {
		return scoreType;
	}

	getLimit() {
		return limit;
	}

	resetEnemyInfo() {
		this.resetInfo();
		this.saveData();
		Dispatcher.dispatchEvent(EventName.updateEnemy);
		GameDataManager.s_instance.saveToServer();
	}

	resetEnemyInfoTwo() {
		this.resetInfoTwo();
		this.saveData();
		Dispatcher.dispatchEvent(EventName.updateEnemy);
		GameDataManager.s_instance.saveToServer();
	}

	//增加外敌积分接口
	addEnemyScore(rank) {
		let tbl = this.BattleTbls[rank];
		if (tbl.score > 0) {
			KnapsackManager.s_instance.addGoods(scoreType.attack, tbl.score);
			ToastHelper.showGoodsReward(scoreType.attack, tbl.score);
		}

		if (tbl.Chest.length > 0) {
			KnapsackManager.s_instance.addGoods(tbl.Chest[0], tbl.Chest[1]);
			ToastHelper.showGoodsReward(tbl.Chest[0], tbl.Chest[1]);
		}
	}

	//战斗胜利的接口
	EnemyBattleSuccess(rank) {
		this.setEnemyRepelState(rank, playerState.repeled);
		this.addEnemyScore(rank);
		this.saveData();
		Dispatcher.dispatchEvent(EventName.updateEnemy);
		GameDataManager.s_instance.saveToServer();
	}

	//发起战斗挑战
	startEnemyBattle(rank) {
		if (this.data.challengeLimit == 0 && this.data.buyLimit > 0) {
			ToastHelper.showTip("老板您没有挑战次数，请购买挑战次数！");
			return;
		}

		if (this.data.challengeLimit == 0 && this.data.buyLimit == 0) {
			ToastHelper.showTip("老板明天再来挑战吧！");
			return;
		}
		if (this.data.challengeLimit <= 0) return;
		const rewardList: { id: number; count: number }[] = [];
		const EnemyTeam: BattleObject[] = [];
		const outSideEnemy = EnemyManager.s_instance.getCurEnemyTeam(rank);
		const baseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
		outSideEnemy.forEach((data, i) => {
			const exp = baseTeam[i];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(data.employeeId);
			if (exp) {
				const obj = exp.getBattleObject();
				obj.resetLife(data.nego);
				obj.getInfo().quality = tbl.Quality;
				obj.getInfo().lv = 1;
				obj.getInfo().img = tbl.Img;
				obj.getInfo().name = tbl.Name;
				obj.getInfo().star = 0;
				EnemyTeam.push(obj);
			} else {
				const obj = BattleCalculateHelper.getBattleObjectByLife(tbl, data.nego);
				EnemyTeam.push(obj);
			}
		});
		WindowHelper.s_instance.openWnd("CommonReadyFight", null, [
			new ReadyFightInitObject(
				outSideEnemy[0].employeeId,
				MultilingualAllCode.EnemyManager.text1,
				EnemyTeam,
				rewardList,
				(team: number[]) => {
					BattleInfoBuilder.buildOutSideEnemyFightInfo(team, rank).then(
						(info) => {
							BattleHelper.s_instance.initWithInfo(info);
						}
					);
					this.saveData();
					Dispatcher.dispatchEvent(EventName.updateEnemy);
					GameDataManager.s_instance.saveToServer();
				},
				null
			)
			, null]);
	}

	subEnemyChallengeLimit() {
		this.data.challengeLimit -= 1;
	}

	//获取当前对方队伍组合
	getCurEnemyTeam(rank) {
		return this.data.TeamLists[rank];
	}

	//设置敌人的击退状态
	setEnemyRepelState(rank, state) {
		let info = this.data.playerList.filter((m) => m.rank == rank)[0];
		info.state = state;
		Dispatcher.dispatchEvent(EventName.refEnemyState, [rank, state]);
	}

	getEnemyRepelStateByRank(rank) {
		let info = this.data.playerList.filter((m) => m.rank == rank)[0];
		return info.state;
	}

	getEnemyBattleValByRank(rank) {
		let info = this.data.TeamLists[rank];
		let battleVal: number = 0;
		const EnemyTeam: BattleObject[] = [];
		const outSideEnemy = EnemyManager.s_instance.getCurEnemyTeam(rank);
		const baseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
		outSideEnemy.forEach((data, i) => {
			const exp = baseTeam[i];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(data.employeeId);
			if (exp) {
				const obj = exp.getBattleObject();
				obj.resetLife(data.nego);
				obj.quality = tbl.Quality;
				obj.level = 1;
				obj.img = tbl.Img;
				obj.name = tbl.Name;
				obj.star = 0;
				EnemyTeam.push(obj);
			} else {
				const obj = BattleCalculateHelper.getBattleObjectByLife(tbl, data.nego);
				EnemyTeam.push(obj);
			}
		});
		EnemyTeam.forEach((obj) => {
			battleVal += BattleCalculateHelper.getBattlePoint(obj);
		});
		return battleVal;
	}

	getEnemyPlayerIdByRank(rank) {
		let info = this.data.playerList.filter((m) => m.rank == rank)[0];
		return info.playerId;
	}

	//购买次数刷新
	updateEnemyTimes(val) {
		this.data.buyLimit -= val;
		this.data.challengeLimit += val;
		this.saveData();
		Dispatcher.dispatchEvent(EventName.updateEnemy);
		GameDataManager.s_instance.saveToServer();
	}

	resetEnemyBuyTimes() {
		this.data.buyLimit = limit.buy;
		this.saveData();
		Dispatcher.dispatchEvent(EventName.updateEnemy);
		GameDataManager.s_instance.saveToServer();
	}

	resetEnemyChallengeTimes() {
		this.data.challengeLimit = limit.challenge;
		this.saveData();
		Dispatcher.dispatchEvent(EventName.updateEnemy);
		GameDataManager.s_instance.saveToServer();
	}

	getBuyLimit() {
		return this.data.buyLimit;
	}

	getChallengeLimit() {
		return this.data.challengeLimit;
	}

	getPlayerState() {
		return playerState;
	}

	getPlayerList() {
		return this.data.playerList;
	}

	resetInfo() {
		// this.data.playerNego = 0;
		this.data.TeamLists = [];
		this.data.playerList = [];
		this.data.buyLimit = limit.buy;
		this.data.challengeLimit = limit.challenge;
		this.data.dayTime = GameDataManager.s_instance.getPerformTime();
		this.initEnemyTeamList();
		this.resetNextRefreshTime();
		Dispatcher.dispatchEvent(EventName.updateEnemyTwo);
	}

	resetInfoTwo() {
		this.data.TeamLists = [];
		this.data.playerList = [];
		this.data.dayTime = GameDataManager.s_instance.getPerformTime();
		this.initEnemyTeamList();
		this.resetNextRefreshTime();
		Dispatcher.dispatchEvent(EventName.updateEnemyTwo);
	}

	getEnemyInfo() {
		if (!this.data.nextRefreshTime) {
			this.resetNextRefreshTime();
		}

		if (this.data.TeamLists && this.data.TeamLists.length > 0) {
			// let length = this.data.TeamLists.length;
			// if (length < 10) {
			//     this.addTeamList(length);
			// }
			if (this.data.TeamLists[0].length == 0) {
				this.initEnemyTeamList();
			}
			return true;
		}
		this.initEnemyTeamList();
		return true;
	}

	getTotalNegociation() {
		let totalNegociation = 0;
		const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
		if (EmployeeList.length == 0) {
			return;
		}
		EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = FacilityManager.s_instance.getDormitoryCapacity();
		const StaffCount = Math.min(EmployeeList.length, Limit);
		for (let i = 0; i < StaffCount; i++) {
			totalNegociation += EmployeeList[i].getBattlePoint();
		}
		return totalNegociation;
	}

	// 生成敌人队伍
	private generateEnemy(rank: number) {
		const PlayerBaseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
		const data =
			rank < 2
				? GameDef.BattleEnemyGenerate.enemy.high
				: GameDef.BattleEnemyGenerate.enemy.bas;
		const getRandomRatio = () =>
			data.min + Math.random() * (data.max - data.min);
		const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		const getRandomId = () => ArrayTool.getRandomElement(EmployeeTbls).id;
		return PlayerBaseTeam.map((exp) => {
			return {
				employeeId: getRandomId(),
				nego: Math.round(exp.getNegotiation() * getRandomRatio()),
			};
		});
	}

	initEnemyTeamList() {
		const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		this.data.TeamLists = [];
		this.data.playerList = [];
		for (let i = 0; i < 10; i++) {
			let employeeId = ArrayTool.getRandomElement(EmployeeTbls).id;
			let item = new playerItem(i, playerState.normal, 0, employeeId);
			this.data.playerList.push(item);
			this.data.TeamLists.push(this.generateEnemy(i));
		}
		this.data.TeamLists.sort((a, b) => {
			let atotal = 0;
			a.forEach((data) => (atotal += data.nego));
			let btotal = 0;
			b.forEach((data) => (btotal += data.nego));
			return btotal - atotal;
		});
	}

	checkNextDay() {
		if (!this.data.dayTime) {
			this.data.dayTime = 0;
		}
		//0点刷新
		if (
			DateTool.IsNextDay(
				this.data.dayTime,
				GameDataManager.s_instance.getPerformTime()
			)
		) {
			this.resetInfo();
		}
	}

	triggerReset() {
		this.data.TeamLists = [];
		this.data.playerList = [];
		// this.data.buyLimit = limit.buy;
		// this.data.challengeLimit = limit.challenge;
		this.data.dayTime = GameDataManager.s_instance.getPerformTime();
		this.initEnemyTeamList();
		this.resetNextRefreshTime();
		Dispatcher.dispatchEvent(EventName.updateEnemyTwo);
	}

	resetNextRefreshTime() {
		//下次因该刷新
		let nowTime = GameDataManager.s_instance.getPerformTime();
		let time0 = nowTime - DateTool.getDayTime(nowTime);
		if (nowTime < time0 + 12 * DateTool.OneHour) {
			this.data.nextRefreshTime = time0 + 12 * DateTool.OneHour;
		}

		// let val = time0 + 16 * DateTool.OneHour + 20 * DateTool.OneMinute
		// if (nowTime > val && nowTime < time0 + 18 * DateTool.OneHour) {
		//     this.data.nextRefreshTime = nowTime;
		//     this.data.nextRefreshTime += 1 * DateTool.OneMinute;
		//     return
		// }

		if (
			nowTime > time0 + 12 * DateTool.OneHour &&
			nowTime < time0 + 18 * DateTool.OneHour
		) {
			this.data.nextRefreshTime = time0 + 18 * DateTool.OneHour;
		}

		if (nowTime > time0 + 18 * DateTool.OneHour) {
			this.data.nextRefreshTime = time0 + 24 * DateTool.OneHour;
		}
	}

	checkRefresh() {
		if (!this.data.dayTime) return;
		if (!this.data.nextRefreshTime) return;

		//12点刷新  //18点刷新
		if (
			GameDataManager.s_instance.getPerformTime() >= this.data.nextRefreshTime
		) {
			this.resetInfoTwo();
		}
	}

	getNextRefreshTime() {
		this.checkNextDay();
		this.checkRefresh();
		return this.data.nextRefreshTime;
	}

	getData() {
		return this.data;
	}

	saveData() {
		// DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}
}

class ShopDataStruck {
	constructor(
		public TeamLists: {
			employeeId: number;
			nego: number;
		}[][] = [],
		public dayTime: number = 0,
		public buyLimit: number = limit.buy,
		public challengeLimit: number = limit.challenge,
		public playerList: playerItem[] = [],
		public nextRefreshTime: number = 0
	) // public playerNego: number = 0,
	{ }
}

class playerItem {
	constructor(
		public rank: number = 0,
		public state: number = 0,
		public battleVal: number = 0,
		public playerId: number = 0
	) { }
}
