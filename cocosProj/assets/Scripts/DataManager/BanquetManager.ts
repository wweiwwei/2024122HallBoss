import EventName from "../Config/EventName";
import GameActivity from "../Config/GameActivity";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { BanquetLvRewardTbl } from "../tblDataManager/BanquetLvRewardTbl";
import { BanquetRankRewardTbl } from "../tblDataManager/BanquetRankRewardTbl";
import { BanquetShopTbl } from "../tblDataManager/BanquetShopTbl";
import { BanquetTaskTbl } from "../tblDataManager/BanquetTaskTbl";
import { BanquetTeamBuyTbl } from "../tblDataManager/BanquetTeamBuyTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool, { GameDate } from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import { LvMissionData, MissionType } from "./MissionManager";
import NetworkManager from "./NetworkManager";
import { ItemDataHelper } from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";

const BanquetConfig = GameActivity.BanquetConfig;

export default class BanquetManager extends BaseMgr {
	protected id: string = "BanquetManager";
	protected localDataKey = GameDef.BanquetManager;
	private static _instance: BanquetManager;
	readonly banquetLvRewardTbls: BanquetLvRewardTbl[] = [];
	readonly banquetRankRewardTbls: BanquetRankRewardTbl[] = [];
	readonly banquetShopTbls: BanquetShopTbl[] = [];
	readonly banquetTaskTbls: BanquetTaskTbl[] = [];
	public static get s_instance(): BanquetManager {
		if (!BanquetManager._instance) {
			BanquetManager._instance = new BanquetManager();
		}
		return BanquetManager._instance;
	}
	private data: BanquetTask;
	public StartTime: number = 0
	public TaskEndTime: number = 0
	public EndTime: number = 0

	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

		if (!this.data) {
			this.data = new BanquetTask(BanquetConfig.ActiveName);
			const date = new GameDate()
			let taskName = `${date.getFullYear()}_${date.getMonth() + 1}_M1`
			this.data.TaskData2 = new BanquetData(taskName);
			this.data.TaskData2.startTime = date.thisMonthTimeByDay(BanquetConfig.openDayTime)
		}
		if (this.data.reset !== BanquetConfig.ActiveName) {
			const date = new GameDate()
			this.data = new BanquetTask(BanquetConfig.ActiveName);
			let taskName = `${date.getFullYear()}_${date.getMonth() + 1}_M1`
			this.data.TaskData2 = new BanquetData(taskName);
			this.data.TaskData2.startTime = date.thisMonthTimeByDay(BanquetConfig.openDayTime)
		}

		if (!this.data.TaskData2 || !this.data.TaskData2.startTime) {
			const date = new GameDate()
			let taskName = `${date.getFullYear()}_${date.getMonth() + 1}_M1`
			this.data.TaskData2 = new BanquetData(taskName);
			this.data.TaskData2.startTime = date.thisMonthTimeByDay(BanquetConfig.openDayTime)
		}

		this.onIsRsesettingTask()

		this.banquetLvRewardTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllBanquetLvRewardTbl()
		);
		this.banquetRankRewardTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllBanquetRankRewardTbl()
		);
		this.banquetShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllBanquetShopTbl()
		);
		this.banquetTaskTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllBanquetTaskTbl()
		);
	}

	getTaskEndTime() {
		return this.data.TaskData2.startTime + (BanquetConfig.taskEndLoogDay) * DateTool.OneDay
	}

	getEndTime() {
		return this.data.TaskData2.startTime + (BanquetConfig.endLoogDay) * DateTool.OneDay
	}

	onIsRsesettingTask() {
		const date = new GameDate()
		this.StartTime = this.data.TaskData2.startTime
		this.TaskEndTime = this.StartTime + (BanquetConfig.taskEndLoogDay) * DateTool.OneDay
		this.EndTime = this.StartTime + (BanquetConfig.endLoogDay) * DateTool.OneDay

		let nowTime = GameDataManager.s_instance.getPerformTime();
		let taskName = `${date.getFullYear()}_${date.getMonth() + 1}_M1`

		//每月重置
		if (nowTime > this.EndTime && this.data.TaskData2.ActiveName != taskName && nowTime > (date.thisMonthTimeByDay(BanquetConfig.openDayTime) - 2 * DateTool.OneDay)) {//提前两天重置任务
			this.data.TaskData2 = new BanquetData(taskName);
			const date = new GameDate()
			this.data.TaskData2.startTime = date.thisMonthTimeByDay(BanquetConfig.openDayTime)
		}
		// //提前两天重置活动 
		// if (nowTime > (this.StartTime - 2 * DateTool.OneDay)
		// 	&& nowTime < this.StartTime &&
		// 	this.data.TaskData2.ActiveName != taskName) {
		// 	this.data.TaskData2 = new BanquetData(taskName);
		// }
	}

	getBanquetConfig() {
		return BanquetConfig
	}

	static release() {
		this._instance = null;
	}

	getIntegrationId() { }
	getData() {
		return this.data;
	}
	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}
	isOpenActivity() {
		this.onIsRsesettingTask()
		let lv = PlayerManager.s_instance.getLevel();
		let now = GameDataManager.s_instance.getPerformTime();
		return (
			now > this.StartTime && now < this.EndTime && lv >= 2
		);
	}
	isOpenTask() {
		if (this.isOpenActivity()) {
			let lv = PlayerManager.s_instance.getLevel();
			let now = GameDataManager.s_instance.getPerformTime();
			return (now > this.StartTime && now < this.TaskEndTime && lv >= 2);
		} else {
			return false;
		}
	}
	/**
	 * 判断是否活动中用isOpenActivity
	 */
	getNowActivityDay() {
		let curDateNow = GameDataManager.s_instance.getPerformTime();
		if (curDateNow < this.StartTime) {
			return 1;
		} else {
			let day = Math.ceil((curDateNow - this.StartTime) / DateTool.OneDay);
			return day;
		}
	}
	private getBanquetLv() {
		for (let i = 0; i < this.banquetLvRewardTbls.length; i++) {
			if (this.banquetLvRewardTbls[i].Exp > this.data.TaskData2.LvExp) {
				return i;
			}
		}
		return this.banquetLvRewardTbls.length;
	}
	getBanquetLvInfo() {
		let info = {
			Lv: 0,
			LvOverflow: 0,
			NextLvRequire: 0,
		};
		info.Lv = this.getBanquetLv();
		info.LvOverflow =
			this.data.TaskData2.LvExp - (this.banquetLvRewardTbls[info.Lv - 1]?.Exp || 0);
		info.NextLvRequire =
			this.banquetLvRewardTbls[
				Math.min(info.Lv, this.banquetLvRewardTbls.length - 1)
			].Exp - (this.banquetLvRewardTbls[info.Lv - 1]?.Exp || 0);
		return info;
	}
	recvLvReward(lv: number) {
		if (lv > 0 && lv <= this.getBanquetLvInfo().Lv && !this.data.TaskData2.LvRewardRecved.includes(lv)) {
			let itemList = GetRewardHelper.getRewardListByList(
				this.banquetLvRewardTbls[lv - 1].Reward
			);
			GetRewardHelper.getItemRewardByList(itemList);
			this.data.TaskData2.LvRewardRecved.push(lv);
			WindowHelper.s_instance.openWnd("Congratulation", () => { }, [
				{ reward: itemList, skipObtain: true, titleLabel: "等级奖励" },
			]);
			Dispatcher.dispatchEvent(EventName.refBanquetLvRewardState);
			Dispatcher.dispatchEvent(EventName.refBanquetItemAdd);
		}
	}
	getLvRewardRecved() {
		return this.data.TaskData2.LvRewardRecved;
	}
	recvRankReward(rank: number) {
		if (!this.data.TaskData2.RankRewardRecved.includes(rank)) {
			for (let i = 0; i < this.banquetRankRewardTbls.length; i++) {
				let tbl = this.banquetRankRewardTbls[i];
				if (rank >= tbl.Point[0] && rank <= tbl.Point[1]) {
					let itemList = GetRewardHelper.getRewardListByList(
						this.banquetLvRewardTbls[i].Reward
					);
					GetRewardHelper.getItemRewardByList(itemList);
					this.data.TaskData2.LvRewardRecved.push(rank);
					WindowHelper.s_instance.openWnd("Congratulation", () => { }, [
						{ reward: itemList, skipObtain: true, titleLabel: "排名奖励" },
					]);
					break;
				}
			}
		}
	}
	//更新任务进度
	updateBanquetMissionProgress(type: number, targetId: number, count: number, extraParam?: any) {
		if (!this.isOpenTask()) {
			return;
		}
		let day = Math.min(7, this.getNowActivityDay());
		let bchange = false;
		for (let i = 0; i < this.data.TaskData2.BanquetTasks.length; i++) {
			let mission = this.data.TaskData2.BanquetTasks[i];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getBanquetTaskTblById(mission.id);
			if (tbl && tbl.DemandType == type && tbl.Day <= day) {
				if (type == MissionType.BANQUET_SIGN_IN && mission.progress >= 1) {
					mission.progress = 1;
					bchange = true;
				} else {
					mission.progress += count;
					bchange = true;
				}
			}
		}
		if (bchange) {
			Dispatcher.dispatchEvent(EventName.refBanquetTaskState);
		}
	}
	getMissionListByDay(Day: number) {
		return this.data.TaskData2.BanquetTasks.filter((task) => task["Day"] === Day);
	}
	getMissionList() {
		return this.data.TaskData2.BanquetTasks;
	}
	obtainAchievementMissionReward(id: number) {
		if (!this.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		this.data.TaskData2.BanquetTasks.filter((data) => data.id === id).forEach((data) => {
			if (data.id === id) {
				data.isGet = true;
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getBanquetTaskTblById(id);
				let tigerId = BanquetConfig.commonItemId;
				KnapsackManager.s_instance.addGoods(tigerId, tbl.Score);
				ToastHelper.showGoodsReward(tigerId, tbl.Score);
			}
		});
		Dispatcher.dispatchEvent(EventName.refBanquetItemAdd);
		Dispatcher.dispatchEvent(EventName.refBanquetTaskState);
	}
	addItem(itemType: "common" | "rare", _count: number) {
		if (!this.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.untasktime);
			return;
		}
		if (itemType === "common") {
			let count = KnapsackManager.s_instance.getGoodsById(BanquetConfig.commonItemId);
			_count = Math.min(count, _count);
			if (_count >= 1) {
				if (this.getTodayRemain() > 0 && this.getTodayRemain() >= _count) {
					KnapsackManager.s_instance.subGoods(BanquetConfig.commonItemId, _count);
					KnapsackManager.s_instance.addGoods(BanquetConfig.integrationId, BanquetConfig.commonItemScore * _count);
					this.data.TaskData2.integrationCount += BanquetConfig.commonItemScore * _count;
					if (this.getTodayRemain() > 0) {
						this.data.TaskData2.commonItemDailyCount[1] += Math.min(_count, BanquetConfig.commonItemDailyMax - this.data.TaskData2.commonItemDailyCount[1]);
						this.data.TaskData2.LvExp += BanquetConfig.commonItemScore * _count;
					}
					Dispatcher.dispatchEvent(EventName.refBanquetItemAdd);
					return true;
				} else {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_5);
				}
			}
		} else if (itemType === "rare") {
			let count = KnapsackManager.s_instance.getGoodsById(BanquetConfig.rareItemId);
			_count = Math.min(count, _count);
			if (_count >= 1) {
				KnapsackManager.s_instance.subGoods(BanquetConfig.rareItemId, _count);
				this.data.TaskData2.LvExp += BanquetConfig.rareItemScore * _count;
				KnapsackManager.s_instance.addGoods(BanquetConfig.integrationId, BanquetConfig.rareItemScore * _count);
				this.data.TaskData2.integrationCount += BanquetConfig.rareItemScore * _count;
				Dispatcher.dispatchEvent(EventName.refBanquetItemAdd);
				return true;
			}
		} else {
			let exhausted: never = itemType;
		}
	}
	getTodayRemain() {
		if (1 !== DateTool.getDayCount(this.data.TaskData2.commonItemDailyCount[0], GameDataManager.s_instance.getDateNow())) {
			this.data.TaskData2.commonItemDailyCount[0] = GameDataManager.s_instance.getDateNow();
			this.data.TaskData2.commonItemDailyCount[1] = 0;
		}
		return BanquetConfig.commonItemDailyMax - this.data.TaskData2.commonItemDailyCount[1];
	}
	getintegrationCount() {
		return this.data.TaskData2.integrationCount;
	}
	setintegrationCount(n: number) {
		this.data.TaskData2.integrationCount = n;
	}
	setBanquetLvExp(n: number) {
		this.data.TaskData2.LvExp = n;
	}
	getShopChargeCount(id: number) {
		if (!this.data.TaskData2.ShopChargeCount[id]) {
			this.data.TaskData2.ShopChargeCount[id] = 0;
		}
		return this.data.TaskData2.ShopChargeCount[id]
	}
	chargeItem(id: number, count: number) {
		if (!this.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		let tbl = GameDataManager.s_instance
			.getConfigPool()
			.getBanquetShopTblById(id);
		if (!tbl) {
			ToastHelper.showTip("错误的id");
			return;
		}
		if (tbl.Limit > 0 && this.getShopChargeCount(id) + count > tbl.Limit) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.countmax);
			return;
		}
		if (!this.data.TaskData2.ShopChargeCount[id]) {
			this.data.TaskData2.ShopChargeCount[id] = 0;
		}
		if (tbl.ShopType === 0 || tbl.ShopType === 2) {
			//积分兑换
			if (tbl.Unlock > this.data.TaskData2.integrationCount) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unlockneed);
				return;
			}
			let integration = KnapsackManager.s_instance.getGoodsById(
				BanquetConfig.integrationId
			);
			if (integration >= tbl.Integral * count) {
				KnapsackManager.s_instance.subGoods(
					BanquetConfig.integrationId,
					tbl.Integral * count
				);
				this.data.TaskData2.ShopChargeCount[id] += count;
				let items = ItemDataHelper.formatItemsFromList(tbl.Materiai).map(
					(item) => {
						return { id: item.id, count: item.count * count };
					}
				);
				GetRewardHelper.getItemRewardByList(items);
				WindowHelper.s_instance.openWnd("Congratulation", null, [
					{
						reward: items,
						skipObtain: true,
						titleLabel: MultilingualAllCode.Global.toasttip.itemexchange,
					},
				]);
				Dispatcher.dispatchEvent(EventName.refBanquetShop);
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_activescore);
				return;
			}
		} else if (tbl.ShopType === 1) {
			//钻石兑换
			let diamondCount = KnapsackManager.s_instance.getGoodsById(1);
			if (diamondCount >= tbl.diamond * count) {
				PlayerManager.s_instance.subDiamond(tbl.diamond * count);
				this.data.TaskData2.ShopChargeCount[id] += count;
				let items = ItemDataHelper.formatItemsFromList(tbl.Materiai).map(
					(item) => {
						return { id: item.id, count: item.count * count };
					}
				);
				GetRewardHelper.getItemRewardByList(items);
				WindowHelper.s_instance.openWnd("Congratulation", null, [
					{
						reward: items,
						skipObtain: true,
						titleLabel: MultilingualAllCode.Global.toasttip.itemexchange,
					},
				]);
				Dispatcher.dispatchEvent(EventName.refBanquetShop);
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_diamond);
				return;
			}
		} else if (tbl.ShopType === 3) {
			//粉钻兑换
			let diamondCount = KnapsackManager.s_instance.getGoodsById(30079);
			if (diamondCount >= tbl.pinkDiamond * count) {
				KnapsackManager.s_instance.subGoods(30079, tbl.pinkDiamond * count);
				this.data.TaskData2.ShopChargeCount[id] += count;
				let items = ItemDataHelper.formatItemsFromList(tbl.Materiai).map(
					(item) => {
						return { id: item.id, count: item.count * count };
					}
				);
				GetRewardHelper.getItemRewardByList(items);
				WindowHelper.s_instance.openWnd("Congratulation", null, [
					{
						reward: items,
						skipObtain: true,
						titleLabel: MultilingualAllCode.Global.toasttip.itemexchange,
					},
				]);
				Dispatcher.dispatchEvent(EventName.refBanquetShop);
			} else {
				ToastHelper.showTip(
					MultilingualAllCode.Global.common_tip.lack_pinkdiamond
				);
				return;
			}
		}
		Dispatcher.dispatchEvent(EventName.refBanquetItemAdd);
	}

	groupPurchasesItem(tbl: BanquetTeamBuyTbl, call_back: Function = null, failCall_back: Function = null) {
		let func = (callBack) => {
			this.banquetTeamHasBuy(tbl.id, () => {
				this.banquetTeamBuy(tbl.id, () => {
					callBack()
					ToastHelper.showTip("已参与团购")
				}, () => {
					this.banquetTeamBuyCoun(tbl.id, (data) => {
						if (data.count >= 50) {
							if (failCall_back)
								failCall_back()
							ToastHelper.showTip("人数已满!")
						}
						else {
							ToastHelper.showTip("参与团购失败!")
						}
					})
				})
			})
		}
		if (!this.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		if (!tbl) {
			ToastHelper.showTip("错误的tbl");
			return;
		}
		if (!this.data.TaskData2.ShopChargeCount[tbl.id]) {
			this.data.TaskData2.ShopChargeCount[tbl.id] = 0;
		}
		if (!this.data.TaskData2.ShopChargeCount[tbl.id]) {
			console.log("this.data.ShopChargeCount[tbl.id] =", this.data.TaskData2.ShopChargeCount[tbl.id])
			this.data.TaskData2.ShopChargeCount[tbl.id] = 0;
		}
		if (tbl.showType === 0) {
			let integration = KnapsackManager.s_instance.getGoodsById(
				BanquetConfig.integrationId
			);
			if (integration >= tbl.Integral) {
				if (tbl.ShopItemType == 1) {
					KnapsackManager.s_instance.subGoods(
						BanquetConfig.integrationId,
						tbl.Integral
					);
					ToastHelper.showGoodsReward(0, -tbl.Integral);
					this.data.TaskData2.ShopChargeCount[tbl.id] += 1;

					let items = ItemDataHelper.formatItemsFromList(tbl.Materiai).map(
						(item) => {
							return { id: item.id, count: item.count };
						}
					);
					GetRewardHelper.getItemRewardByList(items);
					WindowHelper.s_instance.openWnd("Congratulation", null, [
						{
							reward: items,
							skipObtain: true,
							titleLabel: MultilingualAllCode.Global.toasttip.itemexchange,
						},
					]);
				}
				else {
					func(() => {
						KnapsackManager.s_instance.subGoods(
							BanquetConfig.integrationId,
							tbl.Integral
						);
						ToastHelper.showGoodsReward(0, -tbl.Integral);
						this.data.TaskData2.ShopChargeCount[tbl.id] += 1;
						if (call_back)
							call_back()
					})
				}
				Dispatcher.dispatchEvent(EventName.refBanquetGroupPurchasesItem);
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_activescore);
				return;
			}
		} else if (tbl.showType === 1) {
			//钻石兑换
			let diamondCount = KnapsackManager.s_instance.getGoodsById(1);
			if (diamondCount >= tbl.diamond) {
				if (tbl.ShopItemType == 1) {
					PlayerManager.s_instance.subDiamond(tbl.diamond);
					ToastHelper.showGoodsReward(1, -tbl.diamond);
					this.data.TaskData2.ShopChargeCount[tbl.id] += 1;

					let items = ItemDataHelper.formatItemsFromList(tbl.Materiai).map(
						(item) => {
							return { id: item.id, count: item.count };
						}
					);
					GetRewardHelper.getItemRewardByList(items);
					WindowHelper.s_instance.openWnd("Congratulation", null, [
						{
							reward: items,
							skipObtain: true,
							titleLabel: MultilingualAllCode.Global.toasttip.itemexchange,
						},
					]);
				}
				else {
					func(() => {
						PlayerManager.s_instance.subDiamond(tbl.diamond);
						ToastHelper.showGoodsReward(1, -tbl.diamond);
						this.data.TaskData2.ShopChargeCount[tbl.id] += 1;
						if (call_back)
							call_back()
					})
				}
				Dispatcher.dispatchEvent(EventName.refBanquetGroupPurchasesItem);
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_diamond);
				return;
			}
		} else if (tbl.showType === 2) {
			//粉钻兑换
			let diamondCount = KnapsackManager.s_instance.getGoodsById(30079);
			if (diamondCount >= tbl.pinkDiamond) {

				if (tbl.ShopItemType == 1) {
					KnapsackManager.s_instance.subGoods(30079, tbl.pinkDiamond);
					ToastHelper.showGoodsReward(30079, -tbl.pinkDiamond);
					this.data.TaskData2.ShopChargeCount[tbl.id] += 1;

					let items = ItemDataHelper.formatItemsFromList(tbl.Materiai).map(
						(item) => {
							return { id: item.id, count: item.count };
						}
					);
					GetRewardHelper.getItemRewardByList(items);
					WindowHelper.s_instance.openWnd("Congratulation", null, [
						{
							reward: items,
							skipObtain: true,
							titleLabel: MultilingualAllCode.Global.toasttip.itemexchange,
						},
					]);
				}
				else {
					func(() => {
						KnapsackManager.s_instance.subGoods(30079, tbl.pinkDiamond);
						ToastHelper.showGoodsReward(30079, -tbl.pinkDiamond);
						this.data.TaskData2.ShopChargeCount[tbl.id] += 1;
						if (call_back)
							call_back()
					})
				}

				Dispatcher.dispatchEvent(EventName.refBanquetGroupPurchasesItem);
			} else {
				ToastHelper.showTip(
					MultilingualAllCode.Global.common_tip.lack_pinkdiamond
				);
				return;
			}
		}
	}

	//购买团购物品，返回成功
	banquetTeamBuy(teamBuyId: number, callBack: Function, fileCallBack: Function) {
		// return new Promise<void>((resolve, reject) => {
		NetworkManager.request("banquet/teamBuy", {
			teamBuyId: teamBuyId
		}).then((data) => {
			if (data.errCode != 0) {
				console.log("访问失败")
				return
			}
			console.log("NetworkManager banquet teamBuy =", data)
			if (callBack && data.success)
				callBack()
			else {
				console.log("购买失败")
				if (fileCallBack)
					fileCallBack()
			}
		});
		// });
	}

	//是否已经购买
	banquetTeamHasBuy(teamBuyId: number, callBack: Function) {
		// return new Promise<void>((resolve, reject) => {
		NetworkManager.request("banquet/teamHasBuy", {
			teamBuyId: teamBuyId
		}).then((data) => {
			if (data.errCode != 0) {
				console.log("访问失败")
				return
			}
			console.log("NetworkManager banquet teamHasBuy =", data)
			if (callBack && !data.hasBuy)
				callBack()
			else
				console.log("已经购买过这个商品")
		});
		// });
	}

	//团购购买数量
	banquetTeamBuyCoun(teamBuyId: number, callBack: Function) {
		NetworkManager.request("banquet/teamBuyCount", {
			teamBuyId: teamBuyId
		}).then((data) => {
			if (data.errCode != 0) {
				console.log("访问失败")
				return
			}
			console.log("NetworkManager banquetTeamBuyCoun 2=", data)
			if (callBack)
				callBack({
					count: data.count,
					discount: data.discount
				})
		});
	}
}

class BanquetTask {
	constructor(
		public reset: string = '重置8',
		public TaskData = null,
		public TaskData2: BanquetData = null,
	) { }
}

class BanquetData {
	BanquetTasks: LvMissionData[] = [];
	constructor(
		public ActiveName: string,

		public startTime: number = 0,
		// public TaskEndTime: number = 0,
		// public endTime: number = 0,

		public LvExp: number = 0,
		public integrationCount: number = 0, //本次积分获取
		public LvRewardRecved: number[] = [],
		public RankRewardRecved: number[] = [],
		public ShopChargeCount: { [id: number]: number } = {},
		public commonItemDailyCount: [number, number] = [0, 0] //普通道具此日使用情况[日期时间戳,已使用数量]
	) {
		const taskTbls: BanquetTaskTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllBanquetTaskTbl()
		);
		taskTbls.forEach((tbl, idx) => {
			this.BanquetTasks[idx] = new LvMissionData(tbl.id, 0, tbl.Require);
			this.BanquetTasks[idx]["Day"] = tbl.Day;
		});
	}
}
