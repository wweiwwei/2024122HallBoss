import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import RecruitActivityHelper from "../Helper/Activitys/RecruitActivityHelper";
import BuffHelper from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import { SeedRand } from "../Utils/SeedRand";
import EmployeeManager from "./EmployeeManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";

const ssFragUnlockLevel = 4;

export default class CardPoolManager extends BaseMgr {
	protected id: string = "CardPool";
	protected localDataKey = GameDef.CardPoolData;
	private static _instance: CardPoolManager;

	private currentDrawCardData: CardInfo[] = [];

	public static get s_instance(): CardPoolManager {
		if (!CardPoolManager._instance) {
			CardPoolManager._instance = new CardPoolManager();
		}
		return CardPoolManager._instance;
	}
	private readonly SS_FragWeight: {
		employeeId: number;
		fragWeight: number;
		name: string;
	}[] = []; //ss碎片抽卡权重

	private readonly S_FragWeight: {
		employeeId: number;
		fragWeight: number;
		name: string;
	}[] = []; //s碎片抽卡权重
	constructor() {
		super();
		this.cardPoolData = DataHelper.s_instance.getData(
			this.localDataKey,
			this.id
		);
		this.initData();
		const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		EmployeeTbls.filter(
			(tbl) =>
				tbl.Quality === 3 && tbl.FragWeight !== 0 && !isNaN(tbl.FragWeight)
		).forEach((tbl, idx) => {
			this.S_FragWeight[idx] = {
				employeeId: tbl.id,
				fragWeight: tbl.FragWeight,
				name: tbl.Name,
			};
		});

		EmployeeTbls.filter(
			(tbl) =>
				tbl.Quality === 4 && tbl.FragWeight !== 0 && !isNaN(tbl.FragWeight)
		).forEach((tbl, idx) => {
			this.SS_FragWeight[idx] = {
				employeeId: tbl.id,
				fragWeight: tbl.FragWeight,
				name: tbl.Name,
			};
		});
	}
	static release() {
		this._instance = null;
	}
	getData() {
		return this.cardPoolData;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.cardPoolData);
	}

	initData() {
		if (this.cardPoolData == null) {
			this.cardPoolData = new CardPoolData();
		}
		if (!this.cardPoolData.MustGold) {
			this.cardPoolData.MustGold = [
				5,
				ProbabilityTool.getRandomInt(6, 10),
				ProbabilityTool.getRandomInt(11, 20),
			];
		}
		if (!this.cardPoolData.RecruitActivityData) {
			this.cardPoolData.RecruitActivityData = {
				recruit: {},
				hasGet: [],
			};
		}
		if (!this.cardPoolData.ssData) {
			this.cardPoolData.ssData = {
				currentSSEmployee: 14022,
				datas: {},
			};
		}
		if (!this.cardPoolData.dailyDrawCardCount) {
			this.cardPoolData.dailyDrawCardCount = {
				count: 0,
			};
		}
		if (!this.cardPoolData.SS_FragSelected) {
			this.cardPoolData.SS_FragSelected = -1;
		}
		if (!this.cardPoolData.S_FragSelected1) {
			this.cardPoolData.S_FragSelected1 = -1;
		}
		if (!this.cardPoolData.S_FragSelected2) {
			this.cardPoolData.S_FragSelected2 = -1;
		}
		if (!this.cardPoolData.s1ExtractSCardTime) {
			this.cardPoolData.s1ExtractSCardTime = 0;
		}
		if (!this.cardPoolData.s2ExtractSCardTime) {
			this.cardPoolData.s2ExtractSCardTime = 0;
		}
		if (!this.cardPoolData.newRecruitActivityData) {
			this.cardPoolData.newRecruitActivityData = { count: 0, hasGet: [] }
		}
	}

	private cardPoolData: CardPoolData;

	private isNextDay() {
		const now = GameDataManager.s_instance.getDateNow();
		if (DateTool.IsNextDay(this.cardPoolData.stamp, now)) {
			this.cardPoolData.stamp = now;
			this.cardPoolData.free = 1;
			this.cardPoolData.half = 1;
			this.cardPoolData.dailyDrawCardCount.count = 0;
		}
	}
	getDailyDrawCardCount() {
		return this.cardPoolData.dailyDrawCardCount.count;
	}
	DrawCard(count: number) {
		if (count == 1) {
			const singleDrawType = CardPoolManager.s_instance.getSingleDrawType();
			if (
				singleDrawType === DrawType.Half &&
				PlayerManager.s_instance.getDiamond() < GameDef.CardPool.Single / 2
			) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
				return;
			} else if (singleDrawType === DrawType.Normal) {
				if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) < count) {
					if (PlayerManager.s_instance.getDiamond() < GameDef.CardPool.Single) {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
						return;
					}
				}
			}
		}
		if (count == 5) {
			if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) < count) {
				if (PlayerManager.s_instance.getDiamond() < GameDef.CardPool.FiveDraw) {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					return;
				}
			}
		}
		if (count == 10) {
			if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) < count) {
				if (PlayerManager.s_instance.getDiamond() < GameDef.CardPool.TheDraw) {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					return;
				}
			}
		}

		if (count == 100) {
			if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) < count) {
				if (PlayerManager.s_instance.getDiamond() < GameDef.CardPool.TheDraw) {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					return;
				}
			}
		}

		this.currentDrawCardData = [];
		// 扣钻石
		if (count === 1) {
			//单抽
			const singleDrawType = this.getSingleDrawType();
			let require: number;
			if (
				singleDrawType === DrawType.Free ||
				singleDrawType === DrawType.FreeVideo
			) {
				require = 0;
			} else if (singleDrawType === DrawType.Half) {
				require = GameDef.CardPool.Single / 2;
				PlayerManager.s_instance.subDiamond(require, true, "DrawCard");
				PlayerManager.s_instance.addMoney(2000);
			} else {
				require = GameDef.CardPool.Single;
				if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 1) {
					KnapsackManager.s_instance.subGoods(GameDef.ticketId, 1);
				} else {
					PlayerManager.s_instance.subDiamond(require, true, "DrawCard");
					PlayerManager.s_instance.addMoney(2000);
				}
			}
			if (this.cardPoolData.free > 0) {
				this.cardPoolData.free--;
			} else if (
				PropertyManager.s_instance.get("FreeVideoConfig").freeRecruit > 0
			) {
				let data = PropertyManager.s_instance.get("FreeVideoConfig");
				data.freeRecruit -= 1;
				PropertyManager.s_instance.set("FreeVideoConfig", data);
			} else if (this.cardPoolData.half > 0) {
				this.cardPoolData.half--;
			}
		} else if (count === 5) {
			//五抽
			if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 5) {
				KnapsackManager.s_instance.subGoods(GameDef.ticketId, 5);
			} else {
				PlayerManager.s_instance.subDiamond(
					GameDef.CardPool.FiveDraw,
					true,
					"DrawCard"
				);
				PlayerManager.s_instance.addMoney(10000);
			}
		}
		else if (count === 10) {
			//10抽
			if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 10) {
				KnapsackManager.s_instance.subGoods(GameDef.ticketId, 10);
			} else {
				PlayerManager.s_instance.subDiamond(
					GameDef.CardPool.TheDraw,
					true,
					"DrawCard"
				);
				PlayerManager.s_instance.addMoney(20000);
			}
		}
		else if (count === 100) {
			//10抽
			if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 100) {
				KnapsackManager.s_instance.subGoods(GameDef.ticketId, 100);
			} else {
				PlayerManager.s_instance.subDiamond(
					GameDef.CardPool.TheDraw,
					true,
					"DrawCard"
				);
				PlayerManager.s_instance.addMoney(200000);
			}
		}
		// 结算
		for (let i = 0; i < count; i++) {
			const card = this.getNextCard();
			this.currentDrawCardData.push(card);
		}
		this.cardPoolData.dailyDrawCardCount.count += count;
		console.log(this.currentDrawCardData);
		if (count != 100)
			WindowHelper.s_instance.openWnd("OpenRewardAnimation");
		else
			WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: null, hero: true }]);
		Dispatcher.dispatchEvent(EventName.refCardPool);
		Dispatcher.dispatchEvent(EventName.RecruitScoreUpdate);
		MissionManager.s_instance.updateMissionProgress(
			MissionType.RECRUIT_EMPLOYEE_COUNT,
			0,
			count
		);
		MissionManager.s_instance.updateMissionProgress(
			MissionType.RECRUIT_EMPLOYEE_TOTAL_COUNT,
			0,
			count
		);
	}
	getCardCount(n: number) {
		let list: CardInfo[] = [];
		for (let i = 0; i < n; i++) {
			const card = this.getNextCard();
			list.push(card);
		}
		console.log("本次抽卡信息", list);
	}
	getCurrentDrawCardData() {
		return this.currentDrawCardData;
	}

	getGuaranteeTotal() {
		return this.cardPoolData.GuaranteeTotal;
	}

	getSingleDrawType() {
		this.isNextDay();
		if (this.cardPoolData.free > 0) {
			return DrawType.Free;
		} else if (
			PropertyManager.s_instance.get("FreeVideoConfig").freeRecruit > 0
		) {
			return DrawType.FreeVideo;
		} else if (this.cardPoolData.half > 0) {
			return DrawType.Half;
		} else {
			return DrawType.Normal;
		}
	}

	getRecruitActivityData() {
		return this.cardPoolData.newRecruitActivityData;
	}

	getDrawCardTotal() {
		return this.cardPoolData.DrawCardTotal;
	}

	private getNextCard() {
		const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		const goldCardTbls = EmployeeTbls.filter((tbl) => tbl.Quality === 3);
		//todo goldCardTbls普通抽卡加入抽卡获得特殊皮肤或碎片
		const EmployeeWeight = EmployeeTbls.map((tbl) => {
			let result = tbl.ApearWeight;
			if (tbl.Quality === 3) {
				result *= BuffHelper.getRareEmployeeRefreshBuff();
			}
			return result;
		});
		const goldCardWeight = goldCardTbls.map((tbl) => tbl.ApearWeight);
		this.cardPoolData.DrawCardTotal++;
		this.cardPoolData.RecruitScore++;
		RecruitActivityHelper.s_instance.addRecruit();
		PropertyManager.s_instance.change("recruitStaffFloor", 1);
		if ((PlayerManager.s_instance.getLevel() >= ssFragUnlockLevel) || PlayerManager.s_instance.getData().clearAd) {
			this.addSSProgress(); // 一定等级以上才有ss碎片
		}
		const getCardById = (id: number) => {
			const expData = EmployeeManager.s_instance.generateEmployeeExp(id);
			const isNew = EmployeeManager.s_instance.isNews(id);
			const isFrag = EmployeeManager.s_instance.isFrag(id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(id);
			if (isFrag) {
				EmployeeManager.s_instance.addFrag(id);

				return new CardInfo(id, isNew, isFrag, tbl.Frag[1]);
			} else {
				EmployeeManager.s_instance.addEmployee(expData);
				return new CardInfo(id, isNew, isFrag, 0);
			}
		};
		if (
			this.cardPoolData.GuaranteeTotal >= GameDef.CardPool.Guarantee - 1 ||
			this.cardPoolData.MustGold.indexOf(this.cardPoolData.DrawCardTotal) >
			-1 ||
			PropertyManager.s_instance.get("recruitStaffFloor") >=
			GameDef.CardPool.recruitStaffCount
		) {
			PropertyManager.s_instance.change("recruitStaffS_Card", 1);
			// 触发保底
			let tbl: EmployeeTbl = null
			// console.log("test- recruitStaffS_Card", PropertyManager.s_instance.get("recruitStaffS_Card"))
			if (ProbabilityTool.isHappend(0.5) || PropertyManager.s_instance.get("recruitStaffS_Card") >= 4) {
				// console.log("百分之 50 概率获得了s卡")
				// if (PropertyManager.s_instance.get("recruitStaffS_Card") >= 4)
				// 	console.log("test- 出现保底一次")
				let arr = [];
				if (this.getS_FragSelected1()) {
					// if (this.getS_FragSelected1() && this.cardPoolData.s1ExtractSCardTime == 0) {
					arr.push(this.getS_FragSelected1())
				}
				if (this.getS_FragSelected2()) {
					// if (this.getS_FragSelected2() && this.cardPoolData.s2ExtractSCardTime == 0) {
					arr.push(this.getS_FragSelected2())
				}
				let S_F = ArrayTool.getRandomElement(arr)

				if (S_F) {
					// if (S_F == this.getS_FragSelected1()) {
					// 	console.log("test- 1 限定")
					// 	this.cardPoolData.s1ExtractSCardTime = GameDataManager.s_instance.getPerformTime();
					// }
					// else if (S_F == this.getS_FragSelected2()) {
					// 	console.log("test- 2 限定")
					// 	this.cardPoolData.s2ExtractSCardTime = GameDataManager.s_instance.getPerformTime();
					// }
					tbl = GTable.getEmployeeTblById(S_F); console.log("test- 抽中一次 ", tbl)
					PropertyManager.s_instance.set("recruitStaffS_Card", 0);//出现重置保底
				}

				if (PropertyManager.s_instance.get("recruitStaffS_Card") >= 4) {//4次保底重置
					PropertyManager.s_instance.set("recruitStaffS_Card", 0);
				}
			}
			if (!tbl) {
				const index = ProbabilityTool.getHappendIndexWitWeight(goldCardWeight);
				tbl = goldCardTbls[index];
			}
			this.cardPoolData.GuaranteeTotal = 0;
			// 60次保底重置
			if (
				PropertyManager.s_instance.get("recruitStaffFloor") >=
				GameDef.CardPool.recruitStaffCount
			) {
				PropertyManager.s_instance.set("recruitStaffFloor", 0);
			}
			return getCardById(tbl.id);
		} else {
			const cardSSFrag = this.getSSFrag();
			if (
				(PlayerManager.s_instance.getLevel() >= ssFragUnlockLevel || PlayerManager.s_instance.getData().clearAd) &&
				cardSSFrag
			) {
				// 一定等级以上才有ss碎片
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getEmployeeTblById(cardSSFrag.id);
				KnapsackManager.s_instance.addGoods(tbl.Frag[0], cardSSFrag.fragCount);
				this.cardPoolData.GuaranteeTotal++;
				return cardSSFrag;
			} else {
				const index = ProbabilityTool.getHappendIndexWitWeight(EmployeeWeight);
				let tbl = EmployeeTbls[index];
				if (this.cardPoolData.DrawCardTotal === 1) {
					tbl = GameDataManager.s_instance
						.getConfigPool()
						.getEmployeeTblById(12004);
				}
				if (tbl.Quality === 3) {
					// 抽到金卡重置保底
					this.cardPoolData.GuaranteeTotal = 0;
				} else {
					this.cardPoolData.GuaranteeTotal++;
				}

				// if (tbl.id == this.getS_FragSelected1() && CardPoolManager.s_instance.getData().s1ExtractSCardTime == 0) {
				// 	console.log("test- 其他概率出现 选定员工1")
				// 	this.cardPoolData.s1ExtractSCardTime = GameDataManager.s_instance.getPerformTime();
				// }
				// else if (tbl.id == this.getS_FragSelected2() && CardPoolManager.s_instance.getData().s2ExtractSCardTime == 0) {
				// 	console.log("test- 其他概率出现 选定员工2")
				// 	this.cardPoolData.s2ExtractSCardTime = GameDataManager.s_instance.getPerformTime();
				// }
				return getCardById(tbl.id);
			}
		}
	}

	private addSSProgress() {
		const currentId = this.cardPoolData.ssData.currentSSEmployee;
		if (!this.cardPoolData.ssData.datas[currentId]) {
			this.cardPoolData.ssData.datas[currentId] = {
				rdSeed: Date.now() % 1000000,
				progress: 0,
			};
		}
		this.cardPoolData.ssData.datas[currentId].progress += 1;
	}
	setSS_FragSelected(employeeId: number) {
		if (
			this.isSSFragUnlock() &&
			this.SS_FragWeight.some((item) => item.employeeId === employeeId)
		) {
			this.cardPoolData.SS_FragSelected = employeeId;
			Dispatcher.dispatchEvent(EventName.refSSFragSelect);
			return true;
		} else {
			return false;
		}
	}
	setS_FragSelected(employeeId: number, touchItemKey: string) {
		if (
			this.isSSFragUnlock() &&
			this.S_FragWeight.some((item) => item.employeeId === employeeId)
		) {
			if (touchItemKey == "s1") {
				if (employeeId == this.getS_FragSelected2()) {
					ToastHelper.showTip("gkey_5901");
					return false
				}
				this.cardPoolData.S_FragSelected1 = employeeId;
				Dispatcher.dispatchEvent(EventName.refSFragSelect1);
			}
			else if (touchItemKey == "s2") {
				if (employeeId == this.getS_FragSelected1()) {
					ToastHelper.showTip("gkey_5901");
					return false
				}
				this.cardPoolData.S_FragSelected2 = employeeId;
				Dispatcher.dispatchEvent(EventName.refSFragSelect2);
			}
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.set_succ);
			return true;
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.set_fail);
			return false;
		}
	}

	IsNextDay() {
		let now = GameDataManager.s_instance.getPerformTime()
		if (this.cardPoolData.s1ExtractSCardTime > 0 && DateTool.IsNextDay(this.cardPoolData.s1ExtractSCardTime, now)) {
			console.log("test- s1ExtractSCardTime 触发下一天")
			this.cardPoolData.s1ExtractSCardTime = 0
		}

		if (this.cardPoolData.s2ExtractSCardTime > 0 && DateTool.IsNextDay(this.cardPoolData.s2ExtractSCardTime, now)) {
			console.log("test- s2ExtractSCardTime 触发下一天")
			this.cardPoolData.s2ExtractSCardTime = 0
		}
	}
	getSS_FragSelected() {
		return this.cardPoolData.SS_FragSelected;
	}
	getS_FragSelected1() {
		this.IsNextDay()
		return this.cardPoolData.S_FragSelected1;
	}
	getS_FragSelected2() {
		this.IsNextDay()
		this.repairS_FragSelected()
		return this.cardPoolData.S_FragSelected2;
	}
	getSS_FragWeightInfo() {
		return this.SS_FragWeight;
	}
	getS_FragWeightInfo() {
		return this.S_FragWeight;
	}
	isSSFragUnlock() {
		// return PlayerManager.s_instance.getLevel() >= ssFragUnlockLevel;
		let b = (PlayerManager.s_instance.getLevel() >= ssFragUnlockLevel) || PlayerManager.s_instance.getData().clearAd
		return b;
	}

	repairS_FragSelected() {
		if (this.cardPoolData.S_FragSelected1 == this.cardPoolData.S_FragSelected2) {
			this.cardPoolData.S_FragSelected2 = -1
			this.saveData()
		}
	}
	private getSSFrag(): CardInfo | null {
		const currentId = this.cardPoolData.ssData.currentSSEmployee;
		if (!this.cardPoolData.ssData.datas[currentId]) {
			this.cardPoolData.ssData.datas[currentId] = {
				rdSeed: Date.now() % 1000000,
				progress: 0,
			};
		}
		const seed = this.cardPoolData.ssData.datas[currentId].rdSeed;
		const progress = this.cardPoolData.ssData.datas[currentId].progress;
		const seedrd = new SeedRand(seed);
		let i = 0;
		let index = 0;
		let frag = 0;
		while (progress > index) {
			const rd = seedrd.next();
			index = i * 20 + Math.floor(rd * 20);
			frag = Math.floor(4 + rd * 6);
			i++;
		}
		if (progress === index) {
			// if (this.cardPoolData.DrawCardTotal <= 400 && RecruitActivityHelper.s_instance.isNowNewPlayerActivity()) {//新人活动抽卡ss碎片固定为唐僧，其他按表格数据来
			//     return new CardInfo(currentId, false, true, frag);
			// } else {
			if (
				this.SS_FragWeight.some(
					(item) => item.employeeId === this.cardPoolData.SS_FragSelected
				)
			) {
				//如果定轨碎片
				return new CardInfo(
					this.cardPoolData.SS_FragSelected,//todo减去那几个不出现的碎片  在处理ss卡不能定轨那几个特殊碎片
					false,
					true,
					frag
				);
			} else {
				let ret =
					this.SS_FragWeight[
					ProbabilityTool.getHappendIndexWitWeight(
						this.SS_FragWeight.map((item) => item.fragWeight)
					)
					];
				return new CardInfo(ret.employeeId, false, true, frag);
			}
			// }
		} else {
			return null;
		}
	}
}

export class CardPoolData {
	constructor(
		public stamp: number = 0,
		public free: number = 1,
		public half: number = 1,
		public GuaranteeTotal: number = 0, //当前保底次数
		public DrawCardTotal: number = 0, //总抽卡次数
		public RecruitScore: number = 0, // 废弃
		public RecruitHasReward: number = 0, // 废弃
		public MustGold = [
			5,
			ProbabilityTool.getRandomInt(6, 10),
			ProbabilityTool.getRandomInt(11, 20),
		],
		public RecruitActivityData: {
			recruit: { [activityCode: number]: number };
			hasGet: number[];
			RecruitNewPlayerStamp?: number; // 新人抽卡活动，这个值在活动开启后初始化
		} = {
				recruit: {},
				hasGet: [],
			},
		public ssData: {
			currentSSEmployee: number;
			datas: {
				[id: number]: {
					rdSeed: number;
					progress: number;
				};
			};
		} = {
				currentSSEmployee: 14022,
				datas: {},
			},
		public dailyDrawCardCount: { count: number } = { count: 0 }, //计算当日抽卡数
		public SS_FragSelected: number = -1, //ss碎片定轨
		public S_FragSelected1: number = -1, //s碎片1定轨
		public S_FragSelected2: number = -1, //s碎片2定轨
		public s1ExtractSCardTime: number = 0,//抽s1卡时间
		public s2ExtractSCardTime: number = 0,//抽s2卡时间
		public newRecruitActivityData = {
			count: 0,
			hasGet: [],
		}, // 新的400抽活动
	) { }
}

export class CardInfo {
	constructor(
		public id: number,
		public isNew: boolean,
		public isFrag: boolean,
		public fragCount: number
	) { }
}

export enum DrawType {
	Free = 0,
	Half = 1,
	Normal = 2,
	FreeVideo = 3,
}
