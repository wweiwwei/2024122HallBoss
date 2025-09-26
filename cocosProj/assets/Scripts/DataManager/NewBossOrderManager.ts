import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import WeakGuideHelper from "../Helper/WeakGuideHelper";
import WindowHelper from "../Helper/WindowHelper";
import { BossOrderRewardTbl } from "../tblDataManager/BossOrderRewardTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import Logger from "../Utils/Logger";
import ProbabilityTool from "../Utils/ProbabilityTool";
import FormulaManager, { OrderType } from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";

export default class NewBossOrderManager extends BaseMgr {
	private static _instance: NewBossOrderManager;
	protected id = "NewBossOrder";
	protected localDataKey = GameDef.NewBossOrderData;

	public static get s_instance(): NewBossOrderManager {
		if (!NewBossOrderManager._instance) {
			NewBossOrderManager._instance = new NewBossOrderManager();
		}
		return NewBossOrderManager._instance;
	}

	private newBossOrderData: NewBossOrderData;

	constructor() {
		super();
		this.newBossOrderData = DataHelper.s_instance.getData(
			this.localDataKey,
			this.id
		);
		this.initData();
	}
	static release() {
		this._instance = null;
	}
	initData() {
		if (!this.newBossOrderData) {
			this.refBossOrder(true);
		}
	}

	getData() {
		return this.newBossOrderData;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.newBossOrderData);
	}

	refBossOrder(firstTime = false) {
		this.newBossOrderData = new NewBossOrderData(
			GameDataManager.s_instance.getDateNow()
		);
		this.generateOrder(true);
		if (!firstTime) {
			Dispatcher.dispatchEvent(EventName.refNewBossOrder);
		}
		this.saveData();
	}

	private generateOrder(first = false) {
		const lvTbl = MissionManager.s_instance.getMissionLvTbl(
			PlayerManager.s_instance.getLevel()
		);
		for (let i = 0; i < 6; i++) {
			if (
				!this.newBossOrderData.orders[i] &&
				this.newBossOrderData.remain > 0
			) {
				this.newBossOrderData.remain -= 1;
				const requireList = [];
				const type = ProbabilityTool.getRandomInt(
					lvTbl.BossOrderFormula[0],
					lvTbl.BossOrderFormula[1]
				);
				for (let i = 0; i < type; i++) {
					const idList = requireList.map((item) => item.id);
					let id = FormulaManager.s_instance.randomFormula(OrderType.BossOrder);
					if (
						type < FormulaManager.s_instance.getData().unlockFormulas.length
					) {
						while (idList.indexOf(id) !== -1) {
							id = FormulaManager.s_instance.randomFormula(OrderType.BossOrder);
						}
					}
					const item = new ItemData(
						id,
						ProbabilityTool.getRandomInt(
							lvTbl.BossOrderRequire[0],
							lvTbl.BossOrderRequire[1]
						)
					);
					requireList.push(item);
				}
				let priceUp = 0;
				if (
					ProbabilityTool.isHappend(GameDef.BossOrderConfig.PriceUpProbability)
				) {
					priceUp = ProbabilityTool.getRandomInt(
						GameDef.BossOrderConfig.PriceUpRange[0],
						GameDef.BossOrderConfig.PriceUpRange[1]
					);
				}
				const stamp = first
					? 0
					: GameDataManager.s_instance.getPerformTime() + GameDef.BossOrderConfig.Interval * 1000;
				const data = new BossOrder(stamp, requireList, priceUp);
				this.newBossOrderData.orders[i] = data;
			}
		}
	}

	finishOrder(index: number) {
		const data = this.newBossOrderData.orders[index];
		if (!data) return;
		const ItemNotEnough = data.require.some(
			(item) => !ItemDataHelper.isBagStorageEnough(item)
		);
		if (ItemNotEnough) {
			WindowHelper.s_instance.openWnd("NewBossOrderGotoMake", null, [index]);
		} else {
			const reward = this.getOrderPrice(index);
			let trophy = 0;
			data.require.forEach((data) => {
				trophy += PlayerManager.s_instance.getTrophyByFormulaId(
					data.id,
					data.count,
					OrderType.BossOrder
				);
				ItemDataHelper.subOfBag(data);
			});

			WindowHelper.s_instance.openWnd("Congratulation", null, [
				{
					reward: [
						{ id: 0, count: reward },
						{ id: 2, count: trophy },
					],
				},
			]);
			this.newBossOrderData.orders[index] = null;
			this.generateOrder();
			Dispatcher.dispatchEvent(EventName.refNewBossOrder);
			this.saveData();
			this.onBossOrderComplete();
		}
	}

	getActivity() {
		let currentRemain = 0;
		this.newBossOrderData.orders.forEach((order) => {
			if (order) {
				currentRemain++;
			}
		});
		const activity =
			(GameDef.BossOrderConfig.Count -
				this.newBossOrderData.remain -
				currentRemain) *
			GameDef.BossOrderConfig.Activity;
		return activity;
	}

	obtainActivityReward(index: number) {
		this.newBossOrderData.activityRewardObtian[index] = 1;
		Dispatcher.dispatchEvent(EventName.refNewBossOrder);
		this.saveData();
	}

	getOrderPrice(index: number) {
		const data = this.newBossOrderData.orders[index];
		if (!data) return 0;
		let totalPrice = 0;
		data.require.forEach((item) => {
			totalPrice += ItemDataHelper.getPrice(item);
		});
		totalPrice *= 1 + data.priceUp / 100;
		return totalPrice;
	}

	getBossOrderData() {
		this.checkIsNextDay();
		return this.newBossOrderData;
	}

	getRemainCanComplete() {
		let canComplete = 0;
		this.newBossOrderData.orders.forEach((data) => {
			if (data) {
				canComplete += 1;
			}
		});
		return this.newBossOrderData.remain + canComplete;
	}

	checkIsNextDay() {
		if (
			DateTool.IsNextDay(
				this.newBossOrderData.stamp,
				GameDataManager.s_instance.getDateNow()
			)
		) {
			this.refBossOrder();
		}
	}

	getBossOrderRequireByFormulaId(id: number) {
		let result = 0;
		this.newBossOrderData.orders.forEach((order) => {
			if (!order) return;
			order.require.forEach((item) => {
				if (item.id == id) {
					result += item.count;
				}
			});
		});
		return result;
	}

	checkRedDot() {
		this.checkIsNextDay();
		const orderRemain = this.newBossOrderData.orders.some((data) => {
			if (data == null) {
				return false;
			}
			if (data.stamp > GameDataManager.s_instance.getDateNow()) {
				return false;
			}
			return true;
		});
		const Tbls = GameDataManager.s_instance
			.getConfigPool()
			.getAllBossOrderRewardTbl();
		const activityReward = this.newBossOrderData.activityRewardObtian.some(
			(obtain, index) => {
				if (obtain === 0) {
					const tbl: BossOrderRewardTbl = Tbls[Object.keys(Tbls)[index]];
					if (this.getActivity() >= tbl.Activity) {
						return true;
					}
				}
				return false;
			}
		);
		return activityReward || orderRemain;
	}

	//#region  callback
	onBossOrderComplete() {
		MissionManager.s_instance.updateMissionProgress(
			MissionType.COMPLETE_BOSS_ORDER,
			0,
			1
		);
	}
	//#endregion
}

export class NewBossOrderData {
	public stamp: number;
	public remain: number;
	public orders: BossOrder[];
	public activityRewardObtian: number[];
	constructor(time: number) {
		this.stamp = time;
		this.remain = GameDef.BossOrderConfig.Count;
		this.orders = [];
		this.activityRewardObtian = Object.keys(
			GameDataManager.s_instance.getConfigPool().getAllBossOrderRewardTbl()
		).map((s) => 0);
	}
}

class BossOrder {
	public stamp: number;
	public require: ItemData[];
	public employeeId: number;
	public priceUp: number;
	constructor(stamp: number, require: ItemData[] = [], priceUp: number = 0) {
		this.stamp = stamp;
		this.require = require;
		const EmployeeIds = Object.keys(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		this.employeeId = Number(ArrayTool.getRandomElement(EmployeeIds));
		this.priceUp = priceUp;
	}
}

export class ItemData {
	public id: number;
	public count: number;
	constructor(id: number, count: number) {
		this.id = id;
		this.count = count;
	}
}

export class ItemDataHelper {
	public static mul(item: ItemData, scale: number) {
		if (
			GameDataManager.s_instance.getConfigPool().getStatueItemTblById(item.id)
		) {
			const count = Math.floor(item.count / 100);
			const lv = Math.floor(item.count % 100);
			return { id: item.id, count: count * scale * 100 + lv };
		} else {
			return { id: item.id, count: item.count * scale };
		}
	}

	public static formatItemsFromList(list: number[]): ItemData[] {
		if (!(list[0] >= 0)) return [];
		if (list.length % 2 !== 0) {
			Logger.error("itemData", "config error,list not match");
			return [];
		}
		const res = [];
		for (let i = 0; i < list.length; i += 2) {
			res.push(new ItemData(list[i], list[i + 1]));
		}
		return res;
	}

	public static addToBag(item: ItemData) {
		GetRewardHelper.getItemReward(item.id, item.count);
	}

	public static subOfBag(item: ItemData | ItemData[]) {
		if (item instanceof Array) {
			item.forEach((i) => {
				this.subItem(i);
			});
		} else {
			this.subItem(item);
		}
	}
	/**
	 * 如果拥有所有物品则减去，并返回结果
	 * @param item 
	 */
	public static subOfBagInCondition(item: ItemData[]): boolean {
		if (this.isBagStorageEnough(item)) {
			this.subOfBag(item)
			return true;
		} else {
			return false;
		}
	}
	public static isBagStorageEnough(item: ItemData | ItemData[]): boolean {
		if (item instanceof Array) {
			return item.every((i) => this.checkStorageEnough(i));
		} else {
			return this.checkStorageEnough(item);
		}
	}

	private static subItem(item: ItemData) {
		if (item.id === 0) {
			PlayerManager.s_instance.subMoney(item.count);
		} else if (item.id === 1) {
			PlayerManager.s_instance.subDiamond(item.count);
		} else if (item.id === 2) {
			if (!PlayerManager.s_instance.subTrophy(item.count)) {
				let result = WeakGuideHelper.s_instance.TrophyGetHelp();
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text3, [result.tip.toString()]),
					() => {
						WindowHelper.s_instance.openWnd(result.window, null);
						WindowHelper.s_instance.closeWnd(WindowName.NewBossOrder);
					},
					null,
					MultilingualAllCode.Global.common_tip.confirm,
					MultilingualAllCode.Global.common_tip.cancel,
				]);
			}
		} else {
			KnapsackManager.s_instance.subGoods(item.id, item.count);
		}
	}

	private static checkStorageEnough(item: ItemData): boolean {
		let storage: number = 0;
		if (item.id === 0) {
			storage = PlayerManager.s_instance.getMoney();
		} else if (item.id === 1) {
			storage = PlayerManager.s_instance.getDiamond();
		} else if (item.id === 2) {
			storage = PlayerManager.s_instance.getTrophy();
		} else {
			storage = KnapsackManager.s_instance.getGoodsById(item.id);
		}
		return storage >= item.count;
	}

	public static getPrice(item: ItemData) {
		const price = FormulaManager.s_instance.getPrice(
			item.id,
			OrderType.BossOrder
		);
		return price * item.count;
	}

	public static combineReward(itemList: ItemData[]) {
		const res: ItemData[] = [];
		itemList.forEach((item) => {
			let index = 0;
			if (
				!GameDataManager.s_instance
					.getConfigPool()
					.getStatueItemTblById(item.id) &&
				res.some((obj, num) => {
					index = num;
					return obj.id === item.id;
				})
			) {
				res[index].count += item.count;
			} else {
				res.push(item);
			}
		});
		return res;
	}
}
