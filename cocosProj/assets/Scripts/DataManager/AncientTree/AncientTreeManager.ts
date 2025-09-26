import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import DataHelper from "../../Helper/DataHelper";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { AncientTreeLevelTbl } from "../../tblDataManager/AncientTreeLevelTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import GameDataManager from "../GameDataManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import AncientTreeConfigHelper from "./AncientTreeConfigHelper";

export default class AncientTreeManager extends BaseMgr {
	protected id: string = "AncientTree";
	protected localDataKey = GameDef.AncinetTreeData;
	private static _instance: AncientTreeManager;

	public static get s_instance(): AncientTreeManager {
		if (!AncientTreeManager._instance) {
			AncientTreeManager._instance = new AncientTreeManager();
		}
		return AncientTreeManager._instance;
	}

	private _data: AncientTreeData;

	getData() {
		return this._data;
	}

	constructor() {
		super();
		this._data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		this.initData();
	}

	initData() {
		if (!this._data) {
			this._data = new AncientTreeData();
		}
		if (!this._data.todayWatering) {
			this._data.todayWatering = 0;
		}
		this.checkRankUp();
	}

	/**获取当前阶对应的等级表数组*/
	getCurrentRankLevelTbls() {
		return AncientTreeConfigHelper.s_instance.getLevelTblsByPeriodAndRank(
			this._data.level.period,
			this._data.level.rank
		);
	}

	/**获取当前等级对应的表*/
	getCurrentLevelTbl() {
		return AncientTreeConfigHelper.s_instance.getLevelTblByPeriodRankAndStar(
			this._data.level.period,
			this._data.level.rank,
			this._data.level.star
		);
	}

	/**获取成长期对应的表*/
	getCurrentPeriodTbl() {
		return AncientTreeConfigHelper.s_instance.getPeriodTblByPeriod(
			this._data.level.period
		);
	}

	/**是否已经达到最大等级*/
	isMaxLevel() {
		return AncientTreeConfigHelper.s_instance.isMaxLevel(
			this._data.level.period,
			this._data.level.rank,
			this._data.level.star
		);
	}

	/**获取当前奖励领取的进度*/
	getRewardObtainProgress() {
		return this._data.hasget;
	}

	canUpgrade() {
		if (this.isMaxLevel()) return false;
		const levelTbl = this.getCurrentLevelTbl();
		const items = ItemDataHelper.formatItemsFromList(levelTbl.require);
		if (levelTbl.dewRequire > 0) {
			items.push({ id: GameDef.DewId, count: levelTbl.dewRequire });
		}
		const nextLevel = AncientTreeConfigHelper.s_instance.getNextLevelTbl(
			this._data.level.period,
			this._data.level.rank,
			this._data.level.star
		);
		const itemEnough = items.every((item) =>
			ItemDataHelper.isBagStorageEnough(item)
		);
		if (
			nextLevel.period !== levelTbl.period ||
			nextLevel.rank !== levelTbl.rank
		) {
			const starTbls = this.getCurrentRankLevelTbls();
			const isGetAllReward = starTbls
				.filter((tbl) => {
					const fixReward = ItemDataHelper.formatItemsFromList(tbl.reward);
					const selectableReward = ItemDataHelper.formatItemsFromList(
						tbl.selectableReward
					);
					return fixReward.length > 0 || selectableReward.length > 0;
				})
				.every((tbl) => this._data.hasget.indexOf(tbl.star) >= 0);
			return isGetAllReward && itemEnough;
		} else {
			return itemEnough;
		}
	}

	/**提升古树的星级*/
	starUp() {
		if (this.isMaxLevel()) return;
		const levelTbl = this.getCurrentLevelTbl();
		const items = ItemDataHelper.formatItemsFromList(levelTbl.require);
		if (levelTbl.dewRequire > 0) {
			items.push({ id: GameDef.DewId, count: levelTbl.dewRequire });
		}
		const nextLevel = AncientTreeConfigHelper.s_instance.getNextLevelTbl(
			this._data.level.period,
			this._data.level.rank,
			this._data.level.star
		);
		if (
			nextLevel.period !== levelTbl.period ||
			nextLevel.rank !== levelTbl.rank
		) {
			const starTbls = this.getCurrentRankLevelTbls();
			const isGetAllReward = starTbls
				.filter((tbl) => {
					const fixReward = ItemDataHelper.formatItemsFromList(tbl.reward);
					const selectableReward = ItemDataHelper.formatItemsFromList(
						tbl.selectableReward
					);
					return fixReward.length > 0 || selectableReward.length > 0;
				})
				.every((tbl) => this._data.hasget.indexOf(tbl.star) >= 0);
			if (isGetAllReward) {
				if (items.every((item) => ItemDataHelper.isBagStorageEnough(item))) {
					items.forEach((item) => ItemDataHelper.subOfBag(item));
					this._data.level.period = nextLevel.period;
					this._data.level.rank = nextLevel.rank;
					this._data.level.star = nextLevel.star;
					this._data.hasget = [];
					Dispatcher.dispatchEvent(EventName.AncientTreeLevelUp);
				} else {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
				}
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.reawrdtip);
			}
		} else {
			if (items.every((item) => ItemDataHelper.isBagStorageEnough(item))) {
				items.forEach((item) => ItemDataHelper.subOfBag(item));
				this._data.level.star = nextLevel.star;
				Dispatcher.dispatchEvent(EventName.AncientTreeLevelUp);
			} else {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
			}
		}
	}

	/**领取升星奖励*/
	obtainReward(tbl: AncientTreeLevelTbl) {
		if (this._data.hasget.indexOf(tbl.star) >= 0) return;
		const fixReward = ItemDataHelper.formatItemsFromList(tbl.reward);
		const selectableReward = ItemDataHelper.formatItemsFromList(
			tbl.selectableReward
		);
		const currentTbl = this.getCurrentLevelTbl();
		if (fixReward.length > 0) {
			if (currentTbl.star < tbl.star) return;
			this._data.hasget.push(tbl.star);
			Dispatcher.dispatchEvent(EventName.AncientTreeRewardObatined);
			WindowHelper.s_instance.openWnd(
				"Congratulation",
				() => {
					this.checkRankUp();
				},
				[{ reward: fixReward }]
			);
		} else if (selectableReward.length > 0) {
			// 打开选择界面，在回调中处理奖励结算
			if (currentTbl.star < tbl.star) {
				WindowHelper.s_instance.openWnd("CommonSelectableReward", null, [
					{
						items: selectableReward,
						selectLimit: tbl.selectableCount,
						cb: () => { },
						onlyPreview: true,
					},
				]);
			} else {
				WindowHelper.s_instance.openWnd("CommonSelectableReward", null, [
					{
						items: selectableReward,
						selectLimit: tbl.selectableCount,
						cb: (selectedIndex) => {
							this._data.hasget.push(tbl.star);
							WindowHelper.s_instance.openWnd(
								"Congratulation",
								() => {
									this.checkRankUp();
								},
								[
									{
										reward: selectableReward.filter(
											(item, index) => selectedIndex.indexOf(index) >= 0
										),
									},
								]
							);
							Dispatcher.dispatchEvent(EventName.AncientTreeRewardObatined);
						},
						onlyPreview: false,
					},
				]);
			}
		}
	}

	checkRankUp() {
		if (this.isMaxLevel()) return;
		const starTbls = this.getCurrentRankLevelTbls();
		const isGetAllReward = starTbls
			.filter((tbl) => {
				const fixReward = ItemDataHelper.formatItemsFromList(tbl.reward);
				const selectableReward = ItemDataHelper.formatItemsFromList(
					tbl.selectableReward
				);
				return fixReward.length > 0 || selectableReward.length > 0;
			})
			.every((tbl) => this._data.hasget.indexOf(tbl.star) >= 0);
		if (isGetAllReward) {
			this.starUp();
		}
	}

	/**刷新挂机奖励*/
	refreshRewardStock() {
		this.isNextDay();
		// 计算次数
		const now = GameDataManager.s_instance.getDateNow();
		const times = Math.floor(
			(now - this._data.afkLastRefreshStamp) /
			GameDef.AncientTreeAfkSettlementInterval
		);
		if (times > 0) {
			const levelTbl = this.getCurrentLevelTbl();
			const finalReward = GameDef.AncientTreeAfkRewardIds.map(
				(itemId, index) => {
					// 计算奖励上限
					const stockLimit: number = levelTbl[`afkReward${index + 1}`][2];
					const dailyLimit: number = levelTbl[`afkReward${index + 1}`][1];
					let currentStock = 0;
					ArrayTool.ObjectForEach(
						this._data.afkRewardStock,
						(stockData, key) => {
							if (stockData.item.id === itemId) {
								currentStock += stockData.item.count;
							}
						}
					);
					const todayHasGet = this._data.afkDailyHasGenerated[itemId] || 0;
					const stockRemain = stockLimit - currentStock;
					const todayLimitRemain = dailyLimit - todayHasGet;
					const finalLimit = Math.min(stockRemain, todayLimitRemain);

					// 计算奖励
					const produceEveryTime: number = levelTbl[`afkReward${index + 1}`][0];
					const produceProbability =
						levelTbl[`afkReward${index + 1}`][3] / 10000;
					const itemCount =
						produceEveryTime *
						ProbabilityTool.multiTimesRandomCount(times, produceProbability);
					const finalProduce = Math.min(finalLimit, itemCount);
					const finalCount = finalProduce > 0 ? finalProduce : 0;
					return new ItemData(itemId, finalCount);
				}
			);
			// 记录已结算奖励
			this._data.afkLastRefreshStamp +=
				times * GameDef.AncientTreeAfkSettlementInterval;
			finalReward.forEach((item) => {
				if (!this._data.afkDailyHasGenerated[item.id]) {
					this._data.afkDailyHasGenerated[item.id] = item.count;
				} else {
					this._data.afkDailyHasGenerated[item.id] += item.count;
				}
			});
			// 合并奖励到库存
			finalReward.forEach((item) => {
				if (item.count > 0) {
					const sameTypeStocks = ArrayTool.ObjectFilter(
						this._data.afkRewardStock,
						(s) => {
							return s.item.id === item.id;
						}
					);
					const sameStockCount = Object.keys(sameTypeStocks).length;
					if (sameStockCount >= 3) {
						// 同类气泡超过三个直接加库存
						const addKey = ArrayTool.getRandomElement(
							Object.keys(sameTypeStocks)
						);
						this._data.afkRewardStock[addKey].item.count += item.count;
					} else {
						// 同类气泡不足三个，添加新气泡
						const key = item.id.toString() + Date.now().toString();
						this._data.afkRewardStock[key] = {
							item: item,
							position: this._generatePos(),
						};
					}
				}
			});
			Dispatcher.dispatchEvent(EventName.AncientTreeRefreshAfkReward);
		}
	}

	private _generatePos() {
		const getPos = () => {
			return [
				ProbabilityTool.getRandomInt(-99, 99),
				ProbabilityTool.getRandomInt(-99, 99),
			];
		};
		const posCheck = (p: number[]) => {
			const x = p[0];
			const y = p[1];
			if (x * x + y * y > 10000) return true;
			return ArrayTool.ObjectSome(this._data.afkRewardStock, (m) => {
				const mx = m.position[0];
				const my = m.position[1];
				return (x - mx) ** 2 + (y - my) ** 2 < 3600;
			});
		};
		let retryCount = 0;
		let pos = getPos();
		while (posCheck(pos) && retryCount < 500) {
			pos = getPos();
			retryCount++;
		}
		return pos;
	}

	/**获取当前挂机奖励列表*/
	getAfkRewards() {
		return this._data.afkRewardStock;
	}

	/**领取挂机奖励*/
	obtainAfkReward(key: string) {
		const data = this._data.afkRewardStock[key];
		if (data) {
			delete this._data.afkRewardStock[key];
			GetRewardHelper.getItemReward(data.item.id, data.item.count);
		}
		Dispatcher.dispatchEvent(EventName.AncientTreeRefreshAfkReward);
	}

	// 可以升级或者挂机奖励满的时候显示红点
	isShowRedDot() {
		const levelTbl = this.getCurrentLevelTbl();
		const isAnyAfkRewardStockFull = GameDef.AncientTreeAfkRewardIds.some(
			(itemId, index) => {
				// 计算奖励上限
				const stockLimit: number = levelTbl[`afkReward${index + 1}`][2];
				let currentStock = 0;
				ArrayTool.ObjectForEach(this._data.afkRewardStock, (stockData, key) => {
					if (stockData.item.id === itemId) {
						currentStock += stockData.item.count;
					}
				});
				return currentStock >= stockLimit;
			}
		);
		return this.canUpgrade() || isAnyAfkRewardStockFull;
	}

	private isNextDay() {
		const now = GameDataManager.s_instance.getDateNow();
		if (DateTool.IsNextDay(this._data.afkDayStamp, now)) {
			this._data.afkDayStamp = now;
			this._data.afkDailyHasGenerated = {};
			this._data.todayWatering = 0;
			Dispatcher.dispatchEvent(EventName.AncientTreeRefreshWatering);
		}
	}

	dailyWatering() {
		this.isNextDay();
		if (this._data.todayWatering >= GameDef.AncientTreeDailyWaterLimit) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.ancienttreetip);
			return;
		}
		const tbl = this.getCurrentLevelTbl();
		const cost = ItemDataHelper.formatItemsFromList(tbl.waterCost);
		if (ItemDataHelper.isBagStorageEnough(cost)) {
			this._data.todayWatering += 1;
			ItemDataHelper.subOfBag(cost);
			const reward = ItemDataHelper.formatItemsFromList(tbl.waterReward);
			WindowHelper.s_instance.openWnd("Congratulation", null, [
				{ reward: reward },
			]);
			Dispatcher.dispatchEvent(EventName.AncientTreeRefreshWatering);
		} else {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
		}
	}

	getTodayhasWatering() {
		this.isNextDay();
		return this._data.todayWatering;
	}
	getAncientTreeLevel() {
		return this._data.level;
	}
}

class AncientTreeData {
	constructor(
		/**古树等级*/
		public level = { period: 1, rank: 1, star: 0 },
		/**当前等级奖励领取进度*/
		public hasget: number[] = [],
		/**挂机奖励库存*/
		public afkRewardStock: {
			[key: string]: { item: ItemData; position: number[] };
		} = {},
		/**挂机奖励上次刷新的时间戳*/
		public afkLastRefreshStamp: number = GameDataManager.s_instance.getDateNow(),
		/**挂机奖励日期时间戳*/
		public afkDayStamp: number = GameDataManager.s_instance.getDateNow(),
		/**今天已经生成的挂机奖励*/
		public afkDailyHasGenerated: { [id: number]: number } = {},
		/**今天已浇水次数*/
		public todayWatering: number = 0
	) { }
}
