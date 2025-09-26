import { RewardData } from "../Window/CongratulationWindow";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BattleObject, { BattleProperty } from "../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../Helper/BattleCalculateHelper";
import { BattleObjectInfo } from "../Helper/BattleNetWorkHelper";
import BuffHelper, { BuffType } from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import RedNodeHelper from "../Helper/RedNodeHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import RaceStateHelper from "../Race/RaceStateHelper";
import { EmployeeExpTbl } from "../tblDataManager/EmployeeExpTbl";
import { EmployeeFragTbl } from "../tblDataManager/EmployeeFragTbl";
import { EmployeePrefixTbl } from "../tblDataManager/EmployeePrefixTbl";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import { StarBattleTbl } from "../tblDataManager/StarBattleTbl";
import { SurmountConsumeTbl } from "../tblDataManager/SurmountConsumeTbl";
import { SurmountTbl } from "../tblDataManager/SurmountTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool from "../Utils/CalculateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import ExploreManager from "./ExploreManager";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import GodManager from "./GodManager";
import KnapsackManager from "./KnapsackManager";
import ManorManager from "./ManorManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";
import SalesStationManager from "./SalesStationManager";
import StatisticsManager, { StaticsKey } from "./StatisticsManager";
import TalentEffectManager from "./TalentEffectManager";
import CardPoolManager from "./CardPoolManager";
import { EmployeeCollectionPointTbl } from "../tblDataManager/EmployeeCollectionPointTbl";
import { EmployeeCollectionTbl } from "../tblDataManager/EmployeeCollectionTbl";
import HeroCollectionManager from "./HeroCollectionManager";

export default class EmployeeManager extends BaseMgr {
	protected id: string = "Employee";
	protected localDataKey = GameDef.EmployeeData;
	private static _instance: EmployeeManager;

	public static get s_instance(): EmployeeManager {
		if (!EmployeeManager._instance) {
			EmployeeManager._instance = new EmployeeManager();
		}
		return EmployeeManager._instance;
	}

	private EmployeeData: EmployeeData;

	private SpecialSkills: Set<number>;
	private EverExistBuff: { [type: number]: number } = {};

	constructor() {
		super();
		this.EmployeeData = DataHelper.s_instance.getData(
			this.localDataKey,
			this.id
		);
		if (this.EmployeeData != null) {
			const keys = Object.keys(this.EmployeeData.employee);
			keys.forEach((key) => {
				const data: EmployeeExp = this.EmployeeData.employee[key];
				if (data == null) return;
				Reflect.setPrototypeOf(data, EmployeeExp.prototype);
				// data['__proto__'] = EmployeeExp.prototype;
				data.dataFix();
			});
			if (this.EmployeeData.employeeFormationMap == null) {
				this.EmployeeData.employeeFormationMap = {};
				if (this.EmployeeData.defaultFormation) {
					//兼容旧数据
					this.EmployeeData.employeeFormationMap["Common"] =
						this.EmployeeData.defaultFormation;
				} else {
					this.EmployeeData.employeeFormationMap["Common"] = [];
				}
			}
		}
		this.initData();
	}
	static release() {
		this._instance = null;
	}
	initData() {
		this.SpecialSkills = new Set();
		const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		EmployeeTbls.forEach((tbl) => {
			if (tbl.SpecialSkill[0] > 0) {
				tbl.SpecialSkill.forEach((m) => {
					this.SpecialSkills.add(m);
				});
			}
		});
		if (this.EmployeeData == null) {
			this.EmployeeData = new EmployeeData();
			const initIds = GConfig.employee.initEmployee;
			for (let i = 0; i < initIds.length; i++) {
				const id = initIds[i];
				if (id) {
					const expData = this.generateEmployeeExp(id);
					this.addEmployee(expData);
					this.saveData();
				}
			}
		}
		if (this.EmployeeData.needAutoFormation === undefined) this.EmployeeData.needAutoFormation = false
		this.refEverExistBuff();
	}

	getData() {
		return this.EmployeeData;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.EmployeeData);
	}
	// getDefaultFormation() {
	// 	return this.EmployeeData.employeeFormationMap["Common"];
	// }
	getEmployeeFormation() {
		return this.EmployeeData.employeeFormationMap;
	}
	getEmployeeFormationInKey(key: string) {
		if (this.EmployeeData.needAutoFormation) {
			const f = EmployeeManager.s_instance.getEmployeeList().sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
				.slice(0, FacilityManager.s_instance.getDormitoryCapacity())
				.map(e => e.uniqueId)
			this.setEmployeeFormationInKey(key, f)
			return f
		}
		let f1 = this.EmployeeData.employeeFormationMap[key];
		if (!f1 || f1.length === 0) {
			this.setEmployeeFormationInKey(key, EmployeeManager.s_instance.getEmployeeList().sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
				.slice(0, FacilityManager.s_instance.getDormitoryCapacity())
				.map(e => e.uniqueId))
		} else if (f1.some(uid => !EmployeeManager.s_instance.getEmployeeExpDataById(uid))) {
			this.setEmployeeFormationInKey(key, this.EmployeeData.employeeFormationMap[key].filter(uid => EmployeeManager.s_instance.getEmployeeExpDataById(uid)))
			// 如果去掉了解雇员工然后人数为0
			if (this.EmployeeData.employeeFormationMap[key].length === 0) {
				this.setEmployeeFormationInKey(key,
					EmployeeManager.s_instance.getEmployeeList().sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
						.slice(0, FacilityManager.s_instance.getDormitoryCapacity())
						.map(e => e.uniqueId))
			}
		}
		return this.EmployeeData.employeeFormationMap[key]
	}
	setEmployeeFormation(list: { [key: string]: number[] }) {
		this.EmployeeData.employeeFormationMap = list;
	}
	setEmployeeFormationInKey(key: string, list: number[]) {
		this.EmployeeData.employeeFormationMap[key] = list;
	}
	cancelAutoFormation() {
		this.EmployeeData.needAutoFormation = false
	}
	isSpecialSkill(skillId: number) {
		return this.SpecialSkills.has(skillId);
	}

	//#region getData and daily fresh
	getEmployeeList() {
		const employeeList: EmployeeExp[] = ArrayTool.ObjectToArray(
			this.EmployeeData.employee
		);
		return employeeList;
	}

	getAllEmployeeOnSceneData() {
		const list: EmployeeExp[] = [];
		const map: Map<number, EmployeeExp> = new Map();
		const employeeList = this.getEmployeeList();
		let finalRenderList: EmployeeExp[];
		// 限制场内只有拥有15个员工
		let maxCount = 15;
		if (employeeList.length > maxCount) {
			finalRenderList = ArrayTool.randomSlice(employeeList, maxCount);
		} else {
			finalRenderList = employeeList;
		}
		finalRenderList.forEach((exp) => {
			list.push(exp);
			map.set(exp.getUniqueId(), exp);
		});
		return {
			list: list,
			map: map,
		};
	}

	generateEmployeeExp(EmployeeId: number) {
		const expData = new EmployeeExp(this.EmployeeData.uniqueId, EmployeeId);
		this.EmployeeData.uniqueId++;
		return expData;
	}

	isNews(id: number) {
		const fieldData = PropertyManager.s_instance.get("fieldGuideEmployee");
		return fieldData.indexOf(id) === -1;
	}

	isFrag(id: number) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(id);
		if (tbl.Unique === 0) return false;
		return this.getEmployeeList().some((e) => e.getId() === id);
	}

	addFrag(id: number) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(id);
		KnapsackManager.s_instance.addGoods(tbl.Frag[0], tbl.Frag[1]);
		if (tbl.Quality >= 3) {
			PropertyManager.s_instance.change("AccumulativeLevelSEmployee", 1);
			StatisticsManager.s_instance.addStatics(StaticsKey.S_EMPLOYEE_GET, 1);
		}
	}

	addEmployee(
		expData: EmployeeExp,
		ShowWindow = false,
		callBack: Function = null
	) {
		this.EmployeeData.employee[expData.getUniqueId()] = expData;
		if (ShowWindow) {
			WindowHelper.s_instance.openWnd("NewEmployeeDetail", callBack, [expData]);
		}

		let filed = PropertyManager.s_instance.get("fieldGuideEmployee");
		let personal = PropertyManager.s_instance.get("PersonalData");
		if (filed.indexOf(expData.getId()) == -1) {
			filed.push(expData.getId());
		}
		if (personal.headArr.indexOf(expData.getId()) == -1) {
			personal.headArr.push(expData.getId());
		}
		PropertyManager.s_instance.set("fieldGuideEmployee", filed);
		PropertyManager.s_instance.set("PersonalData", personal);
		if (expData.getEmployeeTbl().Quality >= 3) {
			PropertyManager.s_instance.change("AccumulativeLevelSEmployee", 1);
			StatisticsManager.s_instance.addStatics(StaticsKey.S_EMPLOYEE_GET, 1);
		}

		expData.addPower(1000);
		this.saveData();
		this.onEmployeeAddToStock(expData);
	}

	setProPerty(expData: EmployeeExp, offset, grow) {
		expData.setProPerty(offset, grow);
		this.saveData();
	}
	// 仅用于升星返还，跳过了大量其他逻辑，例如s卡获取数量，头像解锁
	addEmployeeInCount(EmployeeId: number, Count: number) {
		for (let i = 0; i < Count; i++) {
			const expData = this.generateEmployeeExp(EmployeeId);
			this.addEmployee(expData);
			this.EmployeeData.employee[expData.getUniqueId()] = expData;
		}
		GameDataManager.s_instance.saveToServer();
	}

	addEmployeeById(
		EmployeeId: number,
		ShowWindow = false,
		callBack: Function = null
	) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(EmployeeId);
		console.log("EmployeeId =", EmployeeId)
		console.log("tbl =", tbl)
		if (
			tbl.Unique === 1 &&
			this.getEmployeeList().filter((e) => e.getId() === EmployeeId).length > 0
		) {
			if (tbl.Quality >= 3) {
				PropertyManager.s_instance.change("AccumulativeLevelSEmployee", 1);
				StatisticsManager.s_instance.addStatics(StaticsKey.S_EMPLOYEE_GET, 1);
			}
			const reward = { id: tbl.Frag[0], count: tbl.Frag[1] };
			WindowHelper.s_instance.openWnd("Congratulation", callBack, [
				{ reward: [reward] },
			]);
		} else {
			const expData = this.generateEmployeeExp(EmployeeId);
			this.addEmployee(expData, ShowWindow, callBack);
		}
	}

	breakUpEmployee(id: number) {
		const expData = this.EmployeeData.employee[id];
		if (expData.Break()) {
			this.saveData();
			this.onEmployeeBreakUp(expData);
			return true;
		} else {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_8);
			return false;
		}
	}

	previewEmployee(id: number) {
		const exp = new EmployeeExp(9999999, id, true);
		WindowHelper.s_instance.openWnd("EmployeePreview", null, [exp]);
	}

	getEmployeeExpDataById(id: number) {
		return this.EmployeeData.employee[id];
	}

	chagerStar(id: number) {
		let expData = this.EmployeeData.employee[id];
		expData.chagerStar();
		StatisticsManager.s_instance.addStatics(StaticsKey.S_EMPLOYEE_UP_STAR, 1);
		this.refEverExistBuff();
	}

	chagerStarEx(id: number, count: number) {
		let expData = this.EmployeeData.employee[id];
		for (let i = 0; i < count; i++) {
			expData.chagerStar();
			StatisticsManager.s_instance.addStatics(StaticsKey.S_EMPLOYEE_UP_STAR, 1);
		}
		this.refEverExistBuff();
	}
	//#region EmployeeUpgrade and attr

	upgradeEmployee(id: number) {
		const expData = this.getEmployeeExpDataById(id);
		if (expData.Upgrade()) {
			this.onEmployeeLevelUp(expData);
			this.saveData();
		} else {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_7);
		}
	}

	//#endregion

	//#region Power

	updateEmployeePower() {
		const recoverBuff =
			BuffHelper.getEmployeePowerRecoverBuff() *
			(GameDef.Debug.unlimitPower ? 1000 : 1);
		// const recoverInterval = BuffHelper.getEmployeePowerRecoverInterval();
		// const recoverTimes = (GameDataManager.s_instance.getDateNow() - this.EmployeeData.lastPowerRefreshTime) / recoverInterval
		// const recover = Math.floor(recoverBuff * recoverTimes);
		// this.EmployeeData.lastPowerRefreshTime += recoverTimes * recoverInterval;
		this.getEmployeeList().forEach((data) => data.refPower(recoverBuff));
		this.saveData();
	}

	subEmployeePower(uniqueId: number, cost: number) {
		const expData = this.getEmployeeExpDataById(uniqueId);
		if (expData.currentPower >= cost) {
			expData.currentPower -= cost;
			PropertyManager.s_instance.change("accEmployeePowerCost", cost);
			Dispatcher.dispatchEvent(EventName.refEmployeePower);
			this.saveData();
			return true;
		} else {
			return false;
		}
	}

	//#endregion

	//#region Mission

	IsExistEmployee(id: number) {
		return this.EmployeeData.employee[id].breakLevel >= 1;
	}

	GetEmployeeMaxLv() {
		const lv = this.getEmployeeList().map((data) => data.level);
		return Math.max(...lv) + 1;
	}

	//#endregion

	//#region reset

	resetProperty(UniqueId: number) {
		const require = GameDef.EmployeeConst.resetPropertyRequire;
		if (
			PropertyManager.s_instance.get("FreeVideoConfig").freeBaptizeProperty > 0
		) {
			let data = PropertyManager.s_instance.get("FreeVideoConfig");
			data.freeBaptizeProperty -= 1;
			PropertyManager.s_instance.set("FreeVideoConfig", data);
			const expData = this.getEmployeeExpDataById(UniqueId);
			expData.resetProperty();
			Dispatcher.dispatchEvent(EventName.refEmployee);
			return true;
		} else if (PlayerManager.s_instance.subDiamond(require)) {
			const expData = this.getEmployeeExpDataById(UniqueId);
			expData.resetProperty();
			Dispatcher.dispatchEvent(EventName.refEmployee);
			return true;
		} else {
			// ToastHelper.showTip(GameDef.ToastTips_11);
			return false;
		}
	}

	resetSkill(UniqueId: number, lock: number[]) {
		const require = GameDef.EmployeeConst.resetSkillRequire;
		if (
			PropertyManager.s_instance.get("FreeVideoConfig").freeBaptizeSkill > 0
		) {
			if (
				PropertyManager.s_instance.get("FreeVideoConfig").freeBaptizeSkill > 0
			) {
				let data = PropertyManager.s_instance.get("FreeVideoConfig");
				data.freeBaptizeSkill -= 1;
				PropertyManager.s_instance.set("FreeVideoConfig", data);
			}
			KnapsackManager.s_instance.subGoods(GameDef.skillLockId, lock.length);
			const expData = this.getEmployeeExpDataById(UniqueId);
			return expData.resetSkill(lock);
		} else if (PlayerManager.s_instance.subDiamond(require)) {
			KnapsackManager.s_instance.subGoods(GameDef.skillLockId, lock.length);
			const expData = this.getEmployeeExpDataById(UniqueId);
			return expData.resetSkill(lock);
		} else {
			// ToastHelper.showTip(GameDef.ToastTips_11);
			return null;
		}
	}

	// 返回所有技能
	getAllSkill(UniqueId: number) {
		const expData = this.getEmployeeExpDataById(UniqueId);
		return expData.getSkills();
	}

	//#endregion

	//#region sort

	getPrevEmployee(id: number) {
		const employeeList = this.getEmployeeList()
			.map((e) => e)
			.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const index = employeeList.findIndex((data) => data.getUniqueId() === id);
		if (index === 0) {
			return employeeList[employeeList.length - 1];
		} else {
			return employeeList[index - 1];
		}
	}

	getNextEmployee(id: number) {
		const employeeList = this.getEmployeeList()
			.map((e) => e)
			.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const index = employeeList.findIndex((data) => data.getUniqueId() === id);
		if (index === employeeList.length - 1) {
			return employeeList[0];
		} else {
			return employeeList[index + 1];
		}
	}

	DismissalEmployee(UniqueId: number) {
		// 删除神像
		let employeeData = this.EmployeeData.employee[UniqueId];
		employeeData.getGodList().forEach((m) => {
			if (m[0] != 0) {
				console.log(
					"当前员工:",
					employeeData.getUniqueId(),
					"删除当前神像:",
					m
				);
				GodManager.s_instance.delEmpStatueData(
					m[0],
					m[1],
					employeeData.getUniqueId()
				);
			}
		});
		employeeData.releasePet()
		if (SalesStationManager.s_instance.checkIsWorkingInSalesStation(UniqueId)) {
			SalesStationManager.s_instance.setEmployeeFreeInSalesStation(UniqueId);
		}
		delete this.EmployeeData.employee[UniqueId];
		this.saveData();
		this.onEmployeeGoAway();
	}

	getTotalNego() {
		let totalNegociation = 0;
		const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
		EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = FacilityManager.s_instance.getDormitoryCapacity();
		const StaffCount = Math.min(EmployeeList.length, Limit);
		for (let i = 0; i < StaffCount; i++) {
			totalNegociation += EmployeeList[i].getBattlePoint();
		}
		return totalNegociation;
	}

	BatchDismissalEmployee(qualitys: number[]) {
		if (qualitys.length === 0) return;
		const employeeList = this.getEmployeeList();
		let rewardList: RewardData[] = [];
		const InRaceSet = RaceStateHelper.s_instance.getInRaceEmployeeSet();
		employeeList.forEach((data) => {
			const tbl = data.getEmployeeTbl();
			if (qualitys.indexOf(tbl.Quality) > -1) {
				if (data.isFireble() && !InRaceSet.has(data.getUniqueId())) {
					const reward = data.getLeaveReward();
					if (reward.expstone > 0) {
						rewardList.push(
							new RewardData(GameDef.expStoneId, reward.expstone)
						);
					}
					rewardList.push(new RewardData(GameDef.bookId, reward.book));

					// 删除神像
					let employeeData = this.EmployeeData.employee[data.getUniqueId()];
					employeeData.getGodList().forEach((m) => {
						if (m[0] != 0) {
							console.log(
								"当前员工:",
								employeeData.getId(),
								"删除当前神像:",
								m
							);
							GodManager.s_instance.delEmpStatueData(
								m[0],
								m[1],
								employeeData.getId()
							);
						}
					});
					if (
						SalesStationManager.s_instance.checkIsWorkingInSalesStation(
							data.getUniqueId()
						)
					) {
						SalesStationManager.s_instance.setEmployeeFreeInSalesStation(
							data.getUniqueId()
						);
					}
					data.releasePet()
					delete this.EmployeeData.employee[data.getUniqueId()];
				}
			}
		});
		if (rewardList.length > 0) {
			WindowHelper.s_instance.openWnd("Congratulation", null, [
				{ reward: rewardList },
			]);
		}
		this.saveData();
		this.onBatchEmployeeGoAway();
	}

	//#endregion

	//#region Buff

	getEverExistBuff(type: BuffType) {
		return this.EverExistBuff[type] ? this.EverExistBuff[type] : 0;
	}

	refEverExistBuff() {
		const getBuff = (type: BuffType) => {
			const buffs: number[] = [];
			this.getEmployeeList().forEach((data) => {
				buffs.push(this.getSkillBuff(type, data.getUniqueId(), 0));
			});
			return Math.max(...buffs);
		};
		GIndex.buff.employeeEverExistSkillBuffType.forEach(
			(t) => (this.EverExistBuff[t] = getBuff(t))
		);
	}

	//#endregion

	/**
	 * 辅助函数，获取技能Buff
	 *
	 */
	getSkillBuff(Type: BuffType, employeeId: number, TargetId: number) {
		let finalBuff = 0;
		const expData = this.getEmployeeExpDataById(employeeId);
		if (!expData) return 0;
		expData.getSkills().forEach((skillId) => {
			const skillTbl = GameDataManager.s_instance
				.getConfigPool()
				.getSkillsTblById(skillId);
			if (skillTbl.BuffType[0] === Type && skillTbl.BuffType[1] === TargetId) {
				finalBuff += skillTbl.BuffType[2];
			}
		});
		return finalBuff;
	}

	//#region callback

	private onEmployeeAddToStock(expData: EmployeeExp) {
		Dispatcher.dispatchEvent(EventName.refEmployeeOnScence, [
			true,
			expData.getUniqueId(),
		]);
		MissionManager.s_instance.updateMissionProgress(
			MissionType.HAVE_CHARACTER,
			expData.getId(),
			1
		);
		MissionManager.s_instance.updateMissionProgress(
			MissionType.GET_CHARACTER,
			expData.getId(),
			1
		);
		MissionManager.s_instance.updateMissionProgress(
			MissionType.UPGRADE_CHARACTER,
			expData.getId(),
			1
		);
		Dispatcher.dispatchEvent(EventName.refEmployee);
		Dispatcher.dispatchEvent(EventName.addEmployee);
		RedNodeHelper.s_instance.addNewEmployeeTip(expData.getUniqueId());
		GameDataManager.s_instance.saveToServer();
		this.refEverExistBuff();
	}

	private onEmployeeLevelUp(expData: EmployeeExp) {
		MissionManager.s_instance.updateMissionProgress(
			MissionType.UPGRADE_CHARACTER,
			expData.getId(),
			1
		);
		Dispatcher.dispatchEvent(EventName.refEmployee);
		this.refEverExistBuff();
	}

	private onEmployeeBreakUp(expData: EmployeeExp) {
		if (expData.getEmployeeTbl().Quality >= 3) {
			StatisticsManager.s_instance.addStatics(StaticsKey.S_EMPLOYEE_BREAK, 1);
		}
		Dispatcher.dispatchEvent(EventName.refEmployee);
		this.refEverExistBuff();
	}

	private onEmployeeGoAway() {
		Dispatcher.dispatchEvent(EventName.refEmployee);
		this.refEverExistBuff();
	}

	private onBatchEmployeeGoAway() {
		Dispatcher.dispatchEvent(EventName.reInitEmployeeWindow);
		this.refEverExistBuff();
	}

	//#endregion

	/**
	 * 获取金卡员工数量
	 *
	 */
	getGoldCardCount() {
		let count = 0;
		this.getEmployeeList().forEach((exp) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(exp.getId());
			if (tbl.Quality === 3) {
				count++;
			}
		});
		return count;
	}
}

class EmployeeData {
	constructor(
		public employee: { [UniqueId: number]: EmployeeExp } = {},
		public uniqueId = 0,
		public lastPowerRefreshTime: number = 0,
		public defaultFormation: number[] = [],
		public employeeFormationMap: { [key: string]: number[] } = {},
		public needAutoFormation = true,
	) { }
}
//s,ss员工满等级，满品质，满星级之后开启突破功能。员工解锁等级上限，增加buff，开启突破属性升级
class Surmount {
	constructor(
		public Attack = 0, //攻击
		public Max_Life = 0, //生命
		public Crit = 0, //暴击
		public Crit_Immune = 0, //暴击减少
		public Crit_Damage = 0, //暴伤
		public Crit_Resistance = 0, //暴伤减少
		public Agility = 0, //闪避
		public Hit = 0, //命中
		public surmountLevel = 0 //突破上限也需要玩家点击确认，在此记录
	) { }
}
export type SurmountKey = Exclude<keyof Surmount, "surmountLevel">;

export class EmployeeExp {
	public uniqueId: number;
	public id: number;
	public offset: number[];
	public grow: number[];
	public level: number = 0;
	public breakLevel: number = 1;
	public currentPower: number = 0;
	public skills: number[] = [];
	private resetBase: number = 10;
	private lastPowerRefreshTime: number = 0;
	private starCount: number = 0;
	private godList: number[][] = []; // 神像类型和等级[8001,2] 代表8001的神像 等级是2 [0,0]代表解锁并未有神像
	private isEmpty3: boolean = true; // 清空
	private surmount: Surmount = new Surmount();
	private surmountChange2: boolean = true;
	private petList: number[] = [];
	constructor(uniqueId: number, id: number, isPreview = false) {
		this.uniqueId = uniqueId;
		this.id = id;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(id);
		// this.offset = [0,0,0,0];
		// this.grow = tbl.PropertyGrowMin.map(grow=>grow/100);
		if (tbl.SpecialSkill[this.getStar()]) {
			this.skills.push(tbl.SpecialSkill[this.getStar()]);
		}
		this.resetProperty();

		if (isPreview) this.setPerfect();
	}

	dataFix() {
		if (!this.lastPowerRefreshTime) {
			this.lastPowerRefreshTime = 0;
		}
		if (this.currentPower === null || this.currentPower === undefined) {
			this.currentPower = 0;
			this.addPower(1000);
		}
		if (this.currentPower < 0) {
			this.currentPower = 0;
		}
		if (!this.starCount) {
			this.starCount = 0;
		}

		if (this.godList == null || !this.isEmpty3) {
			this.isEmpty3 = true;
			this.initGodList();
		}
		this.fixGodList();
		if (!this.surmount || !this.surmountChange2) {
			this.surmount = new Surmount();
			this.surmountChange2 = true;
		}
		if (!this.surmount.Crit_Resistance) {
			this.surmount.Crit_Resistance = 0
		}
		if (!this.petList) {
			this.petList = []
		}
		if (this.petList.length === 1) {
			let pet = ManorManager.s_instance.getPetByUniqueId(this.petList[0])
			if (!pet) {
				console.warn(this.petList[0], '宠物不存在，已从员工身上移除')
				this.petList = []
			}
		}
	}
	getPetList() {
		return this.petList
	}
	noPet() {
		return this.petList.length === 0
	}
	setPet(petUniqueId: number) {//目前一个员工只允许带一个宠物
		if (this.petList.length > 1) {
			console.warn('目前只有一个宠物')
			return;
		}
		if (this.petList.length === 1 && this.petList[0] === petUniqueId) {
			console.warn('同一个宠物id，不用换')
			return;
		}
		this.releasePet()
		let pet = ManorManager.s_instance.getPetByUniqueId(petUniqueId)
		if (pet.isFree()) {
			pet.setRelation(this.uniqueId)
			this.petList[0] = petUniqueId
		} else {
			console.warn(`宠物有主${petUniqueId}`)
		}
	}
	releasePet() {
		this.petList.forEach((petuid) => {
			let pet = ManorManager.s_instance.getPetByUniqueId(petuid)
			if (!pet) {
				return;
			}
			if (pet.relationUid !== this.uniqueId) {
				console.warn(`员工和宠物信息记录错误 emp: ${this.uniqueId} pet:${petuid}`)
			}
			pet.releaseRelation()
		})
		this.petList.length = 0;
	}
	getSurmount() {
		return this.surmount;
	}
	getSurmountKeys() {
		return ['Attack', 'Max_Life', 'Crit', 'Crit_Immune', 'Crit_Damage', 'Crit_Resistance', 'Agility', 'Hit'];
	}
	isOpenSurmount() {
		if (this.level >= 49 && this.getQuality() >= 3 && this.starCount >= 5 && this.breakLevel >= 6) {
			return true;
		}
		return false;
	}
	getEmployeeOpenSurmountCount(): 0 | 1 | 2 {//员工开放突破限制的情况
		let OpenSurmount: 0 | 1 | 2 = 0
		//当xx时开放突破次数权限
		// if (this.level >= 49 && this.getQuality() >= 3 && this.starCount >= 5 && this.breakLevel >= 6) {
		if (this.level >= 49 && this.getQuality() >= 3 && this.starCount >= 5) {
			OpenSurmount = 1;
		}
		//六星，60级，且玩家挥金如土称号
		// if (this.level >= 59 && this.getQuality() >= 3 && this.starCount >= 6 && this.breakLevel >= 7 && PlayerManager.s_instance.getSignInDay() >= 7) {
		if (this.level >= 59 && this.getQuality() >= 3 && this.starCount >= 6 && PlayerManager.s_instance.getSignInDay() >= 7) {
			OpenSurmount = 2;
		}
		return OpenSurmount
	}
	//玩家超越到一定程度后解锁升星，并提升等级上限及其他等等
	getEmployeeSurmountCount(): 0 | 1 | 2 {//员工已经突破的情况
		if (this.getQuality() > 3) {
			return 2
		}
		else {
			return 0
		}
		// if (this.surmount.surmountLevel >= 20) {
		// 	return 2
		// } else if (this.surmount.surmountLevel >= 10) {
		// 	return 1
		// } else {
		// 	return 0
		// }
	}
	isAnySurmountAttrLvup() {
		let anyLvup = Object.keys(this.surmount).some(
			(key) => this.surmount[key] > 0
		);
		return anyLvup;
	}
	getSurmountAttr(key: SurmountKey): typeof this.surmount[SurmountKey] {
		return this.surmount[key];
	}
	levelupSurmountAttr(attr: SurmountKey) {
		if (this.surmount[attr] <= this.surmount.surmountLevel) {
			let tbls: SurmountConsumeTbl[] = ArrayTool.ObjectToArray(
				GameDataManager.s_instance.getConfigPool().getAllSurmountConsumeTbl()
			);
			let tbl = tbls.filter(
				(item) =>
					item.EmployeeQuality === this.getQuality() &&
					item.Lv === this.surmount[attr] + 1//this.surmount.surmountLevel + 1
			)[0];
			console.log()
			let exist = KnapsackManager.s_instance.getGoodsById(30068);
			let exist2 = PlayerManager.s_instance.getMoney();
			if (tbl && exist >= tbl[attr + "Consume"] && exist2 >= tbl.GoldConsume) {
				KnapsackManager.s_instance.subGoods(30068, tbl[attr + "Consume"]);
				PlayerManager.s_instance.subMoney(tbl.GoldConsume);
				this.surmount[attr] += 1;
				Dispatcher.dispatchEvent(EventName.refEmployee);
			}
		}
	}

	addSurmount(attr: SurmountKey, addNum: number) {
		this.surmount[attr] += addNum;
	}
	levelupSurmount() {
		let openCount = this.getEmployeeOpenSurmountCount()
		if (this.surmount.surmountLevel + 1 <= openCount * 10) {
			let can = Object.keys(this.surmount).filter((key) => key !== "surmountLevel").every((key) => this.surmount[key] === this.surmount.surmountLevel + 1);
			let tbls: SurmountTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSurmountTbl());
			let tbl = tbls.filter((item) => item.EmployeeQuality === this.getQuality() && item.Lv === this.surmount.surmountLevel + 1)[0];
			let exist = KnapsackManager.s_instance.getGoodsById(30067);
			if (can && tbl && exist >= tbl.Consume) {
				KnapsackManager.s_instance.subGoods(30067, tbl.Consume);
				this.surmount.surmountLevel++;
				if (this.surmount.surmountLevel === openCount * 10) {
					WindowHelper.s_instance.openWnd("EmployeeSurmountWindow", null, [
						this.getUniqueId(),
					]);
				}
				Dispatcher.dispatchEvent(EventName.refEmployee);
			}
		}
	}
	getSurmountEffect(): Map<BattleProperty, number> {
		let surmountTbls: SurmountTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllSurmountTbl()
		);
		const map = new Map<BattleProperty, number>();
		Object.keys(this.surmount)
			.filter((key) => key !== "surmountLevel")
			.forEach((key) => {
				let lv: number = this.surmount[key];
				if (lv > 0) {
					let surmountTbl = surmountTbls.filter(
						(tbl) => tbl.EmployeeQuality === this.getQuality() && lv === tbl.Lv
					)[0];
					if (surmountTbl) {
						switch (key) {
							case "Attack":
								map.set(BattleProperty.Attack, surmountTbl[key]);
								break;
							case "Max_Life":
								map.set(BattleProperty.Max_Life, surmountTbl[key]);
								break;
							case "Crit":
								map.set(BattleProperty.Crit, surmountTbl[key]);
								break;
							case "Crit_Immune":
								map.set(BattleProperty.Crit_Immune, surmountTbl[key]);
								break;
							case "Crit_Damage":
								map.set(BattleProperty.Crit_Damage, surmountTbl[key]);
								break;
							case "Crit_Resistance":
								map.set(BattleProperty.Crit_Resistance, surmountTbl[key]);
								break;
							case "Agility":
								map.set(BattleProperty.Agility, surmountTbl[key]);
								break;
							case "Hit":
								map.set(BattleProperty.Hit, surmountTbl[key]);
								break;
						}
					}
				}
			});
		return map;
	}
	getUniqueId() {
		return this.uniqueId;
	}

	getId() {
		return this.id;
	}

	setId(id) {
		this.id = id;
	}

	getStar() {
		return this.starCount;
	}
	getMaxStar() {
		return this.getEmployeeSurmountCount() + 5;
	}
	resetStar() {
		this.starCount = 0;
	}

	initGodList() {
		const tbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeStatueSlotTbl()
		);
		let _godList = [];
		for (let i = 0; i < tbl.length; i++) {
			if (tbl[i].unlockLv <= this.level + 1) {
				_godList.push([0, 0]);
			}
		}
		this.godList = _godList;
	}

	fixGodList() {
		const tbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeStatueSlotTbl()
		);
		let index = -1;
		for (let i = 0; i < tbl.length; i++) {
			if (tbl[i].unlockLv <= this.level + 1) {
				index++;
				if (!this.godList[index]) {
					this.godList[index] = [0, 0]
				}
			}
		}
	}

	/**获取神像安装数据 */
	getGodList() {
		return this.godList;
	}

	/**设置神像 */
	setGodList(godListIndex: number, data: number[]) {
		this.godList[godListIndex] = data;
	}

	initSpecial() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		// this.skills = [];
		if (tbl.SpecialSkill[this.getStar()] > 0) {
			// this.skills.push(tbl.SpecialSkill);
			this.skills.unshift(tbl.SpecialSkill[this.getStar()]);
		}
	}

	chagerStar() {
		this.starCount += 1;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		if (tbl.SpecialSkill[this.getStar()]) {
			this.skills[0] = tbl.SpecialSkill[this.getStar()];
		}
	}

	getQuality() {
		return GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id).Quality;
	}

	getApearWeight() {
		return GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id).ApearWeight;
	}
	getName() {
		return GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id).Name;
	}
	checkIsUnique() {
		return GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id).Unique;
	}
	checkIslimit() {
		return this.getApearWeight() == 0;
	}
	private setPerfect() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		this.offset = tbl.PropertyOffset.map((o) => o);
		this.grow = tbl.PropertyGrowMax.map((o) => o / 100);
	}

	private getBaseAttrByLv(lv: number, breakLevel: number) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		const growScale =
			fragTbl.grow[breakLevel === 0 ? 0 : breakLevel - 1] / 10000;
		const base = new EmployeeProperty(
			Math.round(
				tbl.BaseProperty[0] + this.offset[0] + lv * this.grow[0] * growScale
			),
			Math.round(
				tbl.BaseProperty[1] + this.offset[1] + lv * this.grow[1] * growScale
			),
			Math.round(
				tbl.BaseProperty[2] + this.offset[2] + lv * this.grow[2] * growScale
			),
			Math.round(
				tbl.BaseProperty[3] + this.offset[3] + lv * this.grow[3] * growScale
			)
		);
		return base;
	}

	private getSkillAttr() {
		let totalBuff = new EmployeeProperty(0, 0, 0, 0);
		this.getSkills().forEach((skillId) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getSkillsTblById(skillId);
			if (tbl.BuffType[0] === 0) {
				const skillBuff = new EmployeeProperty(0, 0, 0, 0);
				switch (tbl.BuffType[1]) {
					case 1:
						skillBuff.power += tbl.BuffType[2];
						break;
					case 2:
						skillBuff.strength += tbl.BuffType[2];
						break;
					case 3:
						skillBuff.wit += tbl.BuffType[2];
						break;
					case 4:
						skillBuff.speed += tbl.BuffType[2];
						break;
				}
				totalBuff = totalBuff.add(skillBuff);
			}
		});
		return totalBuff;
	}

	private getMaxLv() {
		let LvLimit: number[];
		const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
		let SurmountCount = this.getEmployeeSurmountCount()
		if (SurmountCount === 2) {
			LvLimit = GConfig.employee.levelLimitAfterSurmount2;
		} else if (SurmountCount === 1) {
			LvLimit = GConfig.employee.levelLimitAfterSurmount;
		} else if (SurmountCount === 0) {
			LvLimit = GConfig.employee.levelLimit;
		} else {
			let exhaust: never = SurmountCount
		}
		return LvLimit[tbl.Quality > 3 ? 3 : tbl.Quality] - 1;
	}

	isMaxLv() {
		return this.level >= this.getMaxLv();
	}

	private getAttrByLv(lv: number, breakLevel: number) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		const maxBreak = this.getEmployeeSurmountCount() + 5 + 1;
		const base = this.getBaseAttrByLv(lv, breakLevel);
		const buff = this.getSkillAttr();
		const finalBase = this.getBaseAttrByLv(this.getMaxLv(), maxBreak);
		return new EmployeeAttr(this.id, base, buff, finalBase, this.getSkills());
	}

	getAttr() {
		return this.getAttrByLv(this.level, this.breakLevel);
	}

	getLastBreakAttr() {
		return this.getAttrByLv(
			this.level,
			this.breakLevel > 0 ? this.breakLevel - 1 : 0
		);
	}

	getLastLvAttr() {
		return this.getAttrByLv(
			this.level > 0 ? this.level - 1 : 0,
			this.breakLevel
		);
	}

	getAttrQuality() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const getQualityPercent = (i: number) => {
			const minGrow = tbl.PropertyGrowMin[i];
			const maxGrow = tbl.PropertyGrowMax[i];
			if (maxGrow - minGrow > 0) {
				return (this.grow[i] * 100 - minGrow) / (maxGrow - minGrow);
			} else {
				return 1;
			}
		};
		const strengthP = getQualityPercent(1);
		const witP = getQualityPercent(2);
		const speedP = getQualityPercent(3);
		const percent = strengthP + witP + speedP;
		let quality =
			Math.floor(percent / 0.75) > 3 ? 3 : Math.floor(percent / 0.75);
		if (quality === 3) {
			if (strengthP < 0.75 || witP < 0.75 || speedP < 0.75 || percent < 2.55) {
				quality = 2;
			}
		}
		return quality;
	}

	getPrefix() {
		const maxRes = ArrayTool.getMaxElementIndex(this.grow);
		const type = maxRes.maxIndex + 1;
		const prefixList =
			EmployeeCalculateHelper.s_instance.getPrefixTblMap()[type];
		let prefix: string;
		prefixList.some((tbl) => {
			if (maxRes.maxElement >= tbl.qualityRequire) {
				prefix = tbl.prefix;
				return false;
			} else {
				return true;
			}
		});
		return prefix;
	}

	getPower() {
		const maxPower = this.getAttr().finalProperty.power;
		const currentPower = this.currentPower;
		return { currentPower: currentPower, maxPower: maxPower };
	}

	getExpRequire() {
		if (this.isMaxLv()) return -1;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const scaler = GConfig.employee.expByQualityRatio;
		const expTbls = EmployeeCalculateHelper.s_instance.getExpTbls();
		const expRequire = Math.floor(
			(expTbls[this.level].expRequire *
				scaler[tbl.Quality > 3 ? 3 : tbl.Quality]) /
			10000
		);
		return expRequire;
	}

	isCanUpgrade() {
		const expRequire = this.getExpRequire();
		if (expRequire === -1) return false;
		const expStock = KnapsackManager.s_instance.getGoodsById(
			GameDef.expStoneId
		);
		if (expStock >= expRequire) return true;
		return false;
	}

	Upgrade() {
		if (this.isCanUpgrade()) {
			KnapsackManager.s_instance.subGoods(
				GameDef.expStoneId,
				this.getExpRequire()
			);
			this.level += 1;
			const tbl = ArrayTool.ObjectToArray(
				GameDataManager.s_instance.getConfigPool().getAllEmployeeStatueSlotTbl()
			);
			for (let i = 0; i < tbl.length; i++) {
				if (tbl[i].unlockLv === this.level + 1 && !this.godList[i]) {
					this.godList.push([0, 0]);
				}
			}
			return true;
		} else {
			return false;
		}
	}

	getBreakType() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		let surmountCount = this.getEmployeeSurmountCount()//未开启突破则限制等级及突破等级
		if (this.breakLevel >= surmountCount + 5 + 1) {
			return EmployeeBreakType.MaxBreak;
		}
		const fragRequire = fragTbl.require[this.breakLevel];
		const bookCount = KnapsackManager.s_instance.getGoodsById(GameDef.bookId);
		if (bookCount < fragRequire) return EmployeeBreakType.FragNotEnough;
		return EmployeeBreakType.CanBreak;
	}

	Break() {
		if (this.getBreakType() === EmployeeBreakType.CanBreak) {
			const require = this.getBreakRequire();
			KnapsackManager.s_instance.subGoods(GameDef.bookId, require);
			this.breakLevel += 1;
			this.checkSkillUnlock();
			return true;
		} else {
			return false;
		}
	}

	getBreakRequire() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		let max = this.getEmployeeSurmountCount() + 5 + 1;
		if (this.breakLevel >= max) return -1;
		return fragTbl.require[this.breakLevel];
	}

	getUpgradeType() {
		if (this.isMaxLv()) return EmployeeUpgradeType.MaxLv;
		// const currentLvMaxLv = MissionManager.s_instance.getMissionLvTbl(
		// 	PlayerManager.s_instance.getLevel()
		// ).LevelMax;
		// if (this.level + 1 >= currentLvMaxLv)
		// return EmployeeUpgradeType.CurrentLvMaxLevel;
		return EmployeeUpgradeType.Upgrade;
	}

	getSkills() {
		return this.skills;
	}
	resetSkill(lock: number[]) {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const oriSkills = this.getSkills();
		let typeSkills = [];
		// this.skills = [];
		if (tbl.SpecialSkill[this.getStar()] > 0) {
			// this.skills.push(tbl.SpecialSkill);
			typeSkills.push(tbl.SpecialSkill[this.getStar()]);
			lock = lock.map((i) => i + 1);
		}
		tbl.SkillGet.forEach((breakRequire) => {
			if (this.breakLevel - 1 >= breakRequire) {
				if (lock.indexOf(typeSkills.length) > -1) {
					typeSkills.push(oriSkills[typeSkills.length]);
				} else {
					typeSkills.push(ArrayTool.getRandomElement(tbl.Skills));
				}
				// this.skills.push(ArrayTool.getRandomElement(tbl.Skills));
			}
		});
		return typeSkills;
	}

	saveSkill(skillsArr) {
		// 保存技能
		this.skills = skillsArr;
		Dispatcher.dispatchEvent(EventName.refEmployee);
	}

	private checkSkillUnlock() {
		// todo
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		let totalCount = 0;
		if (tbl.SpecialSkill[this.getStar()] > 0) totalCount++;
		tbl.SkillGet.forEach((breakRequire) => {
			if (this.breakLevel - 1 >= breakRequire) {
				if (!this.skills[totalCount]) {
					this.skills[totalCount] = ArrayTool.getRandomElement(tbl.Skills);
				}
				totalCount++;
			}
		});
	}

	getSkillUnlockThisBreakLevel() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		let result = 0;
		tbl.SkillGet.forEach((breakRequire, index) => {
			if (this.breakLevel - 1 === breakRequire) {
				result = this.getSkills()[this.getSkills().length - 1];
			}
		});
		return result;
	}

	resetProperty() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		this.offset = tbl.PropertyOffset.map((o) =>
			ProbabilityTool.getRandomInt(0, o)
		);
		const qualitys = [0, 0, 0, 0].map(
			(q) => this.resetBase + (100 - this.resetBase) * Math.random()
		);
		this.grow = qualitys.map(
			(q, i) =>
				Math.round(
					tbl.PropertyGrowMin[i] +
					((tbl.PropertyGrowMax[i] - tbl.PropertyGrowMin[i]) * q) / 100
				) / 100
		);
		if (qualitys[1] >= 90 || qualitys[2] >= 90 || qualitys[3] >= 90) {
			this.resetBase = 10;
		} else {
			this.resetBase += 5;
		}
	}

	getQualityPercent() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const strength = CalculateTool.divide(
			this.grow[1] * 100 - tbl.PropertyGrowMin[1],
			tbl.PropertyGrowMax[1] - tbl.PropertyGrowMin[1]
		);
		const wit = CalculateTool.divide(
			this.grow[2] * 100 - tbl.PropertyGrowMin[2],
			tbl.PropertyGrowMax[2] - tbl.PropertyGrowMin[2]
		);
		const speed = CalculateTool.divide(
			this.grow[3] * 100 - tbl.PropertyGrowMin[3],
			tbl.PropertyGrowMax[3] - tbl.PropertyGrowMin[3]
		);
		return {
			strength: Math.floor(strength * 100),
			wit: Math.floor(wit * 100),
			speed: Math.floor(speed * 100),
		};
	}

	addPower(recover: number) {
		const maxPower = this.getAttr().finalProperty.power;
		if (this.currentPower + recover > maxPower) {
			this.currentPower = maxPower;
		} else {
			this.currentPower += recover;
		}
	}

	refPower(buff: number) {
		const recoverInterval = BuffHelper.getEmployeePowerRecoverInterval(
			this.uniqueId
		);
		const recoverTimes = Math.floor(
			(GameDataManager.s_instance.getDateNow() - this.lastPowerRefreshTime) /
			recoverInterval
		);
		const recover = buff * recoverTimes;
		this.lastPowerRefreshTime += recoverTimes * recoverInterval;
		this.addPower(recover);
	}

	getAssembleRequire() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		return fragTbl.require[0];
	}

	getMaxSkillCount() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		return tbl.SkillGet.length + (tbl.SpecialSkill[this.getStar()] > 0 ? 1 : 0);
	}

	getSkillUnlockLevel() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		const result: number[] = [];
		if (tbl.SpecialSkill[0] > 0) {
			result.push(1);
		}
		// tbl.SkillGet.forEach(b=>result.push(fragTbl.lv[b]));
		tbl.SkillGet.forEach((b) => result.push(b));
		return result;
	}

	getCurrentBreakLvLimit() {
		// const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
		// const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);
		// if(this.breakLevel>=fragTbl.lv.length){
		return this.getMaxLv() + 1;
		// }else{
		//     return fragTbl.lv[this.breakLevel];
		// }
	}

	setProPerty(offset, grow) {
		if (offset && grow) {
			this.offset = offset;
			this.grow = grow;
		}
	}

	getNegotiation() {
		const attr = this.getAttr();
		let skillNego = 0;
		this.getSkills().forEach((id) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getSkillsTblById(id);
			skillNego += tbl.Negotiation;
		});
		const attrNego =
			attr.finalProperty.wit * 150 + attr.finalProperty.speed * 150;
		skillNego = skillNego * 3;
		const tbl = this.getEmployeeTbl();
		let starNego = 0;
		if (this.starCount > 0) {
			const starTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					this.starCount
				);
			starNego = starTbl.Negotiation;
		}
		return (
			(attrNego + skillNego + starNego) *
			(GameDef.Debug.whosyourdaddy ? 100 : 1)
		);
	}

	getBattlePoint() {
		return Math.round(
			BattleCalculateHelper.getBattlePoint(this.getBattleObject())
		);
	}

	getLeaveReward() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
		const FragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);

		const scaler = GConfig.employee.expByQualityRatio;
		const expTbls = EmployeeCalculateHelper.s_instance.getExpTbls();
		let stone = 0;
		for (let i = 0; i < this.level; i++) {
			stone += Math.floor(
				(expTbls[i].expRequire * scaler[tbl.Quality > 3 ? 3 : tbl.Quality]) /
				10000
			);
		}
		let book = FragTbl.FragReturn;
		if (this.breakLevel <= 1) {
		} else {
			for (let i = 1; i < this.breakLevel; i++) {
				book += FragTbl.require[i];
			}
		}
		return {
			expstone: stone,
			book: book,
		};
	}

	getWorkingState() {
		//工作中也可以探险，所以除了free状态之外都不准。
		const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		const WorkingEmployeeSet: Set<number> = new Set();
		Object.keys(allWorking).forEach((key) => {
			WorkingEmployeeSet.add(allWorking[key]);
		});

		const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		const SalesStationEmployee =
			SalesStationManager.s_instance.getAllSalesStationEmployee();
		if (ExploringEmployee.includes(this.uniqueId)) {
			return EmployeeWorkingState.Exploring;
		} else if (WorkingEmployeeSet.has(this.uniqueId)) {
			let fid: number = Number(
				Object.keys(allWorking).filter(
					(id) => allWorking[id] === this.getUniqueId()
				)[0]
			);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getFacilityTblById(fid);
			return tbl.Type === 2
				? EmployeeWorkingState.Relaxing
				: EmployeeWorkingState.Working;
		} else if (SalesStationEmployee.includes(this.uniqueId)) {
			return EmployeeWorkingState.SalesStationWorking;
		} else {
			return EmployeeWorkingState.Free;
		}
	}
	checkState(state: EmployeeWorkingState): boolean {
		const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		const WorkingEmployeeSet: Set<number> = new Set();
		Object.keys(allWorking).forEach((key) => {
			WorkingEmployeeSet.add(allWorking[key]);
		});
		const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		const SalesStationEmployee =
			SalesStationManager.s_instance.getAllSalesStationEmployee();

		switch (state) {
			case EmployeeWorkingState.Working:
				if (WorkingEmployeeSet.has(this.uniqueId)) {
					let fid: number = Number(
						Object.keys(allWorking).filter(
							(id) => allWorking[id] === this.getUniqueId()
						)[0]
					);
					const tbl = GameDataManager.s_instance
						.getConfigPool()
						.getFacilityTblById(fid);
					return tbl.Type !== 2;
				}
				return false;
			case EmployeeWorkingState.Relaxing:
				if (WorkingEmployeeSet.has(this.uniqueId)) {
					let fid: number = Number(
						Object.keys(allWorking).filter(
							(id) => allWorking[id] === this.getUniqueId()
						)[0]
					);
					const tbl = GameDataManager.s_instance
						.getConfigPool()
						.getFacilityTblById(fid);
					return tbl.Type === 2;
				}
				return false;
			case EmployeeWorkingState.Exploring:
				return ExploringEmployee.includes(this.uniqueId);
			case EmployeeWorkingState.SalesStationWorking:
				return SalesStationEmployee.includes(this.uniqueId);
			case EmployeeWorkingState.Free:
				return (
					!WorkingEmployeeSet.has(this.uniqueId) &&
					!ExploringEmployee.includes(this.uniqueId) &&
					!SalesStationEmployee.includes(this.uniqueId)
				);
		}
	}
	getWorkingStateStr(state: EmployeeWorkingState): string {
		switch (state) {
			case EmployeeWorkingState.Working:
				return MultilingualAllCode.Global.employer_state.work;
			case EmployeeWorkingState.Relaxing:
				return MultilingualAllCode.Global.employer_state.relax;
			case EmployeeWorkingState.Exploring:
				return MultilingualAllCode.Global.employer_state.explore;
			case EmployeeWorkingState.SalesStationWorking:
				return MultilingualAllCode.Global.employer_state.salesstation;
			case EmployeeWorkingState.Free:
				return "";
		}
	}
	isFireble() {
		return (
			this.getEmployeeTbl().Unique === 0 &&
			this.getWorkingState() === EmployeeWorkingState.Free
		);
	}
	isUniqueEmployee() {
		return this.getEmployeeTbl().Unique === 1;
	}
	getEmployeeTbl() {
		return GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.id);
	}

	getExploreWeight() {
		const attr = this.getAttr();
		const propertyPoint =
			attr.finalProperty.strength * 1 +
			attr.finalProperty.wit * 0.8 +
			attr.finalProperty.speed * 1;
		let skillPoint = 0;
		this.skills.forEach((s) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getSkillsTblById(s);
			skillPoint += tbl.Explore;
		});
		return propertyPoint + skillPoint;
	}

	getBattleObject() {
		const attr = this.getAttr();
		let baseAttack =
			attr.finalProperty.strength * GameDef.EmployeeConst.strengthAttack;
		let baseCrit = attr.finalProperty.wit * GameDef.EmployeeConst.witCrit;
		let baseAgility =
			attr.finalProperty.speed * GameDef.EmployeeConst.speedAgility;
		let baseHit = 10000;
		let baseDefend = 0;
		let baseEnforce = 0;
		const tbl = this.getEmployeeTbl();
		if (this.starCount > 0) {
			const starTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					this.starCount
				);
			baseCrit += starTbl.Crit;
			baseAgility += starTbl.Agility;
			baseHit += starTbl.Hit;
			baseDefend += starTbl.Defend;
			baseEnforce += starTbl.damage_enforce;
		}
		const skillsWithBattle = this.getSkills().filter((skill) => {
			const skillTbl = GameDataManager.s_instance
				.getConfigPool()
				.getSkillsTblById(skill);
			return skillTbl.BuffType[0] > 100;
		});
		const battleSkills: number[] = [];
		skillsWithBattle.forEach((s) => {
			const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(s);
			skillTbl.BuffType.forEach((bs) => battleSkills.push(bs));
		});
		// 属性的map
		const pMap = new Map<BattleProperty, number>();
		pMap.set(BattleProperty.Max_Life, this.getNegotiation());
		pMap.set(BattleProperty.Attack, baseAttack);
		pMap.set(BattleProperty.Hit, baseHit);
		pMap.set(BattleProperty.Agility, baseAgility);
		pMap.set(BattleProperty.Crit, baseCrit);
		pMap.set(BattleProperty.Crit_Immune, 0);
		pMap.set(BattleProperty.Crit_Damage, 15000);
		pMap.set(BattleProperty.Crit_Resistance, 0);
		pMap.set(BattleProperty.Damage_Enforce, baseEnforce);
		pMap.set(BattleProperty.Defend, baseDefend);
		const addMap = new Map<BattleProperty, number>();
		// 幸运物
		this.godList.forEach((data) => {
			const id = data[0];
			const lv = data[1];
			if (id > 0) {
				const godTbl = GameDataManager.s_instance
					.getConfigPool()
					.getStatueItemTblById(id);
				const value = godTbl.BuffValue[lv - 1];
				if (!addMap.get(godTbl.BuffType)) {
					addMap.set(godTbl.BuffType, 0);
				}
				// 适配填表不规范
				if (godTbl.BuffType >= 1003 || godTbl.ValueType === 0) {
					addMap.set(godTbl.BuffType, addMap.get(godTbl.BuffType) + value);
				} else {
					const oriValue = pMap.get(godTbl.BuffType);
					const addValue = Math.round((oriValue * value) / 10000);
					addMap.set(godTbl.BuffType, addMap.get(godTbl.BuffType) + addValue);
				}
			}
		});
		// 突破加成
		if (this.getEmployeeOpenSurmountCount() > 0) {
			const SurmountAddMap = this.getSurmountEffect();
			SurmountAddMap.forEach((v, k) => {
				pMap.set(k, v + pMap.get(k));
			});
		}

		addMap.forEach((v, k) => {
			pMap.set(k, v + pMap.get(k));
		});

		const talentAddMap = TalentEffectManager.s_instance.newGetTalentEffect();
		talentAddMap.forEach((v, k) => {
			if (k == BattleProperty.AttackPercentage || k == BattleProperty.Max_LifePercentage) {
			}
			else {
				pMap.set(k, v + pMap.get(k));
			}
		});

		const ecMap = HeroCollectionManager.s_instance.getBuffMap()
		ecMap.forEach((v, k) => {
			if (k == BattleProperty.AttackPercentage || k == BattleProperty.Max_LifePercentage) {
			}
			else {
				pMap.set(k, v + pMap.get(k));
			}
		});

		//攻击生命百分比数值后面计算
		const attackPercent = (talentAddMap.get(BattleProperty.AttackPercentage) || 0) + (ecMap.get(BattleProperty.AttackPercentage) || 0)
		if (attackPercent > 0) {
			let oriValue = pMap.get(BattleProperty.Attack)
			let addValue = Math.round((oriValue * attackPercent) / 10000)
			pMap.set(BattleProperty.Attack, pMap.get(BattleProperty.Attack) + addValue)
		}
		const lifePercent = (talentAddMap.get(BattleProperty.Max_LifePercentage) || 0) + (ecMap.get(BattleProperty.Max_LifePercentage) || 0)
		if (lifePercent > 0) {
			let oriValue = pMap.get(BattleProperty.Max_Life)
			let addValue = Math.round((oriValue * lifePercent) / 10000)
			pMap.set(BattleProperty.Max_Life, pMap.get(BattleProperty.Max_Life) + addValue)
		}

		const petAddMap = new Map<BattleProperty, number>();
		//宠物技能及属性加成
		this.petList.forEach((petuid) => {
			let pet = ManorManager.s_instance.getPetByUniqueId(petuid)
			if (pet) {
				pet.getSkills().forEach(skillid => {
					const skillTbl = GameDataManager.s_instance.getConfigPool().getPetSkillTblById(skillid);
					skillTbl.BuffType.forEach((bs) => battleSkills.push(bs));
				})
				pet.getEffect().forEach((v, k) => {
					petAddMap.set(k, v + (petAddMap.get(k) ?? 0));
				});
			}
		})
		const info = new BattleObjectInfo(
			tbl.Quality,
			this.level + 1,
			tbl.Img,
			tbl.Name,
			this.starCount,
			pMap.get(BattleProperty.Max_Life),
			pMap.get(BattleProperty.Attack),
			pMap.get(BattleProperty.Hit),
			pMap.get(BattleProperty.Agility),
			pMap.get(BattleProperty.Crit),
			pMap.get(BattleProperty.Crit_Immune),
			pMap.get(BattleProperty.Crit_Damage),
			pMap.get(BattleProperty.Crit_Resistance),
			pMap.get(BattleProperty.Damage_Enforce),
			pMap.get(BattleProperty.Defend),
			battleSkills
		);
		info.setAttr(
			attr.finalProperty.strength,
			attr.finalProperty.wit,
			attr.finalProperty.speed
		);
		info.setPetAttr(
			petAddMap.get(BattleProperty.Max_Life) ?? 0,
			petAddMap.get(BattleProperty.Attack) ?? 0,
		)
		const obj = new BattleObject(info);
		return obj;
	}

	getReplaceMirror(id: number) {
		const mirror = new EmployeeExp(999999, id);
		mirror.offset = this.offset.map((s) => s);
		mirror.grow = this.grow.map((s) => s);
		mirror.level = this.level;
		mirror.breakLevel = this.breakLevel;
		mirror.starCount = this.starCount;
		const tbl = this.getEmployeeTbl();
		const mirrorTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(id);
		if (mirrorTbl.Quality < 3) {
			mirror.starCount = 0;
		}
		mirror.skills = this.skills.map((s) => s);
		if (tbl.SpecialSkill[this.getStar()]) {
			mirror.skills.shift();
		}
		if (mirrorTbl.SpecialSkill[mirror.getStar()]) {
			mirror.skills.unshift(mirrorTbl.SpecialSkill[mirror.getStar()]);
		}
		return mirror;
	}
}

export class EmployeeCalculateHelper {
	private static _instance: EmployeeCalculateHelper;

	public static get s_instance(): EmployeeCalculateHelper {
		if (!EmployeeCalculateHelper._instance) {
			EmployeeCalculateHelper._instance = new EmployeeCalculateHelper();
		}
		return EmployeeCalculateHelper._instance;
	}

	constructor() {
		this.initData();
	}

	private PrefixTbl: { [type: number]: EmployeePrefixTbl[] } = {};
	private EmployeeExpTbls: EmployeeExpTbl[];
	private FragConfig: { [quality: number]: EmployeeFragTbl };
	private StarBattleTbls: {
		[quality: number]: { [star: number]: StarBattleTbl };
	} = {};
	private ImgToId: { [img: string]: number } = {};

	private initData() {
		const prefixTbls: EmployeePrefixTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeePrefixTbl()
		);
		prefixTbls.forEach((tbl) => {
			if (!this.PrefixTbl[tbl.propertyType]) {
				this.PrefixTbl[tbl.propertyType] = [];
			}
			this.PrefixTbl[tbl.propertyType].push(tbl);
		});
		this.EmployeeExpTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeExpTbl()
		);
		this.FragConfig = {};
		const FragTbls: EmployeeFragTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeFragTbl()
		);
		FragTbls.forEach((tbl) => {
			this.FragConfig[tbl.quality] = tbl;
		});

		const allStarBattleTbls: StarBattleTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStarBattleTbl()
		);
		allStarBattleTbls.forEach((tbl) => {
			if (!this.StarBattleTbls[tbl.Quality]) {
				this.StarBattleTbls[tbl.Quality] = {};
			}
			this.StarBattleTbls[tbl.Quality][tbl.Star] = tbl;
		});
		const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		EmployeeTbls.forEach((tbl) => {
			this.ImgToId[tbl.Img] = tbl.id;
		});
	}

	getPrefixTblMap() {
		return this.PrefixTbl;
	}

	getExpTbls() {
		return this.EmployeeExpTbls;
	}

	getFragConfig() {
		return this.FragConfig;
	}

	getFragConfigByQuality(quality: number) {
		if (quality > 3) {
			quality = 3;
		}
		return this.FragConfig[quality];
	}

	getMaxLvById(id: number) {
		// todo
	}

	getStarBattleTblByQualityAndStar(quality: number, star: number) {
		return this.StarBattleTbls[quality][star];
	}

	getIdByImg(Img: string) {
		return this.ImgToId[Img];
	}
}

export class EmployeeAttr {
	public finalProperty: EmployeeProperty;
	constructor(
		public id: number,
		public baseProperty: EmployeeProperty,
		public buffProperty: EmployeeProperty,
		public finalBaseProperty: EmployeeProperty,
		public skill: number[]
	) {
		this.finalProperty = this.baseProperty.add(this.buffProperty);
	}
}

export class EmployeeProperty {
	constructor(
		public power: number,
		public strength: number,
		public wit: number,
		public speed: number
	) { }

	add(p: EmployeeProperty) {
		return new EmployeeProperty(
			this.power + p.power,
			this.strength + p.strength,
			this.wit + p.wit,
			this.speed + p.speed
		);
	}
}

export enum EmployeeUpgradeType {
	MaxLv = 0,
	Upgrade = 1,
	CurrentLvMaxLevel = 2,
}

export enum EmployeeBreakType {
	MaxBreak = 0,
	LevelNotEnough = 1,
	FragNotEnough = 2,
	CanBreak = 3,
}

export enum EmployeeWorkingState {
	Working = 0,
	Exploring = 1,
	SalesStationWorking = 3,
	Relaxing = 4,
	Free = 2,
}
