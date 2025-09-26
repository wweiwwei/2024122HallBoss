import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import DialogueHelper from "../Helper/DialogueHelper";
import ToastHelper from "../Helper/ToastHelper";
import WeakGuideHelper from "../Helper/WeakGuideHelper";
import WindowHelper from "../Helper/WindowHelper";
import { AchievementMissionTbl } from "../tblDataManager/AchievementMissionTbl";
import { FacilityTbl } from "../tblDataManager/FacilityTbl";
import { MissionLvTbl } from "../tblDataManager/MissionLvTbl";
import { MissionTbl } from "../tblDataManager/MissionTbl";
import { SystemUnlockTbl } from "../tblDataManager/SystemUnlockTbl";
import ArrayTool from "../Utils/ArrayTool";
import BanquetManager from "./BanquetManager";
import BattleManager, { BattleMapConfigHelper } from "./BattleManager";
import CardPoolManager from "./CardPoolManager";
import ChallengePassManager from "./ChallengePassManager";
import EmployeeManager from "./EmployeeManager";
import EnemyManager from "./EnemyManager";
import ExchangeTaskManager from "./ExchangeTaskManager";
import FacilityManager from "./FacilityManager";
import ForceGuideManager from "./ForceGuideManager";
import FormulaManager from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import GuidanceManager from "./GuidanceManager";
import IntegralChestManager from "./IntegralChestManager";
import KnapsackManager from "./KnapsackManager";
import MaterialShopManager from "./MaterialShopManager";
import MissionManualManager from "./MissionManualManager";
import NewbieTaskManager from "./NewbieTaskManager";
import NewPlayerSevenDayManager from "./NewPlayerSevenDayManager";
import NewYearManager from "./NewYearManager";
import OrderManager from "./OrderManager";
import GameActivityHelper from "./Pack/GameActivityHelper";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";
import SDKManager from "./SDKManager";
import TalentEffectManager from "./TalentEffectManager";
import YearBeastManager from "./YearBeastManager";
import CatVendorMandager from "./CatVendorMandager";
import { NewTalentEffectTbl } from "../tblDataManager/NewTalentEffectTbl";
import { Item } from "../Entity/Item";

export default class MissionManager extends BaseMgr {
	protected id: string = "Mission";
	protected localDataKey = GameDef.MissionData;
	private static _instance: MissionManager;

	public static get s_instance(): MissionManager {
		if (!MissionManager._instance) {
			MissionManager._instance = new MissionManager();
		}
		return MissionManager._instance;
	}

	private missionConfigs: MissionTbl[][] = [];
	private missionData: MissionData;

	private missionLvTbls: { [Level: number]: MissionLvTbl } = {};

	private formulaUnlockMission: { [FormulaId: number]: number } = {};
	private unlockFloorMission: { [unlockFloor: number]: number } = {};
	private unlockFacilityMission: { [FacilityId: number]: number } = {};

	private TreeMap: Map<number, MissionTbl[]>;

	// 类型:{设施ID:[任务ID列表]}
	private BuffMap: { [type: number]: { [TargetId: number]: number[] } } = {};

	constructor() {
		super();
		this.missionData = DataHelper.s_instance.getData(
			this.localDataKey,
			this.id
		);
		this.initData();
	}
	static release() {
		this._instance = null;
	}
	initData() {
		// if (this.missionData.isReturnMissionPoint == null)
		// 	this.missionData.isReturnMissionPoint = false
		const MissionTbls: MissionTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMissionTbl()
		);

		const MissionLvTbls: MissionLvTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMissionLvTbl()
		);
		const AchievementMissionTbls: AchievementMissionTbl[] =
			ArrayTool.ObjectToArray(
				GameDataManager.s_instance.getConfigPool().getAllAchievementMissionTbl()
			);
		AchievementMissionTbls.forEach((tbl) => {
			if (tbl.RewardFacility[0] > 0) {
				this.unlockFacilityMission[tbl.RewardFacility[0]] = tbl.id;
			}
		});
		MissionLvTbls.forEach((tbl) => {
			this.missionLvTbls[tbl.Level] = tbl;
		});
		MissionTbls.forEach((tbl) => {
			if (!this.missionConfigs[tbl.Level]) {
				this.missionConfigs[tbl.Level] = [];
			}
			this.missionConfigs[tbl.Level].push(tbl);
		});

		this.TreeMap = new Map();
		MissionTbls.forEach((tbl) => {
			const col = tbl.Grid[0];
			if (!this.TreeMap.get(col)) {
				this.TreeMap.set(col, []);
			}
			this.TreeMap.get(col).push(tbl);
		});

		// 构建解锁Id表
		MissionTbls.forEach((tbl) => {
			if (tbl.UnlockFloor) {
				this.unlockFloorMission[tbl.UnlockFloor] = tbl.id;
			}
			if (tbl.UnlockFomulaId) {
				this.formulaUnlockMission[tbl.UnlockFomulaId] = tbl.id;
			}
			if (tbl.UnlockFacilityId[0]) {
				tbl.UnlockFacilityId.forEach((id) => {
					this.unlockFacilityMission[id] = tbl.id;
				});
			}
			if (tbl.BuffReward[0]) {
				if (!this.BuffMap[tbl.BuffReward[0]]) {
					this.BuffMap[tbl.BuffReward[0]] = {};
				}
				if (!this.BuffMap[tbl.BuffReward[0]][tbl.BuffReward[1]]) {
					this.BuffMap[tbl.BuffReward[0]][tbl.BuffReward[1]] = [];
				}
				this.BuffMap[tbl.BuffReward[0]][tbl.BuffReward[1]].push(tbl.id);
			}
		});
		MissionLvTbls.forEach((tbl) => {
			if (tbl.UnlockFloor) {
				this.unlockFloorMission[tbl.UnlockFloor] = tbl.id;
			}
			if (tbl.UnlockFacilityId[0]) {
				tbl.UnlockFacilityId.forEach((id) => {
					this.unlockFacilityMission[id] = tbl.id;
				});
			}
		});

		if (!this.missionData) {
			this.missionData = new MissionData();
			this.setMissionData(true);
			if (this.missionData.mission[190003]) {
				this.missionData.mission[190003].isGet = true;
				this.saveData();
			}

		}

		// 版本更新最大等级刷新任务
		const keys = Object.keys(this.missionData.mission);
		if (keys.length === 0) {
			this.setMissionData(true);
		}
	}

	getData() {
		return this.missionData;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.missionData);
	}

	IsFirstOpen() {
		return this.missionData.sign;
	}

	Sign() {
		this.missionData.sign = true;
		SDKManager.s_instance.onEvent(`signTestment`, {});
		Dispatcher.dispatchEvent(EventName.SignTestment);
		this.saveData();
	}

	private setMissionData(firstLv = false) {
		const Tbls = this.missionConfigs[PlayerManager.s_instance.getLevel()];
		this.missionData.mission = {};
		if (Tbls) {
			Tbls.forEach((tbl) => {
				const mission = new LvMissionData(
					tbl.id,
					firstLv ? 0 : LvMissionDataHelper.getMissionInitProgress(tbl),
					tbl.Require ? tbl.Require : 0
				);
				this.missionData.mission[tbl.id] = mission;
			});
		}
		this.saveData();
	}

	MissionDemandFix() {
		const tbls = this.missionConfigs[PlayerManager.s_instance.getLevel()];
		if (tbls) {
			tbls.forEach((tbl) => {
				if (this.missionData.mission[tbl.id]) {
					this.missionData.mission[tbl.id].demand = tbl.Require;
					if (FixMissionList.indexOf(tbl.DemandType) > -1) {
						this.missionData.mission[tbl.id].progress =
							LvMissionDataHelper.getMissionInitProgress(tbl);
					}
				}
			});
			this.saveData();
		}
	}

	getMissionBuffMap() {
		return this.BuffMap;
	}

	getMissionTreeMap() {
		return this.TreeMap;
	}

	getMissionTblsByLv(lv: number) {
		return this.missionConfigs[lv];
	}

	getMissionTblsConfig() {
		return this.missionConfigs;
	}

	getMissionLvTbl(lv: number) {
		return this.missionLvTbls[lv];
	}

	getMissionName(missionId: number) {
		let tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(missionId);
		return [this.missionLvTbls[tbl.Level].LevelName, tbl.LevelName];
	}

	getFacilityLevelLimit() {
		const lv = PlayerManager.s_instance.getLevel();
		return this.missionLvTbls[lv].FacilityLv;
	}

	getFormulaLevelLimit() {
		const lv = PlayerManager.s_instance.getLevel();
		return this.missionLvTbls[lv].FomulaLv;
	}

	getDefaultMissionId() {
		const keys = Object.keys(this.missionData.mission);
		return Number(keys[0]);
	}

	updateMissionProgress(
		type: number,
		targetId: number,
		count: number,
		extraParam?: any
	) {
		try {
			if (!GameDataManager.s_instance.dataInited) return;
			MissionManualManager.s_instance.updateDailyMissionProgress(type, targetId, count, extraParam);
			MissionManualManager.s_instance.updateAchievementMissionProgress(type, targetId, count, extraParam);
			NewYearManager.s_instance.updateNewYearMissionProgress(type, targetId, count, extraParam);
			BanquetManager.s_instance.updateBanquetMissionProgress(type, targetId, count, extraParam);
			ExchangeTaskManager.s_instance.updateMissionProgress(type, targetId, count, extraParam);
			CatVendorMandager.s_instance.updateMissionProgress(type, targetId, count, extraParam);
			IntegralChestManager.s_instance.updateIntegralTaskProgress(type, targetId, count, extraParam);
			NewbieTaskManager.s_instance.updateNewbieTaskProgress(type, targetId, count, extraParam);
			NewPlayerSevenDayManager.s_instance.updateProgress(type, targetId, count, extraParam);
			const dataList: LvMissionData[] = ArrayTool.ObjectToArray(
				this.missionData.mission
			);
			dataList.forEach((data) => {
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getMissionTblById(data.id);
				if (tbl && tbl.DemandType === type) {
					if (FixMissionList.indexOf(tbl.DemandType) > -1) {
						data.progress = LvMissionDataHelper.getMissionInitProgress(tbl);
					} else if (TargetMissionList.indexOf(tbl.DemandType) > -1) {
						if (tbl.TargetId === targetId) {
							data.progress += count;
						}
					} else {
						data.progress += count;
					}
				}
			});
			Dispatcher.dispatchEvent(EventName.refMission);
			this.saveData();
		} catch (e) {
			console.error(e);
		}
	}

	obtainMissionReward(id: number) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(id);
		if (tbl.TrophyRequire) {
			if (!PlayerManager.s_instance.subTrophy(tbl.TrophyRequire)) {
				let result = WeakGuideHelper.s_instance.TrophyGetHelp();
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text3, [result.tip.toString()]),
					() => {
						WindowHelper.s_instance.openWnd(result.window, null);
						WindowHelper.s_instance.closeWnd(WindowName.Mission);
					},
					null,
					MultilingualAllCode.Global.common_tip.confirm,
					MultilingualAllCode.Global.common_tip.cancel,
				]);
			}
		}
		if (tbl.CoinRequire) {
			PlayerManager.s_instance.subMoney(tbl.CoinRequire);
		}
		tbl.UnlockFacilityId.forEach((id) => {
			if (!id) return;
			FacilityManager.s_instance.addFacilityToStock(id);
		});
		tbl.UnlockEmployee.forEach((id) => {
			if (!id) return;
			EmployeeManager.s_instance.addEmployeeById(id, true);
		});
		this.missionData.mission[id].isGet = true;
		this.onLvMissionComplete(id);

		this.saveData();
	}

	canUpgrade() {
		const dataList: LvMissionData[] = ArrayTool.ObjectToArray(
			this.missionData.mission
		);
		const unComplete = dataList.some(
			(data) => LvMissionDataHelper.getState(data) !== MissionState.HAVE_GET
		);
		const nextlv = PlayerManager.s_instance.getLevel() + 1;
		const tbl = this.getMissionLvTbl(nextlv);
		let TrophyEnough = false;
		if (tbl) {
			const trophy = PlayerManager.s_instance.getTrophy();
			if (trophy >= tbl.TrophyRequire) {
				TrophyEnough = true;
			}
		}
		const canUpgrade = !unComplete && TrophyEnough;
		if (canUpgrade) {
			Dispatcher.dispatchEvent(EventName.UpgradeAvailable);
		}
		return canUpgrade;
	}

	LevelUpgrade() {
		if (this.canUpgrade()) {
			PlayerManager.s_instance.addLevel();
			const lv = PlayerManager.s_instance.getLevel();
			const tbl = this.getMissionLvTbl(lv);
			if (!PlayerManager.s_instance.subTrophy(tbl.TrophyRequire)) {
				let result = WeakGuideHelper.s_instance.TrophyGetHelp();
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text3, [result.tip.toString()]),
					() => {
						WindowHelper.s_instance.openWnd(result.window, null);
						WindowHelper.s_instance.closeWnd(WindowName.Mission);
					},
					null,
					MultilingualAllCode.Global.common_tip.confirm,
					MultilingualAllCode.Global.common_tip.cancel,
				]);
			}
			tbl.UnlockFacilityId.forEach((id) => {
				if (!id) return;
				FacilityManager.s_instance.addFacilityToStock(id);
			});
			// tbl.UnlockEmployee.forEach(id=>{
			//     if(!id)return;
			//     EmployeeManager.s_instance.addEmployeeById(id,true);
			// })
			this.setMissionData();
			this.saveData();
			this.systemUnlockCheck(tbl.id);
		}
	}

	/**
	 * 获取当前任务可完成状态
	 *
	 */
	getMissionRequireState(id: number) {
		const data = this.missionData.mission[id];
		if (!data) return MissionRequireState.NEED_UPGRADE;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(id);
		if (tbl == null) return MissionRequireState.CAN_COMPLETE;
		const isFinish = LvMissionDataHelper.getState(data) === MissionState.FINISH;
		if (!isFinish) return MissionRequireState.NEED_COMPLETE_MISSION;
		let preComplete = true;
		if (tbl.Pre[0]) {
			tbl.Pre.forEach((preId) => {
				const preData = this.missionData.mission[preId];
				let preFinish: boolean;
				if (!preData) {
					preFinish = true;
				} else {
					preFinish =
						LvMissionDataHelper.getState(preData) === MissionState.HAVE_GET;
				}
				preComplete = preComplete && preFinish;
			});
		}
		if (!preComplete) return MissionRequireState.NEED_UNLOCK_PRE;
		const trophy = PlayerManager.s_instance.getTrophy();
		if (trophy < tbl.TrophyRequire) return MissionRequireState.NEED_TROPHY;
		const money = PlayerManager.s_instance.getMoney();
		if (money < tbl.CoinRequire) return MissionRequireState.NEED_COIN;
		return MissionRequireState.CAN_COMPLETE;
	}

	isMaxMissionLv() {
		// const keys = Object.keys(this.missionData.mission);
		// return keys.length === 0;
		const maxLv = Math.max(
			...Object.keys(this.missionLvTbls).map((key) => Number(key))
		);
		return PlayerManager.s_instance.getLevel() >= maxLv;
	}

	getMissionData() {
		return this.missionData.mission;
	}

	getLevelName() {
		const lv = PlayerManager.s_instance.getLevel();
		return this.missionLvTbls[lv].LevelName;
	}

	//#region Unlock

	/**
	 * 传入配方ID，返回解锁该配方的任务
	 *
	 */
	getFormulaUnlockMission(FormulaId: number) {
		return this.formulaUnlockMission[FormulaId];
	}

	/**
	 * 返回解锁所需的任务ID或者等级表ID
	 *
	 */
	getUnlockFloorMission(index: number) {
		if (index === 2) return GameDef.FirstFloorUnlock;
		return this.unlockFloorMission[index];
	}

	/**
	 * 返回解锁所需的任务ID或者等级表ID
	 *
	 */
	getUnlockFacilityMission(FacilityId: number) {
		return this.unlockFacilityMission[FacilityId];
	}

	//#endregion

	//#region isMissionComplete

	isMissionComplete(missionId: number) {
		// TODO等级判断调整
		if (!missionId) return true;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(missionId);
		if (tbl) {
			const data = this.missionData.mission[missionId];
			if (data) {
				return data.isGet;
			}
			const lv = PlayerManager.s_instance.getLevel();
			if (tbl.Level < lv) {
				return true;
			} else {
				return false;
			}
		} else {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMissionLvTblById(missionId);
			const lv = PlayerManager.s_instance.getLevel();
			if (tbl) {
				if (lv >= tbl.Level) {
					return true;
				} else {
					return false;
				}
			}
			return MissionManualManager.s_instance.isAchieveMissionComplete(
				missionId
			);
		}
	}
	public completedMissionCount(): number {
		let sum = 0;
		let lv = PlayerManager.s_instance.getLevel();
		Object.keys(this.missionConfigs).forEach((missionLv) => {
			if (Number(missionLv) < lv) {
				sum += this.missionConfigs[missionLv].length;
			}
		});
		Object.keys(this.missionData.mission).forEach((missionId) => {
			if (this.missionData.mission[missionId].isGet) {
				sum++;
			}
		});
		return sum;
	}
	//#endregion

	checkMissionRedDot() {
		const missionList = Object.keys(this.missionData.mission);
		const showRedDot = missionList.some(
			(id) =>
				this.getMissionRequireState(Number(id)) ===
				MissionRequireState.CAN_COMPLETE
		);
		if (showRedDot) {
			Dispatcher.dispatchEvent(EventName.NewKnowledgeAvailable);
		}
		return showRedDot;
	}

	//#region callback
	private onLvMissionComplete(missionId: number) {
		SDKManager.s_instance.onEvent("Science", {
			Science_Id: missionId.toString(),
		});
		GuidanceManager.s_instance.finishGuidance(missionId);
		Dispatcher.dispatchEvent(EventName.refMission, [missionId]);
		Dispatcher.dispatchEvent(EventName.refBossOrder);
		this.systemUnlockCheck(missionId);
		this.updateMissionProgress(MissionType.COMPLETE_LV_MISSION, missionId, 1);
		this.updateMissionProgress(MissionType.UNLOCK_FOOD, missionId, 1);
		this.updateMissionProgress(MissionType.UPGRADE_FOOD, missionId, 1);
	}

	// 科技完成或者等级提升的时候解锁功能测试
	systemUnlockCheck(id: number) {
		let showSysUnlock: Function = null;
		const shopSystemTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSystemUnlockTblById(GameDef.SystemUnlockId.materialShop);
		if (shopSystemTbl.MissionId.some((missionId) => missionId === id)) {
			MaterialShopManager.s_instance.sysUnlockRefresh();
		}
		const systemTbls: SystemUnlockTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllSystemUnlockTbl()
		);
		const Unlock = systemTbls.filter((tbl) => tbl.MissionId[0] === id);
		Unlock.forEach((tbl) => {
			if (tbl.id === GameDef.SystemUnlockId.takeAwayOrder) {
				OrderManager.s_instance.refreshTakeawayOrders(true);
			} else if (tbl.id === GameDef.SystemUnlockId.signIn) {
				// WindowHelper.s_instance.openWnd(WindowName.SignIn);
			} else if (tbl.id === GameDef.SystemUnlockId.employeeInFacility) {
				Dispatcher.dispatchEvent(EventName.unlockEmployeeInFacility);
			} else if (tbl.id === GameDef.SystemUnlockId.bossOrder) {
				Dispatcher.dispatchEvent(EventName.unlockBossOrder);
			} else if (tbl.id === GameDef.SystemUnlockId.employee) {
				Dispatcher.dispatchEvent(EventName.showNewEmployeeTip);
			} else if (tbl.id === GameDef.SystemUnlockId.rubbish) {
				Dispatcher.dispatchEvent(EventName.setRubbish, [5]);
			} else if (tbl.id === GameDef.SystemUnlockId.thief) {
				Dispatcher.dispatchEvent(EventName.setThief);
			} else if (tbl.id === GameDef.SystemUnlockId.diamondGift) {
				Dispatcher.dispatchEvent(EventName.setDiamondGift);
			} else if (tbl.id === GameDef.SystemUnlockId.YearBeast) {
				YearBeastManager.s_instance.resetYearBeastInfo();
			} else if (tbl.id === GameDef.SystemUnlockId.Enemy) {
				EnemyManager.s_instance.resetEnemyInfo();
			}

			if (tbl.isShow == 1) {
				showSysUnlock = () => {
					WindowHelper.s_instance.openWnd(
						"NewFunction",
						() => {
							Dispatcher.dispatchEvent(EventName.showNewFunctionGuide, [
								tbl.Node,
							]);
						},
						[tbl.id]
					);
				};
			}
		});

		const showDialogue1 = DialogueHelper.s_instance.missionFinish(
			id,
			showSysUnlock
		);
		const showDialogue2 = DialogueHelper.s_instance.scienceFinish(
			id,
			showSysUnlock
		);
		const showDialogue3 = DialogueHelper.s_instance.titleFinsih(
			id,
			showSysUnlock
		);
		if (!showDialogue1 && !showDialogue2 && !showDialogue3) {
			if (showSysUnlock) {
				showSysUnlock();
			}
		}
		Dispatcher.dispatchEvent(EventName.checkUnlockUI);
		GameDataManager.s_instance.saveToServer();
		ForceGuideManager.s_instance.checkGuideEnd(`1`, id.toString());
	}
	//#endregion

	// //返还点数
	// getMissionPoint() {
	// 	if (this.missionData.isReturnMissionPoint)
	// 		return
	// 	let sum = 0;
	// 	Object.keys(this.missionData.mission).forEach((missionId) => {
	// 		if (this.missionData.mission[missionId].isGet) {
	// 			sum++;
	// 		}
	// 	});

	// 	let sum2 = 0
	// 	let lv = PlayerManager.s_instance.getLevel();
	// 	Object.keys(this.missionConfigs).forEach((missionLv) => {
	// 		if (Number(missionLv) < lv) {
	// 			sum2 += this.missionConfigs[missionLv].length;
	// 		}
	// 	});
	// 	let arr = []
	// 	arr.push(new Item(30059, sum2))
	// 	WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: arr }]);
	// 	this.missionData.isReturnMissionPoint = true
	// }
}

export class MissionData {
	constructor(
		public mission: { [id: number]: LvMissionData } = {},
		public sign = false,
		// public isReturnMissionPoint = false,//是否返还点数
	) { }
}

export class LvMissionData {
	public id: number;
	public progress: number;
	public demand: number;
	public isGet: boolean;
	public isPay: boolean;
	constructor(
		id: number,
		progress: number,
		demand: number,
		isPay: boolean = false
	) {
		this.id = id;
		this.progress = progress;
		this.demand = demand;
		this.isGet = false;
		this.isPay = isPay;
	}
}


export type BaseMissionTbl = {
	id: number;
	DemandType: number;
	TargetId: number;
	Require: number;
	ExtraRequire: number[];
};

export class LvMissionDataHelper {
	public static getState(data: LvMissionData) {
		if (data.isGet) {
			return MissionState.HAVE_GET;
		} else {
			if (data.progress < data.demand) {
				return MissionState.UNFINISH;
			} else {
				return MissionState.FINISH;
			}
		}
	}

	public static updateNewbieMissionData(
		data: LvMissionData,
		type: number,
		targetId: number,
		count: number
	) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getNewbieTaskTblById(data.id);
		if (tbl && tbl.DemandType === type) {
			if (FixMissionList.indexOf(tbl.DemandType) > -1) {
				data.progress = LvMissionDataHelper.getMissionInitProgress(tbl);
			} else if (TargetMissionList.indexOf(tbl.DemandType) > -1) {
				if (tbl.TargetId === targetId) {
					data.progress += count;
				}
			} else {
				data.progress += count;
			}
		}
	}

	public static getMissionInitProgress(tbl: BaseMissionTbl) {
		// Todo 获取任务初始进度
		let progress = 0;
		switch (tbl.DemandType) {
			case MissionType.NO_MISSION:
				progress = 1000000;
				break;
			case MissionType.UPGRADE_FACILITY:
				const lv = FacilityManager.s_instance.getFacilityLevel(tbl.TargetId);
				progress = lv;
				break;
			case MissionType.GET_FACILITY:
				const BuildingLv = FacilityManager.s_instance.getFacilityLevel(
					tbl.TargetId
				);
				if (BuildingLv > 0) {
					progress = 1;
				}
				break;
			case MissionType.GET_CHARACTER:
				progress = EmployeeManager.s_instance.IsExistEmployee(tbl.TargetId)
					? 1
					: 0;
				break;
			case MissionType.UPGRADE_CHARACTER:
				progress = EmployeeManager.s_instance.GetEmployeeMaxLv();
				break;
			case MissionType.UPGRADE_FOOD:
				const FormulaExp = FormulaManager.s_instance.getFormulaExp(
					tbl.TargetId
				);
				progress = FormulaExp.level + 1;
				const FormulaUnlock = MissionManager.s_instance.isMissionComplete(
					MissionManager.s_instance.getFormulaUnlockMission(tbl.TargetId)
				);
				if (!FormulaUnlock) {
					progress = 0;
				}
				break;
			case MissionType.UNLOCK_FOOD:
				const isUnlock = FormulaManager.s_instance.checkUnlockCondition(
					tbl.TargetId
				);
				progress = isUnlock ? 1 : 0;
				break;
			case MissionType.MAKE_FOOD:
				const count = FormulaManager.s_instance.getAccMakeCount(tbl.TargetId);
				progress = count;
				break;
			case MissionType.HAVE_CHARACTER:
				progress = EmployeeManager.s_instance.getEmployeeList().length;
				break;
			case MissionType.EQUIP_CHARACTER:
				// Todo
				progress = tbl.Require;
				break;
			case MissionType.BUILD_DECORATION:
				progress = FacilityManager.s_instance.getExistFacilityCountByType(2);
				break;
			case MissionType.BUILD_DORMITORY:
				progress = FacilityManager.s_instance.getExistFacilityCountByType(4);
				break;
			case MissionType.PLAYER_LEVEL:
				const PlayerlLevel = PlayerManager.s_instance.getLevel();
				if (PlayerlLevel >= tbl.ExtraRequire[0]) {
					progress = 1;
				} else {
					progress = 0;
				}

				break;
			case MissionType.UNLOCK_NEW_FLOOR:
				const floor = BattleManager.s_instance.getMaxFloor();
				if (floor >= tbl.ExtraRequire[0]) {
					progress = 1;
				} else {
					progress = 0;
				}
				break;
			case MissionType.COMPLETE_LV_MISSION:
				const isComplete = MissionManager.s_instance.isMissionComplete(
					tbl.TargetId
				);
				progress = isComplete ? 1 : 0;
				break;
			// case MissionType.CLEAN_RUBBISH:
			//     progress = tbl.Require;
			//     break;
			case MissionType.SIGN_IN:
				progress = PlayerManager.s_instance.getSignInDay();
				break;
			// case MissionType.KICK_OUT_GANGSTER:
			//     progress = tbl.Require;
			//     break;
			case MissionType.UPGRADE_SLOT_LEVEL:
				progress = PlayerManager.s_instance.getSlotLevel();
				break;
			// case MissionType.GET_MATERIAL:
			//     progress = KnapsackManager.s_instance.getGoodsById(tbl.TargetId);
			//     break;
			case MissionType.SET_EMPLOYEE_IN_FACILITY:
				progress = FacilityManager.s_instance.getEmployeeInFacilityCount();
				break;
			case MissionType.GET_MATERIAL_ACC:
				progress = KnapsackManager.s_instance.getAccGoodsById(tbl.TargetId);
				break;
			case MissionType.UPGRADE_DECORATION:
				progress = FacilityManager.s_instance.getFacilityCountByLevelAndType(
					tbl.ExtraRequire[0],
					2
				);
				break;
			case MissionType.COST_MATERIAL_ACC:
				progress = KnapsackManager.s_instance.getAccCostGoodsById(tbl.TargetId);
				break;
			case MissionType.ChALLENGE_PASS_LV:
				const challengeIndex = ChallengePassManager.s_instance.getData().curLv;
				if (challengeIndex > tbl.ExtraRequire[0]) {
					progress = 1;
				} else {
					progress = 0;
				}
				break;
			case MissionType.PAY:
				// todo
				progress = 0;
				break;
			case MissionType.ACC_CONQUER_FLOOR:
				progress = BattleManager.s_instance.getAccConquerCount();
				break;
			// case MissionType.UPGRADE_LIFE_TECH:
			// 	progress = TalentEffectManager.s_instance.getLvByTalentName("life");
			// 	break;
			// case MissionType.UPGRADE_ATTACK_TECH:
			// 	progress = TalentEffectManager.s_instance.getLvByTalentName("attack");
			// 	break;
			case MissionType.OPEN_fight_Knowledge:
				progress = TalentEffectManager.s_instance.getTalentLength();
				break;
			case MissionType.TOTAL_PAY:
				progress = GameActivityHelper.s_instance.getPlayerMoney();
				break;
			case MissionType.MINE_MAX_FLOOR:
				progress = PropertyManager.s_instance.get("mineMaxFloor");
				break;
			case MissionType.RECRUIT_EMPLOYEE_TOTAL_COUNT:
				progress = CardPoolManager.s_instance.getGuaranteeTotal();
				if (progress > tbl.Require) progress = tbl.Require;
				break;
			case MissionType.MAX_FACILITY_LV:
				progress = FacilityManager.s_instance.getCurrentMaxFacilityLv();
				break;
		}
		return progress;
	}

	public static getMissionDescription(tbl: BaseMissionTbl) {
		// ToDo 获取任务描述  
		let name = "x";
		let count = tbl.Require;
		let extra: number = tbl.ExtraRequire[0];
		if (!isNaN(tbl.ExtraRequire[0])) {
			extra = tbl.ExtraRequire[0]
		}
		if (
			tbl.DemandType === MissionType.UPGRADE_FACILITY ||
			tbl.DemandType === MissionType.GET_FACILITY
		) {
			const FacilityTbl = GameDataManager.s_instance
				.getConfigPool()
				.getFacilityTblById(tbl.TargetId);
			name = FacilityTbl.Name;
		} else if (tbl.DemandType === MissionType.GET_CHARACTER) {
			const employeeTbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(tbl.TargetId);
			name = employeeTbl.Name;
		} else if (
			tbl.DemandType === MissionType.UPGRADE_FOOD ||
			tbl.DemandType === MissionType.UNLOCK_FOOD ||
			tbl.DemandType === MissionType.MAKE_FOOD ||
			tbl.DemandType === MissionType.GET_MATERIAL ||
			tbl.DemandType === MissionType.COMPLETE_NORMAL_ORDER_WITH_CERTAIN_FOOD ||
			tbl.DemandType === MissionType.MAKE_FOOD_NO_ACC ||
			tbl.DemandType === MissionType.GET_MATERIAL_ACC ||
			tbl.DemandType === MissionType.COST_MATERIAL_ACC
		) {
			const materialTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(tbl.TargetId);
			name = materialTbl.Name;
		} else if (tbl.DemandType === MissionType.COMPLETE_NORMAL_ORDER) {
			name = MultilingualAllCode.GameDef.MissionDescription.normalOrder;
		} else if (tbl.DemandType === MissionType.COMPLETE_BOSS_ORDER) {
			name = MultilingualAllCode.GameDef.MissionDescription.bossOrder;
		} else if (tbl.DemandType === MissionType.COMPLETE_RIDER_ORDER) {
			name = MultilingualAllCode.GameDef.MissionDescription.riderOrder;
		} else if (tbl.DemandType === MissionType.BUSINESS_TRIP) {
			name = MultilingualAllCode.GameDef.MissionDescription.businessTrip;
		} else if (tbl.DemandType === MissionType.HAVE_CHARACTER) {
			// TODO
			name = MultilingualAllCode.MissionManager.text1;
		} else if (tbl.DemandType === MissionType.EQUIP_CHARACTER) {
			// TODO
			name = MultilingualAllCode.MissionManager.text1;
		} else if (
			tbl.DemandType === MissionType.BUILD_DECORATION ||
			tbl.DemandType === MissionType.UPGRADE_DECORATION
		) {
			// TODO
			name = MultilingualAllCode.MissionManager.text2;
		} else if (tbl.DemandType === MissionType.MINE) {
			// TODO
			name = MultilingualAllCode.MissionManager.text3;
		} else if (tbl.DemandType === MissionType.PLAYER_LEVEL) {
			// TODO
			name = MultilingualAllCode.MissionManager.text4;
		} else if (tbl.DemandType === MissionType.GET_COIN) {
			// TODO
			name = MultilingualAllCode.MissionManager.text5;
		} else if (tbl.DemandType === MissionType.MAKE_ANY_FOOD) {
			// TODO
			name = MultilingualAllCode.MissionManager.text6;
		} else if (tbl.DemandType === MissionType.SHOP_ITEM) {
			// TODO
			name = MultilingualAllCode.MissionManager.text7;
		} else if (tbl.DemandType === MissionType.DAILY_MISSION) {
			// TODO
			name = MultilingualAllCode.MissionManager.text8;
		} else if (tbl.DemandType === MissionType.CHECK_NEWS) {
			name = MultilingualAllCode.MissionManager.text9;
		} else if (tbl.DemandType === MissionType.EXPLORE_NOTE) {
			name = MultilingualAllCode.MissionManager.text15;
		} else if (tbl.DemandType === MissionType.UNLOCK_NEW_FLOOR) {
			name = MultilingualAllCode.MissionManager.text16;
		} else if (tbl.DemandType === MissionType.COMPLETE_LV_MISSION) {
			const missionTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMissionTblById(tbl.TargetId);
			name = missionTbl.LevelName;
		} else if (tbl.DemandType === MissionType.SIGN_IN) {
			name = MultilingualAllCode.MissionManager.text10;
		} else if (tbl.DemandType === MissionType.KICK_OUT_GANGSTER) {
			name = MultilingualAllCode.MissionManager.text11;
		} else if (tbl.DemandType === MissionType.CLEAN_RUBBISH) {
			name = MultilingualAllCode.MissionManager.text12;
		} else if (tbl.DemandType === MissionType.UPGRADE_SLOT_LEVEL) {
			name = MultilingualAllCode.MissionManager.text13;
		} else if (tbl.DemandType === MissionType.BUILD_DORMITORY) {
			name = MultilingualAllCode.MissionManager.text14;
		}
		return {
			name: name,
			count: count,
			extra: [extra],
		};
	}

	public static getDynamicMoneyReward(num: number) {
		return num * FormulaManager.s_instance.getMostExpensivePrice();
	}

	// public static getMissionReward(tbl:MissionTbl){
	//     if(tbl.RewardType===0&&tbl.RewardId===1){
	//         return LvMissionDataHelper.getDynamicMoneyReward(tbl.RewardCount);
	//     }else{
	//         return tbl.RewardCount;
	//     }
	// }

	// public static getMissionRewardById(id:number){
	//     const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(id);
	//     return LvMissionDataHelper.getMissionReward(tbl);
	// }

	public static goToMission(
		type: MissionType,
		targetId: number,
		WindowToClose: string = WindowName.Mission,
		direct = false
	) {
		const goto = () => {
			const OpenSystem = (cb: Function, systemId: number) => {
				const Unlock = GameDataManager.s_instance.checkSystemOpen(systemId);
				if (Unlock) {
					cb();
				} else {
					const UnlockMission = GameDataManager.s_instance
						.getConfigPool()
						.getSystemUnlockTblById(systemId).MissionId[0];
					LvMissionDataHelper.showUnlockTip(UnlockMission);
				}
			};
			switch (type) {
				case MissionType.BUILD_DECORATION:
					WindowHelper.s_instance.openWnd("Facility", null, [targetId]);
					break;
				case MissionType.GET_FACILITY:
					const facilityUnlockMission =
						MissionManager.s_instance.getUnlockFacilityMission(targetId);
					const faclityUnlock = MissionManager.s_instance.isMissionComplete(
						facilityUnlockMission
					);
					if (faclityUnlock) {
						WindowHelper.s_instance.openWnd("Facility", null, [targetId]);
					} else {
						const tbl = GameDataManager.s_instance
							.getConfigPool()
							.getMissionTblById(facilityUnlockMission);
						if (tbl) {

							//当前置知识不满足时，打开知识页面并引导到对应的知识
							ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.GameDef.ToastTips_UnlockLv, [
								MissionManager.s_instance.getMissionLvTbl(tbl.Level).LevelName, tbl.LevelName]));
							WindowHelper.s_instance.openWnd("Mission", null, [
								{ type: "focus", value: facilityUnlockMission },
							]);
						} else {
							LvMissionDataHelper.showUnlockTip(facilityUnlockMission);
						}
					}
					break;
				case MissionType.UPGRADE_FACILITY:
					Dispatcher.dispatchEvent(EventName.openFacilityDetail, [targetId]);
					break;
				case MissionType.UNLOCK_FOOD:
					const missionId =
						MissionManager.s_instance.getFormulaUnlockMission(targetId);
					if (missionId) {
						WindowHelper.s_instance.openWnd("Mission", null, [
							{ type: "focus", value: missionId },
						]);
					} else {
						const FacilityTbls: FacilityTbl[] = ArrayTool.ObjectToArray(
							GameDataManager.s_instance.getConfigPool().getAllFacilityTbl()
						);
						const tbl = FacilityTbls.filter(
							(tbl) => tbl.Type === 1 && tbl.Formula[0] === targetId
						)[0];
						if (tbl) {
							const stock = FacilityManager.s_instance.getFacilityStock();
							if (stock.indexOf(tbl.id) > -1) {
								WindowHelper.s_instance.openWnd("Facility", null, [tbl.id]);
							} else {
								const FmissionId =
									MissionManager.s_instance.getUnlockFacilityMission(tbl.id);
								WindowHelper.s_instance.openWnd("Mission", null, [
									{ type: "focus", value: FmissionId },
								]);
							}
						}
					}
					break;
				case MissionType.UPGRADE_FOOD:
					Dispatcher.dispatchEvent(EventName.openMakeWnd, [targetId]);
					break;
				case MissionType.COMPLETE_BOSS_ORDER:
					console.log("COMPLETE_BOSS_ORDER")
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("NewBossOrder");
					}, GameDef.SystemUnlockId.bossOrder);
					break;
				case MissionType.MAKE_FOOD:
					Dispatcher.dispatchEvent(EventName.openMakeWnd, [targetId]);
					break;
				case MissionType.MAKE_FOOD_NO_ACC:
					Dispatcher.dispatchEvent(EventName.openMakeWnd, [targetId]);
					break;
				case MissionType.GET_CHARACTER:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("Recruit");
					}, GameDef.SystemUnlockId.employee);
					break;
				case MissionType.UPGRADE_CHARACTER:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("Employee");
					}, GameDef.SystemUnlockId.employee);
					break;
				case MissionType.HAVE_CHARACTER:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("Recruit");
					}, GameDef.SystemUnlockId.employee);
					break;
				case MissionType.MINE:
				case MissionType.MINE_MAX_FLOOR:
					const hasMine =
						FacilityManager.s_instance.getFacilityLevel(
							GameDef.FacilityId.Well
						) > 0;
					if (hasMine) {
						OpenSystem(() => {
							Dispatcher.dispatchEvent(EventName.openFacilityDetail, [
								GameDef.FacilityId.Well,
							]);
						}, GameDef.SystemUnlockId.mine);
					} else {
						ToastHelper.showTip(
							MultilingualAllCode.GameDef.ToastTips_Mission_8
						);
						Dispatcher.dispatchEvent(EventName.focusFacilityDetail, [
							GameDef.FacilityId.Well,
						]);
					}
					break;
				case MissionType.MAKE_ANY_FOOD:
					Dispatcher.dispatchEvent(EventName.openMakeWnd);
					break;
				case MissionType.SHOP_ITEM:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("MaterialShop");
					}, GameDef.SystemUnlockId.materialShop);
					break;
				case MissionType.BUSINESS_TRIP:
					const hasCave =
						FacilityManager.s_instance.getFacilityLevel(
							GameDef.FacilityId.Cave
						) > 0;
					if (hasCave) {
						OpenSystem(() => {
							Dispatcher.dispatchEvent(EventName.openFacilityDetail, [
								GameDef.FacilityId.Cave,
							]);
						}, GameDef.SystemUnlockId.explore);
					} else {
						const battleMapTbl =
							BattleMapConfigHelper.s_instance.getFacilityMap(
								GameDef.FacilityId.Cave
							);
						if (battleMapTbl && battleMapTbl.length > 0) {
							ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.GameDef.ToastTips_Mission_6, [
								(battleMapTbl[0].Floor[0] + 1).toString()]));
						}
					}
					break;
				case MissionType.CHECK_NEWS:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("News");
					}, GameDef.SystemUnlockId.news);
					break;
				case MissionType.EXPLORE_NOTE:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("Explore");
					}, GameDef.SystemUnlockId.explore);
					break;
				case MissionType.PLAYER_LEVEL:
					WindowHelper.s_instance.openWnd("Personal");
					break;
				case MissionType.COMPLETE_LV_MISSION:
					WindowHelper.s_instance.openWnd("Mission", null, [
						{ type: "focus", value: targetId },
					]);
					break;
				case MissionType.SIGN_IN:
					OpenSystem(() => {
						WindowHelper.s_instance.openWnd("SignIn");
					}, GameDef.SystemUnlockId.signIn);
					break;
				case MissionType.UPGRADE_SLOT_LEVEL:
					WindowHelper.s_instance.openWnd("ExtendSlot");
					break;
				case MissionType.SET_EMPLOYEE_IN_FACILITY:
					const availableFacility =
						FacilityManager.s_instance.getArrangeableFacility();
					if (availableFacility > 0) {
						WindowHelper.s_instance.openWnd("Arrange", null, [
							availableFacility,
							true,
						]);
					}
					break;
				case MissionType.BUILD_DORMITORY:
					WindowHelper.s_instance.openWnd("Facility", null, [140006]);
					break;
				case MissionType.DAILY_MISSION:
					WindowHelper.s_instance.openWnd("MissionManual");
					break;
				case MissionType.COMPLETE_NORMAL_ORDER:
					// const orderData = OrderManager.s_instance.getHamsterOrders()[0];
					// if(orderData){
					//     WindowHelper.s_instance.openWnd(WindowName.HamsterOrder,null,[orderData]);
					// }
					WindowHelper.s_instance.openWnd("HamsterOrderSum");
					break;
				case MissionType.COMPLETE_RIDER_ORDER:
					OrderManager.s_instance.gotoTakeAway();
					Dispatcher.dispatchEvent(EventName.TakeawayOrderWeakGuide, [20]);
					break;
				case MissionType.YEAR_BEAST_COUNT:
					const tabl = GameDataManager.s_instance
						.getConfigPool()
						.getSystemUnlockTblById(9031);
					const isUnlock = MissionManager.s_instance.isMissionComplete(
						tabl.MissionId[0]
					);
					if (!isUnlock) {
						LvMissionDataHelper.showUnlockTip(tabl.MissionId[0]);
						return;
					}
					WindowHelper.s_instance.openWnd("YearBeast");
					break;
				case MissionType.RECRUIT_EMPLOYEE_COUNT:
				case MissionType.RECRUIT_EMPLOYEE_TOTAL_COUNT:
					WindowHelper.s_instance.openWnd("Recruit");
					break;
				case MissionType.ChALLENGE_PASS_LV:
					WindowHelper.s_instance.openWnd("ChallengePassWindow");
					break;
				case MissionType.ENEMYC_COUNT:
					const tabl2 = GameDataManager.s_instance
						.getConfigPool()
						.getSystemUnlockTblById(9032);
					const isUnlock2 = MissionManager.s_instance.isMissionComplete(
						tabl2.MissionId[0]
					);
					if (!isUnlock2) {
						LvMissionDataHelper.showUnlockTip(tabl2.MissionId[0]);
						return;
					}
					WindowHelper.s_instance.openWnd("EnemyWindow");
					break;
				case MissionType.KICK_OUT_GANGSTER:
					Dispatcher.dispatchEvent(EventName.gangsterKickOut);
					break;
				case MissionType.ACC_CONQUER_FLOOR:
					Dispatcher.dispatchEvent(EventName.accConquerFloor, [20]);
					break;
				case MissionType.OPEN_CHEST_WITH_TARGET_TYPE:
				case MissionType.OPEN_INTEGRAL_CHEST:
					{
						const hasChest =
							FacilityManager.s_instance.getFacilityLevel(
								GameDef.FacilityId.Chest
							) > 0;
						if (hasChest) {
							Dispatcher.dispatchEvent(EventName.openFacilityDetail, [
								GameDef.FacilityId.Chest,
							]);
						} else {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Chest_Unlock
							);
						}
						break;
					}
				case MissionType.UPGRADE_LIFE_TECH:
					WindowHelper.s_instance.openWnd("Mission", null, [
						{ type: "autoSwitchTab", value: "LIFE_TECH" },
					]);
					break;
				case MissionType.UPGRADE_ATTACK_TECH:
					WindowHelper.s_instance.openWnd("Mission", null, [
						{ type: "autoSwitchTab", value: "ATTACK_TECH" },
					]);
					break;
				case MissionType.OPEN_fight_Knowledge:
					WindowHelper.s_instance.openWnd("Mission", null, [
						{ type: "autoSwitchTab", value: "ATTACK_TECH" },
					]);
					break;
				case MissionType.ARENA_CHALLENGE:
					WindowHelper.s_instance.openWnd("SpringFestival");
					break;
				case MissionType.RADAR:
					WindowHelper.s_instance.openWnd("SpringFestival");
					break;
				case MissionType.CLEAN_RUBBISH:
					Dispatcher.dispatchEvent(EventName.RubbishWeakGuide, [20]);
					break;
				case MissionType.SALESSTATION_SALECOUNT:
					console.log("MissionType.SALESSTATION_SALECOUNT", FacilityManager.s_instance.getFacilityLevel(140025))
					if (FacilityManager.s_instance.getFacilityLevel(140025) > 0)
						WindowHelper.s_instance.openWnd('SalesStationWindow');
					else {
						ToastHelper.showTip(
							MultilingualAllCode.GameDef.IsHaveSalesStationWindow
						)
					}
					break;
			}
		};
		if (direct) {
			goto();
		} else {
			WindowHelper.s_instance.closeWnd(WindowToClose, goto);
		}
	}

	public static getMissionSystemUnlock(id: number) {
		const tbls: SystemUnlockTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllSystemUnlockTbl()
		);
		const res: string[] = [];
		tbls.forEach((tbl) => {
			tbl.MissionId.forEach((missionId, index) => {
				if (missionId === id) {
					// 小遊戲IOS端不可以有禮包等子讓
					if (
						!(
							!HandsomeMiniGameSDK.isShowPay &&
							tbl.id >= 9017 &&
							tbl.id <= 9026
						)
					) {
						res.push(tbl.type[index]);
					}
				}
			});
		});
		return res;
	}

	public static showUnlockTip(id: number) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(id);
		if (tbl) {

			ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.GameDef.ToastTips_UnlockLv, [
				MissionManager.s_instance.getMissionLvTbl(tbl.Level).LevelName,
				tbl.LevelName
			]));
		} else {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMissionLvTblById(id);
			if (tbl) {
				ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.GameDef.ToastTips_UnlockLv2, [tbl.LevelName]));
			} else {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_UnlockLv3);
			}
		}
	}
}

export enum MissionState {
	UNFINISH,
	FINISH,
	HAVE_GET,
	PAY,
}

export enum MissionRequireState {
	NEED_UNLOCK_PRE,
	NEED_COMPLETE_MISSION,
	NEED_TROPHY,
	NEED_COIN,
	CAN_COMPLETE,
	NEED_UPGRADE,
}

export enum MissionType {
	NO_MISSION = 0, //没有任务
	UPGRADE_FACILITY = 1, //升级某个建筑
	GET_FACILITY = 2, //获得某个建筑
	GET_CHARACTER = 3, //获得某个角色
	UPGRADE_CHARACTER = 4, //升级某个角色
	UPGRADE_FOOD = 5, //升级某种食物
	UNLOCK_FOOD = 6, //解锁某种食物
	COMPLETE_NORMAL_ORDER = 7, //普通订单
	COMPLETE_BOSS_ORDER = 8, //Boss订单
	COMPLETE_RIDER_ORDER = 9, //骑手订单
	BUSINESS_TRIP = 10, //出差
	MAKE_FOOD = 11, //制作某种食物
	HAVE_CHARACTER = 12, //拥有总员工
	EQUIP_CHARACTER = 13, //装备员工 Todo
	BUILD_DECORATION = 14, //建造装饰物
	MINE = 15, //挖矿
	PLAYER_LEVEL = 16, //玩家等级
	GET_COIN = 17, //获得金币
	MAKE_ANY_FOOD = 18, //制作任意食物
	SHOP_ITEM = 19, //商店购买物品N次
	DAILY_MISSION = 20, //完成日常任务
	GET_MATERIAL = 21, //获取某种原料，读取仓库
	COMPLETE_NORMAL_ORDER_WITH_CERTAIN_FOOD = 22, //完成特定食物订单
	EXPLORE_NOTE = 23, //查看出差笔记
	CLEAN_RUBBISH = 24, //清扫垃圾
	CHECK_NEWS = 25, //查看新闻
	UNLOCK_NEW_FLOOR = 26, //解锁楼梯
	COMPLETE_LV_MISSION = 27, //解锁天赋
	SIGN_IN = 28, //签到
	KICK_OUT_GANGSTER = 29, //赶走流氓
	UPGRADE_SLOT_LEVEL = 30, //拓展制作队列
	SET_EMPLOYEE_IN_FACILITY = 31, //员工入驻建筑
	MAKE_FOOD_NO_ACC = 32, //制作某种食物（不累计）
	GET_MATERIAL_ACC = 33, //获取某种物品，累计
	UPGRADE_DECORATION = 34, //升级y个装饰物到z级
	COST_MATERIAL_ACC = 35, //消耗某种物品，累计
	BUILD_DORMITORY = 36, //建造宿舍，type===4
	NEWYEAR_SIGN_IN = 37, //春节签到
	YEAR_BEAST_COUNT = 38, //咸鱼之王次数
	RECRUIT_EMPLOYEE_COUNT = 39, //招募员工次数
	ChALLENGE_PASS_LV = 41, //特定关卡通关
	ENEMYC_COUNT = 42, //外敌入侵击退次数
	ACC_CONQUER_FLOOR = 43, //通过特定次数楼层守卫
	OPEN_CHEST_WITH_TARGET_TYPE = 44, //开启特定类型宝箱
	UPGRADE_LIFE_TECH = 45, //升级生命
	UPGRADE_ATTACK_TECH = 46, //升级攻击
	ARENA_CHALLENGE = 47, //竞技场挑战
	MINE_MAX_FLOOR = 48, //挖矿最高层数
	RECRUIT_EMPLOYEE_TOTAL_COUNT = 49, //招募员工总次数
	RADAR = 50, //雷达
	MAX_FACILITY_LV = 51, //最高建筑等级
	BANQUET_SIGN_IN = 52, //宴会签到
	INTEGRALCHEST_CONSUME = 53, //积分任务食盒使用
	SALESSTATION_SALECOUNT = 54, //售卖店食物卖出份数
	EXCHANGE_TASK = 55, //兑换签到
	CATVENDOR_TASK = 56, //贩卖机
	// CatEXCHANGE_TASK = 57, //猫猫兑换签到
	OPEN_INTEGRAL_CHEST = 58, //开启积分宝箱
	OPEN_fight_Knowledge = 59, //点亮战斗知识
	TOTAL_PAY = 98, // 总的累计充值
	PAY = 99, // 充值
}

// 从全局状态推断进度的任务类型
export const FixMissionList = [
	MissionType.UPGRADE_FACILITY,
	MissionType.GET_FACILITY,
	MissionType.GET_CHARACTER,
	MissionType.UPGRADE_CHARACTER,
	MissionType.UPGRADE_FOOD,
	MissionType.UNLOCK_FOOD,
	MissionType.HAVE_CHARACTER,
	MissionType.EQUIP_CHARACTER,
	MissionType.BUILD_DECORATION,
	MissionType.PLAYER_LEVEL,
	MissionType.UNLOCK_NEW_FLOOR,
	MissionType.COMPLETE_LV_MISSION,
	MissionType.SIGN_IN,
	MissionType.UPGRADE_SLOT_LEVEL,
	MissionType.SET_EMPLOYEE_IN_FACILITY,
	MissionType.MAKE_FOOD,
	MissionType.GET_MATERIAL_ACC,
	MissionType.UPGRADE_DECORATION,
	MissionType.COST_MATERIAL_ACC,
	MissionType.BUILD_DORMITORY,
	MissionType.ChALLENGE_PASS_LV,
	MissionType.UPGRADE_LIFE_TECH,
	MissionType.UPGRADE_ATTACK_TECH,
	MissionType.ACC_CONQUER_FLOOR,
	MissionType.TOTAL_PAY,
	MissionType.MINE_MAX_FLOOR,
	MissionType.RECRUIT_EMPLOYEE_TOTAL_COUNT,
	MissionType.MAX_FACILITY_LV,
];

// 需要设置特定目标id的类型
export const TargetMissionList = [
	MissionType.MAKE_FOOD_NO_ACC,
	MissionType.COMPLETE_NORMAL_ORDER_WITH_CERTAIN_FOOD,
	MissionType.GET_MATERIAL,
	// MissionType.OPEN_CHEST_WITH_TARGET_TYPE,
];
