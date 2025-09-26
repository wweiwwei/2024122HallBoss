import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { IntegralChestTbl } from "../tblDataManager/IntegralChestTbl";
import { IntegralRewardTbl } from "../tblDataManager/IntegralRewardTbl";
import { IntegralTaskTbl } from "../tblDataManager/IntegralTaskTbl";
import ArrayTool from "../Utils/ArrayTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import GameDataManager from "./GameDataManager";
import MissionManager, {
	LvMissionData,
	LvMissionDataHelper,
	MissionState,
	MissionType,
} from "./MissionManager";
import MissionManualManager from "./MissionManualManager";
import { ItemData, ItemDataHelper } from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";
import TreasureChestManager from "./TreasureChestManager";
const integralConfig = {
	name: "integralXX",
};
export default class IntegralChestManager extends BaseMgr {
	private static _instance: IntegralChestManager;
	protected id = "IntegralChestManager";
	protected localDataKey = GameDef.IntegralChestData;
	public static get s_instance(): IntegralChestManager {
		if (!IntegralChestManager._instance) {
			IntegralChestManager._instance = new IntegralChestManager();
		}
		return IntegralChestManager._instance;
	}
	private data: IntegralTreasureChestData;
	private readonly integralTaskTbls: IntegralTaskTbl[] = [];
	private readonly integralTaskTypeList: number[] = [];
	private readonly integralChestTbls: IntegralChestTbl[] = [];
	private readonly integralChestIdList: number[] = [];
	private readonly integralRewardTbls: IntegralRewardTbl[] = [];

	constructor() {
		super();
		this.integralTaskTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllIntegralTaskTbl()
		);
		this.integralChestTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllIntegralChestTbl()
		);
		this.integralChestTbls.forEach((tbl) =>
			this.integralChestIdList.push(tbl.id)
		);
		this.integralRewardTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllIntegralRewardTbl()
		);
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		this.initData();
	}
	static release() {
		this._instance = null;
	}
	initData() {
		if (!this.data) {
			this.data = new IntegralTreasureChestData(integralConfig.name);
		}
		if (this.data.Name !== integralConfig.name) {
			this.data = new IntegralTreasureChestData(integralConfig.name);
		}
		this.integralTaskTbls.forEach((tbl) => {
			//以便于可以动态增加任务
			if (this.integralTaskTypeList.indexOf(tbl.DemandType) === -1) {
				this.integralTaskTypeList.push(tbl.DemandType);
			}
			if (!this.data.integralTasks[tbl.id]) {
				this.data.integralTasks[tbl.id] = new LvMissionData(
					tbl.id,
					0,
					tbl.StartRequire
				);
			}
		});
		this.integralChestTbls.forEach((tbl) => {
			if (!this.data.chestStorage[tbl.id]) {
				this.data.chestStorage[tbl.id] = 0;
			}
		});
		this.resetPointCount();
	}
	getData() {
		return this.data;
	}
	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}
	updateIntegralTaskProgress(
		type: number,
		targetId: number,
		count: number,
		extraParam?: any
	) {
		if (!this.isOpenActivity()) {
			return;
		}
		if (this.integralTaskTypeList.indexOf(type) === -1) {
			return;
		}
		let bchange = false;
		Object.keys(this.data.integralTasks)
			.map((key) => Number(key))
			.forEach((id) => {
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getIntegralTaskTblById(id);
				if (tbl && tbl.DemandType == type) {
					this.data.integralTasks[id].progress += count;
					bchange = true;
				}
			});
		if (bchange) {
			Dispatcher.dispatchEvent(EventName.refIntegralTask);
		}
	}
	getMissionList() {
		let list: LvMissionData[] = [];
		Object.keys(this.data.integralTasks)
			.map((key) => Number(key))
			.forEach((id) => {
				list.push(this.data.integralTasks[id]);
			});
		return list;
	}
	obtainAchievementMissionReward(id: number) {
		if (!this.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		if (
			this.data.integralTasks[id] &&
			this.data.integralTasks[id].progress >= this.data.integralTasks[id].demand
		) {
			let info = this.getRewardInfo(id, this.data.integralTasks[id].progress);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getIntegralTaskTblById(id);
			let items = GetRewardHelper.getRewardListByList(
				tbl.RewardCount.map((value, idx) => {
					if (idx % 2 === 1) {
						return value * info.itemCount;
					} else {
						return value;
					}
				})
			);
			this.addIntegralChest(items);
			if (!this.data.integralFinishedCount[id]) {
				this.data.integralFinishedCount[id] = 0;
			}
			this.data.integralFinishedCount[id] += info.itemCount;
			let stepCount =
				Math.floor(this.data.integralFinishedCount[tbl.id] / tbl.Step[0]) *
				tbl.Step[1];
			let lastRemain = info.remain;
			this.data.integralTasks[id] = new LvMissionData(
				tbl.id,
				lastRemain,
				Math.min(tbl.StartRequire + stepCount, tbl.Require)
			); //任务是可以循环完成的，并逐步增加难度到最高难度

			Dispatcher.dispatchEvent(EventName.refIntegralTask);
		}
	}
	getRewardInfo(taskId: number, progress: number) {
		let info = { itemCount: 0, consumeCount: 0, remain: progress };
		let remain = progress;
		let finishedCount = this.data.integralFinishedCount[taskId] || 0;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getIntegralTaskTblById(taskId);
		let stepCount = Math.floor(finishedCount / tbl.Step[0]) * tbl.Step[1];
		let curNeed = Math.min(tbl.StartRequire + stepCount, tbl.Require);
		while (remain >= curNeed) {
			info.itemCount++;
			finishedCount++;
			info.consumeCount += curNeed;
			remain -= curNeed;
			stepCount = Math.floor(finishedCount / tbl.Step[0]) * tbl.Step[1];
			curNeed = Math.min(tbl.StartRequire + stepCount, tbl.Require);
		}
		info.remain = remain;
		// console.log(info)
		return info;
	}
	addIntegralChest(items: ItemData[]) {
		items.forEach((item) => {
			if (this.integralChestIdList.indexOf(item.id) > -1) {
				if (!this.data.chestStorage[item.id]) {
					this.data.chestStorage[item.id] = 0;
				}
				this.data.chestStorage[item.id] += item.count;
				let tbl = GameDataManager.s_instance
					.getConfigPool()
					.getIntegralChestTblById(item.id);
				ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text2, [tbl.Name.toString(), item.count.toString()]));
				MissionManager.s_instance.updateMissionProgress(
					MissionType.INTEGRALCHEST_CONSUME,
					tbl.id,
					item.count
				);
			} else {
				console.error(item, "错误的食盒id");
			}
		});
		Dispatcher.dispatchEvent(EventName.refIntegralChest);
	}

	getIntegralChestStorage() {
		return this.data.chestStorage;
	}
	openIntegralChest(id: number, count: number) {
		if (this.data.chestStorage[id] && this.data.chestStorage[id] >= count && count > 0 && count <= 100) {
			if (!this.data.chestOpenedCount[id]) {
				this.data.chestOpenedCount[id] = 0;
			}
			this.data.chestStorage[id] -= count;
			this.data.chestOpenedCount[id] += count;
			MissionManager.s_instance.updateMissionProgress(MissionType.OPEN_INTEGRAL_CHEST, id, count);
			let rewardList: ItemData[] = [];
			for (let i = 0; i < count; i++) {
				rewardList = rewardList.concat(this.getCompleteOpenReward(id));
			}
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getIntegralChestTblById(id);
			this.data.point += tbl.Point * count;
			rewardList = ItemDataHelper.combineReward(rewardList);
			GetRewardHelper.getItemRewardByList(rewardList);
			WindowHelper.s_instance.openWnd("Congratulation", () => { }, [
				{ reward: rewardList, skipObtain: true, titleLabel: MultilingualAllCode.Global.common_tip.openRwd },
			]);
			Dispatcher.dispatchEvent(EventName.refIntegralChest);
			Dispatcher.dispatchEvent(EventName.refIntegralPoint);

			// TreasureChestManager.s_instance.reduceChest(id);
		}
	}
	getCompleteOpenReward(id: number) {
		let lv = PlayerManager.s_instance.getLevel();
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getIntegralChestTblById(id);
		const rewardList: { id: number; count: number }[] = [];
		tbl.MaterialProbability.forEach((p, i) => {
			if (ProbabilityTool.isHappend(p / 100000)) {
				const count = Math.ceil(
					ProbabilityTool.getRandomInt(tbl.MaterialMin[i], tbl.MaterialMax[i]) *
					(1 + lv * tbl.LvCoefficient[i] * 0.0001)
				);
				if (rewardList.length <= 6) {
					rewardList.push({ id: tbl.MaterialId[i], count: count });
				}
			}
		});
		if (ProbabilityTool.isHappend(tbl.Collection[0] / 100000)) {
			const weights = TreasureChestManager.s_instance.CollectionWeight[id].map(data => data.Weight);
			const collectionIds = TreasureChestManager.s_instance.CollectionWeight[id].map(data => data.CollectionId);
			const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
			const cId = collectionIds[rdIndex];
			const count = ProbabilityTool.getRandomInt(tbl.Collection[1], tbl.Collection[2]);
			rewardList.push({ id: cId, count: count });
		}
		return rewardList;
	}
	addPoint(n: number) {
		if (!isNaN(n)) {
			this.data.point += n;
			Dispatcher.dispatchEvent(EventName.refIntegralPoint);
		}
	}
	setPointCount(n: number) {
		if (!isNaN(n)) {
			this.data.point = n;
			Dispatcher.dispatchEvent(EventName.refIntegralPoint);
		}
	}
	resetPointCount() {
		let point = 0;
		Object.keys(this.data.chestOpenedCount)
			.map((n) => Number(n))
			.forEach((id) => {
				let count = this.data.chestOpenedCount[id];
				let tbl = GameDataManager.s_instance
					.getConfigPool()
					.getIntegralChestTblById(id);
				point += tbl.Point * count;
			});
		this.data.point = point;
	}
	getPointCount() {
		return this.data.point;
	}
	getCirculateLv(lv: number) {//相对等级，不断循环,9个一次循环
		return lv % 9;
	}
	getCirculatePoint() {//相对等级，不断循环,9个一次循环
		let pt = 0;
		for (let i = 0; i < 9; i++) {
			pt += this.integralRewardTbls[i].Exp
		}
		return pt;
	}
	getCurPointRewardInfo() {
		let info = {
			hasNext: false,
			// curLv: this.data.pointRewardLv,
			curLvPoint: 0,
			curFullPoint: 0,
			nextTbl: null as IntegralRewardTbl,
		};
		let index = this.getCirculateLv(this.data.pointRewardLv)
		let nextTbl = this.integralRewardTbls[index];
		if (nextTbl) {
			let circlePt = this.data.point;
			let prePt = Math.floor(this.data.pointRewardLv / 9) * this.getCirculatePoint();
			this.integralRewardTbls.forEach(it => {
				if (it.Lv <= this.getCirculateLv(this.data.pointRewardLv)) {
					prePt += it.Exp
				}
			})
			info.curLvPoint = circlePt - prePt;
			info.curFullPoint = nextTbl.Exp;
			info.nextTbl = nextTbl;
			info.hasNext = true;
		}
		return info;
	}
	getCurPointReward() {
		let info = this.getCurPointRewardInfo();
		if (info.hasNext && info.curLvPoint >= info.curFullPoint) {
			let nextTbl = this.integralRewardTbls.filter(
				(tbl) => tbl.Lv === this.getCirculateLv(this.data.pointRewardLv) + 1
			)[0];
			if (nextTbl) {
				let items = GetRewardHelper.getRewardListByList(nextTbl.Reward);
				this.addIntegralChest(items);
				this.data.pointRewardLv++;
				Dispatcher.dispatchEvent(EventName.refIntegralPoint);
			}
		}
	}
	checkMissionRedtip() {
		return this.getMissionList().some(
			(task) => LvMissionDataHelper.getState(task) === MissionState.FINISH
		);
	}
	checkRedtip() {
		let info = this.getCurPointRewardInfo();
		return (
			this.checkMissionRedtip() ||
			(info.hasNext && info.curLvPoint >= info.curFullPoint)
		);
	}
	isOpenActivity() {
		// return MissionManualManager.s_instance.isAchieveMissionComplete(220031);
		return MissionManualManager.s_instance.isAchieveMissionComplete(220024);
	}

	isShowRedDot() {
		const haveStorage = Object.keys(this.data.chestStorage).some(id => this.data.chestStorage[id] > 0);
		return haveStorage;
	}

	isNeedWeakGuide() {
		return this.data.needWeakGuide;
	}
	setNeedWeakGuide(bneed: boolean) {
		this.data.needWeakGuide = bneed;
	}
}

class IntegralTreasureChestData {
	constructor(
		public Name: string = "", //用作重置标识
		public integralTasks: { [id: number]: LvMissionData } = {}, //任务状态记录
		public integralFinishedCount: { [id: number]: number } = {}, //完成任务数统计
		public chestStorage: { [id: number]: number } = {}, //现有宝箱数
		public chestOpenedCount: { [id: number]: number } = {}, //已开宝箱计数
		public point: number = 0, //积分
		public pointRewardLv: number = 0, //已领积分等级奖励
		public needWeakGuide: boolean = true //首次开启入口显示光圈引导
	) { }
}
