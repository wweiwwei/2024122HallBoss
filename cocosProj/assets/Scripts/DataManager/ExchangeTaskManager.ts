import EventName from "../Config/EventName";
import GameActivity from "../Config/GameActivity";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { ChargeTbl } from "../tblDataManager/ChargeTbl";
import { ExchangeShopTbl } from "../tblDataManager/ExchangeShopTbl";
import { ExchangeTaskTbl } from "../tblDataManager/ExchangeTaskTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool, { GameDate } from "../Utils/DateTool";
import WindowName from "../Window/WindowName";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import { LvMissionData, MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";

export default class ExchangeTaskManager extends BaseMgr {
	protected id: string = "ExchangeTaskManager";
	protected localDataKey = GameDef.ExchangeTaskManager;
	private static _instance: ExchangeTaskManager;
	readonly ExchangeShopTbls: ExchangeShopTbl[] = [];
	public static get s_instance(): ExchangeTaskManager {
		if (!ExchangeTaskManager._instance) {
			ExchangeTaskManager._instance = new ExchangeTaskManager();
		}
		return ExchangeTaskManager._instance;
	}
	private data: ExchangeTask;
	private config = GameActivity.ExchangeTaskConfig
	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		if (!this.data) {
			this.data = new ExchangeTask();
		}
		if (this.data.reset !== '重置1') {
			this.data = new ExchangeTask();
		}
		Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
			if (!this.data.TaskData[it]) {
				this.data.TaskData[it] = new ExchangeTaskData(it, this.config[it].ActiveName)
			}
			if (this.data.TaskData[it].ActiveName !== this.config[it].ActiveName) {
				this.data.TaskData[it] = new ExchangeTaskData(it, this.config[it].ActiveName)
			}
		})

		this.ExchangeShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllExchangeShopTbl()
		);
	}
	static release() {
		this._instance = null;
	}
	getData() {
		return this.data;
	}
	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}
	getConfig() {
		return this.config[this.getCurOpenTaskType()];
	}
	getCurOpenTaskType() {
		let TaskType = -1;//-1代表没有任何开放的活动
		Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
			let cfg = this.config[it]
			let lv = PlayerManager.s_instance.getLevel();
			let now = GameDataManager.s_instance.getPerformTime();
			if (now > cfg.StartTime && now < cfg.EndTime && lv >= 2) {
				TaskType = it
			}
		})
		return TaskType
	}
	isOpenActivity() {//只要有一个开放的活动
		return this.getCurOpenTaskType() !== -1
	}
	isOpenTask() {
		if (this.isOpenActivity()) {
			let lv = PlayerManager.s_instance.getLevel();
			let now = GameDataManager.s_instance.getPerformTime();
			let cfg = this.getConfig()
			return (now > cfg.StartTime && now < cfg.TaskEndTime && lv >= 2);
		} else {
			return false;
		}
	}
	/**
	 * 判断是否活动中用isOpenActivity
	 */
	getNowActivityDay() {
		let cfg = this.getConfig()
		let curDateNow = GameDataManager.s_instance.getPerformTime();
		if (curDateNow < cfg.StartTime) {
			return 1;
		} else {
			let day = Math.ceil((curDateNow - cfg.StartTime) / DateTool.OneDay);
			return day;
		}
	}
	//更新任务进度
	updateMissionProgress(type: number, targetId: number, count: number, extraParam?: any) {
		if (!this.isOpenTask()) {
			return;
		}
		let day = Math.min(3, this.getNowActivityDay());
		let bchange = false;
		let openid = this.getCurOpenTaskType()
		for (let i = 0; i < this.data.TaskData[openid].ExchangeTasks.length; i++) {
			let mission = this.data.TaskData[openid].ExchangeTasks[i];
			const tbl = GameDataManager.s_instance.getConfigPool().getExchangeTaskTblById(mission.id);
			if (tbl && tbl.DemandType == type && tbl.Day <= day) {
				if (type == MissionType.EXCHANGE_TASK && mission.progress >= 1) {
					mission.progress = 1;
					bchange = true;
				} else {
					mission.progress += count;
					bchange = true;
				}
			}
		}
		if (bchange) {
			Dispatcher.dispatchEvent(EventName.refExchangeTaskState);
		}
	}
	getMissionListByDay(Day: number) {
		let openid = this.getCurOpenTaskType()
		return this.data.TaskData[openid].ExchangeTasks.filter((task) => task["Day"] === Day);
	}
	getMissionList() {
		let openid = this.getCurOpenTaskType()
		return this.data.TaskData[openid].ExchangeTasks;
	}
	obtainAchievementMissionReward(id: number) {
		if (!this.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		let openid = this.getCurOpenTaskType()
		let cfg = this.getConfig()
		this.data.TaskData[openid].ExchangeTasks.filter((data) => data.id === id).forEach((data) => {
			if (data.id === id) {
				data.isGet = true;
				const tbl = GameDataManager.s_instance.getConfigPool().getExchangeTaskTblById(id);
				this.data.TaskData[openid].integrationCount += tbl.Score
				KnapsackManager.s_instance.addGoods(cfg.commonItemId, tbl.Score)
				WindowHelper.s_instance.openWnd("Congratulation", () => {
				}, [{ reward: [{ id: cfg.commonItemId, count: tbl.Score }], skipObtain: true, titleLabel: "恭喜获得" }]);
			}
		});
		Dispatcher.dispatchEvent(EventName.refExchangeTaskState);
	}
	getChargeCount(id: number) {
		let openid = this.getCurOpenTaskType()
		return this.data.TaskData[openid].ShopChargeCount[id] || 0
	}
	chargeItem(id: number, count: number) {
	}
	chargeItem_callback(chargeTbl: ChargeTbl) {
	}
	exchangeItem(id: number, count: number, isShowTips: boolean = false) {
		let tbl = GameDataManager.s_instance.getConfigPool().getExchangeShopTblById(id)
		if (tbl) {
			let openid = this.getCurOpenTaskType()
			let chargeCount = this.getChargeCount(id)
			const cost = new Item(tbl.Cost[0], tbl.Cost[1] * count)
			if (cost.id == 1 && isShowTips) {
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					MultilingualAllCode.ExchangeTaskManager.text1,
					() => {
						if (!Item.checkStorage([cost])) {
							ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_mat)
						} else if ((tbl.Limit === -1 || tbl.Limit >= chargeCount + count)) {
							this.data.TaskData[openid].ShopChargeCount[id] = chargeCount + count
							Item.subItem([cost])
							let items = GetRewardHelper.getRewardListByList(tbl.Materiai).map((item) => {
								item.count *= count;
								return item
							});
							WindowHelper.s_instance.openWnd("Congratulation", () => {
							}, [{ reward: items }]);
							Dispatcher.dispatchEvent(EventName.refExchangeTaskState);
						}
					}]);
			} else {
				if (!Item.checkStorage([cost])) {
					ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_mat)
				} else if ((tbl.Limit === -1 || tbl.Limit >= chargeCount + count)) {
					this.data.TaskData[openid].ShopChargeCount[id] = chargeCount + count
					Item.subItem([cost])
					let items = GetRewardHelper.getRewardListByList(tbl.Materiai).map((item) => {
						item.count *= count;
						return item
					});
					WindowHelper.s_instance.openWnd("Congratulation", () => {
					}, [{ reward: items }]);
					Dispatcher.dispatchEvent(EventName.refExchangeTaskState);
				}
			}
		}
	}
}
class ExchangeTask {
	constructor(
		public reset: string = '重置1',
		public TaskData: { [TaskType: number]: ExchangeTaskData } = {},
	) { }
}
class ExchangeTaskData {
	ExchangeTasks: LvMissionData[] = [];
	constructor(
		public TaskType: number,
		public ActiveName: string,
		public integrationCount: number = 0,//积分道具数
		public ShopChargeCount: { [id: number]: number } = {},
	) {
		const taskTbls: ExchangeTaskTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllExchangeTaskTbl());
		taskTbls.filter((it) => it.TaskType === this.TaskType).forEach((tbl, idx) => {
			this.ExchangeTasks[idx] = new LvMissionData(tbl.id, 0, tbl.Require);
			this.ExchangeTasks[idx]["Day"] = tbl.Day;
		});
	}
}
