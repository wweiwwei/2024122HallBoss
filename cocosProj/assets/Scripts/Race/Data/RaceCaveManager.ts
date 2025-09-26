import GameDef, { ConfigId } from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import ToastHelper from "../../Helper/ToastHelper";
import DateTool from "../../Utils/DateTool";
import RaceNetworkHelper from "../RaceNetworkHelper";
import BaseRaceManager from "./BaseRaceManager";
import RaceCaveHelper from "./RaceCaveHelper";
import RaceData from "./RaceData";

export default class RaceCaveManager extends BaseRaceManager {
	private caveData: RaceCaveData;

	constructor(data) {
		super();
		this.caveData = data;
		if (!this.caveData) {
			this.caveData = new RaceCaveData();
		}
	}

	getData() {
		return this.caveData;
	}

	refreshCave() {
		const now = GameDataManager.s_instance.getDateNow();
		if (now - this.caveData.lastRefreshTime > DateTool.OneMinute) {
			const times = Math.floor(
				(now - this.caveData.lastRefreshTime) / DateTool.OneMinute
			);
			this.caveData.lastRefreshTime += times * DateTool.OneMinute;
			const caveIds = Object.keys(this.caveData.guards).map((key) =>
				Number(key)
			);
			const items = caveIds.map((id) => {
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getRaceCaveTblById(id);
				const produce = tbl.Produce * times;
				return { id: tbl.ItemId, count: produce };
			});
			items.forEach((item) => {
				RaceData.s_instance
					.getManager("Knapsack")
					.addGoods(item.id, item.count);
				ToastHelper.showGoodsReward(item.id, item.count);
			});
		}
	}

	checkSetGuard(id: number, guards: number[]): boolean {
		if (guards.length === 0) {
			return true;
		}
		if (Object.keys(this.caveData.guards).length >= 3) {
			ToastHelper.showTip(
				"gkey_5854"
			);
			return false;
		}
		return true;
	}

	setGuard(id: number, guards: number[]) {
		if (guards.length === 0) {
			delete this.caveData.guards[id];
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cavetip);
		} else {
			this.caveData.guards[id] = guards;
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cavetip2);
		}
		RaceNetworkHelper.RaceCaveUpdatePicking(
			Object.keys(this.caveData.guards).map((k) => Number(k))
		).then(() => {
			RaceCaveHelper.s_instance.refresh();
		});
	}

	getGuardEmployeeList(caveId: number) {
		return this.caveData.guards[caveId] ? this.caveData.guards[caveId] : [];
	}

	getAllEmployeeInGuard() {
		const map = new Map<number, number>();
		const keys = Object.keys(this.caveData.guards);
		keys.forEach((key) => {
			const list = this.caveData.guards[Number(key)];
			list.forEach((uniqueId) => map.set(uniqueId, Number(key)));
		});
		return map;
	}

	getAllOtherCaveEmployeeInGuard(caveId: number) {
		const map = new Map<number, number>();
		const keys = Object.keys(this.caveData.guards);
		keys.forEach((key) => {
			if (Number(key) === caveId) return;
			const list = this.caveData.guards[Number(key)];
			list.forEach((uniqueId) => map.set(uniqueId, Number(key)));
		});
		return map;
	}

	IsEmployeeInGuard(uniqueId: number) {
		return this.getAllEmployeeInGuard().has(uniqueId);
	}

	getCurrentAttackEmployees() {
		const employeeList = RaceData.s_instance
			.getManager("Employee")
			.getEmployeeList();
		const map = this.getAllEmployeeInGuard();
		const canFight = employeeList.filter(
			(e) =>
				e.currentPower >= GameDef.RaceConfig.battlePowerCost &&
				!map.has(e.getUniqueId())
		);
		canFight.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = RaceData.s_instance
			.getManager("Facility")
			.getDormitoryCapacity();
		const StaffCount = Math.min(canFight.length, Limit);
		return canFight.slice(0, StaffCount).map((data) => data.getUniqueId());
	}

	getChallengeAttackEmployee() {
		const employeeList = RaceData.s_instance
			.getManager("Employee")
			.getEmployeeList();
		employeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = RaceData.s_instance
			.getManager("Facility")
			.getDormitoryCapacity();
		const StaffCount = Math.min(employeeList.length, Limit);
		return employeeList.slice(0, StaffCount);
	}
}

class RaceCaveData {
	constructor(
		public guards: { [caveIds: number]: number[] } = {},
		public lastRefreshTime: number = GameDataManager.s_instance.getDateNow()
	) {}
}
