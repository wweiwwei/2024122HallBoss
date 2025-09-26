import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import { NewbieTaskAwardTbl } from "../tblDataManager/NewbieTaskAwardTbl";
import { NewbieTaskTbl } from "../tblDataManager/NewbieTaskTbl";
import ArrayTool from "../Utils/ArrayTool";
import GameDataManager from "./GameDataManager";
import {
	FixMissionList,
	LvMissionData,
	LvMissionDataHelper,
} from "./MissionManager";
import { ItemData, ItemDataHelper } from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";

export default class NewbieTaskManager extends BaseMgr {
	protected id: string = "NewbieTaskManager";
	protected localDataKey = GameDef.NewbieTaskManager;

	private static _instance: NewbieTaskManager;
	public static get s_instance(): NewbieTaskManager {
		if (!NewbieTaskManager._instance) {
			NewbieTaskManager._instance = new NewbieTaskManager();
		}
		return NewbieTaskManager._instance;
	}
	private data: NewbieTaskData;
	public readonly NewbietaskChargeid: number = 2089;
	constructor() {
		super();
		// if (!GameDef.SystemInclude.isNewPackage) return;
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		if (!this.data) {
			this.data = new NewbieTaskData(this.createNewNewbieTaskState());
		}
	}
	static release() {
		this._instance = null;
	}
	dataFix() {
		this.data.NewbieTasks.forEach((data) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getNewbieTaskTblById(data.id);
			if (FixMissionList.indexOf(tbl.DemandType) > -1) {
				data.progress = LvMissionDataHelper.getMissionInitProgress(tbl);
			}
		});
	}
	getData() {
		return this.data;
	}
	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}

	getCurProgressPoint(): number {
		let pointSummary = 0;
		this.data.NewbieTasks.forEach((task) => {
			if (task.isGet) {
				let abl = GameDataManager.s_instance
					.getConfigPool()
					.getNewbieTaskTblById(task.id);
				pointSummary += abl.ProgressAward;
			}
		});
		return pointSummary;
	}
	getSumProgressPoint(): number {
		let pointSummary = 0;
		this.data.NewbieTasks.forEach((task) => {
			let abl = GameDataManager.s_instance
				.getConfigPool()
				.getNewbieTaskTblById(task.id);
			pointSummary += abl.ProgressAward;
		});
		return pointSummary;
	}
	public obtainNewbieTaskReward(id: number): boolean {
		let hasupdate = false;
		this.data.NewbieTasks.forEach((tbl) => {
			if (tbl.id === id && !tbl.isGet && tbl.progress >= tbl.demand) {
				tbl.isGet = true;
				hasupdate = true;
			}
		});
		if (hasupdate) {
			this.saveData();
			Dispatcher.dispatchEvent(EventName.refNewbieTask);
			let data = GameDataManager.s_instance
				.getConfigPool()
				.getNewbieTaskTblById(id);
			ToastHelper.showTip(`${MultilingualAllCode.NewbieTaskManager.text1} ??value1==${data.ProgressAward}`);
		}
		return hasupdate;
	}

	public anyNewbieTaskFinished(): boolean {
		for (let tbl of this.data.NewbieTasks) {
			if (!tbl.isGet && tbl.progress >= tbl.demand) {
				return true;
			}
		}
		return false;
	}
	public anyReawrdCouldRevieve(): boolean {
		let curProgress = this.getCurProgressPoint();
		let tbls = this.getNewbieTaskAwardTbls();
		for (let tbl of tbls) {
			if (tbl.ProgressDemand <= curProgress) {
				if (!this.data.awardFree.includes(tbl.id)) return true;
				if (this.data.isPay && !this.data.awardCharge.includes(tbl.id))
					return true;
			}
		}
		return false;
	}
	public isRecieveAllReward(): boolean {
		let tbls = this.getNewbieTaskAwardTbls();
		for (let tbl of tbls) {
			if (!this.data.awardFree.includes(tbl.id)) return false;
			if (this.data.isPay && !this.data.awardCharge.includes(tbl.id))
				return false;
		}
		return true;
	}
	isAwardRecieved(id: number, bFreeAward: boolean): boolean {
		let award = bFreeAward ? this.data.awardFree : this.data.awardCharge;
		return award.includes(id);
	}
	public receiveAward(id: number, bFreeAward: boolean): boolean {
		if (!bFreeAward && !this.data.isPay) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.chargeunlocktip);
			return false;
		}
		let task = this.getNewbieTaskAwardTblById(id);
		let progress = this.getCurProgressPoint();
		if (task.ProgressDemand > progress) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.progresstip);
			return false;
		}
		let award = bFreeAward ? this.data.awardFree : this.data.awardCharge;
		if (award.includes(id)) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.rewardtip);
			return false;
		}
		let item = this.getAwardInfo(id, bFreeAward);
		ItemDataHelper.addToBag(item);
		award.push(id);
		Dispatcher.dispatchEvent(EventName.refNewbieTask);
		return true;
	}
	isPay(): boolean {
		return this.data.isPay;
	}

	getNewbieTaskStates(): LvMissionData[] {
		return this.data.NewbieTasks;
	}
	getNewbieTaskStateById(id: number): LvMissionData {
		for (let taskState of this.data.NewbieTasks) {
			if (taskState.id === id) {
				return taskState;
			}
		}
	}
	getNewbieTaskTblById(id: number): NewbieTaskTbl {
		return GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(id);
	}
	getNewbieTaskAwardTbls(): NewbieTaskAwardTbl[] {
		return ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllNewbieTaskAwardTbl()
		);
	}
	private getNewbieTaskAwardTblById(id: number): NewbieTaskAwardTbl {
		return GameDataManager.s_instance
			.getConfigPool()
			.getNewbieTaskAwardTblById(id);
	}
	getNewbieTaskById(id: number): LvMissionData {
		for (let task of this.data.NewbieTasks) {
			if (task.id === id) {
				return task;
			}
		}
	}
	newbieTaskAwardPurchase(): boolean {
		if (this.data.isPay) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unlocktip2);
			return false;
		}
		PlayerManager.s_instance.chargeDiamond(this.NewbietaskChargeid);
	}
	newbieTaskAwardPurchaseSucceed() {
		this.data.isPay = true;
		Dispatcher.dispatchEvent(EventName.refNewbieTask);
		this.saveData();
	}
	private createNewNewbieTaskState(): LvMissionData[] {
		const newbieTaskTbls: NewbieTaskTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllNewbieTaskTbl()
		);
		let tasksState: LvMissionData[] = [];
		for (let tbl of newbieTaskTbls) {
			let data: LvMissionData = new LvMissionData(tbl.id, 0, tbl.Require);
			tasksState.push(data);
		}
		return tasksState;
	}
	private getAwardInfo(id: number, bFree: boolean): ItemData {
		let tbl: NewbieTaskAwardTbl = GameDataManager.s_instance
			.getConfigPool()
			.getNewbieTaskAwardTblById(id);
		if (bFree) {
			return new ItemData(tbl.FreeRewardCount[0], tbl.FreeRewardCount[1]);
		} else {
			return new ItemData(tbl.ChargeRewardCount[0], tbl.ChargeRewardCount[1]);
		}
	}
	updateNewbieTaskProgress(
		type: number,
		targetId: number,
		count: number,
		extraParam?: any
	) {
		// if (!GameDef.SystemInclude.isNewPackage) return;
		if (!this.data.isPay && this.isNewbieTaskOutdated()) {
			return;
		}
		this.data.NewbieTasks.forEach((data) =>
			LvMissionDataHelper.updateNewbieMissionData(data, type, targetId, count)
		);
		Dispatcher.dispatchEvent(EventName.refNewbieTask);
	}
	isNewbieTaskOutdated(): boolean {
		let starttime = this.data.Time;
		let Deadline = starttime + 7 * 24 * 60 * 60 * 1000;
		let now = GameDataManager.s_instance.getDateNow();
		let b = now > Deadline;
		return b;
	}
}

class NewbieTaskData {
	constructor(
		public NewbieTasks: LvMissionData[],
		public awardFree: number[] = [],
		public awardCharge: number[] = [],
		public Time: number = GameDataManager.s_instance.getDateNow(),
		public isPay: boolean = false
	) { }
}
