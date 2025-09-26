import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import MissionManager, { MissionType } from "./MissionManager";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import ForceGuideManager from "./ForceGuideManager";
import DataHelper from "../Helper/DataHelper";
import PropertyManager from "./PropertyManager";
import PlayerManager from "./PlayerManager";
import ForceGuideManorManager from "./ForceGuideManorManager";

export default class KnapsackManager extends BaseMgr {
	protected id: string = "Knapsack";
	protected localDataKey = GameDef.KnapsackData;

	private static _instance: KnapsackManager;

	public static get s_instance(): KnapsackManager {
		if (!KnapsackManager._instance) {
			KnapsackManager._instance = new KnapsackManager();
		}
		return KnapsackManager._instance;
	}
	/**
	 * {物品id:数量}
	 */
	private knapsackData: {
		storage: { [id: number]: number };
		acc: { [id: number]: number };
		accCost: { [id: number]: number };
	};

	constructor() {
		super();
		this.knapsackData = DataHelper.s_instance.getData(
			this.localDataKey,
			this.id
		);
		this.initData();
	}
	static release() {
		this._instance = null;
	}
	initData() {
		if (this.knapsackData == null) {
			this.knapsackData = { storage: {}, acc: {}, accCost: {} };
		}
		if (this.knapsackData.storage[0] === undefined) {
			this.knapsackData.storage[0] = PlayerManager.s_instance.getMoney();
			this.knapsackData.acc[0] = PlayerManager.s_instance.getMoney();
			this.knapsackData.accCost[0] = 0;
		}
		if (!this.knapsackData.storage[1] === undefined) {
			this.knapsackData.storage[1] = PlayerManager.s_instance.getDiamond();
			this.knapsackData.acc[1] = PlayerManager.s_instance.getDiamond();
			this.knapsackData.accCost[1] = 0;
		}
		if (!this.knapsackData.storage[2] === undefined) {
			this.knapsackData.storage[2] = PlayerManager.s_instance.getTrophy();
			this.knapsackData.acc[2] = PlayerManager.s_instance.getTrophy();
			this.knapsackData.accCost[2] = 0;
		}
	}

	getAllGoods(): { [id: number]: number } {
		return this.knapsackData.storage;
	}

	getAccGoodsById(id: number): number {
		return Math.floor(this.knapsackData.acc[id] || 0);
	}

	getAccCostGoodsById(id: number): number {
		return Math.floor(this.knapsackData.accCost[id] || 0);
	}

	getGoodsById(id: number): number {
		if (id === 0 || id === 1 || id === 2) {
			//货币兼容
			if (id === 0) {
				return PlayerManager.s_instance.getMoney();
			} else if (id === 1) {
				return PlayerManager.s_instance.getDiamond();
			} else if (id === 2) {
				return PlayerManager.s_instance.getTrophy();
			}
			return;
		}
		return Math.floor(this.knapsackData.storage[id] || 0);
	}

	addGoods(id: number, count: number = 1) {
		// 规避问题数据
		if (count == null || isNaN(Number(count))) return
		let countRount = Math.floor(count);
		if (countRount !== count) {
			console.warn("取整不正常");
		}
		if (this.knapsackData.storage[id] == null) {
			this.knapsackData.storage[id] = count;
		} else {
			this.knapsackData.storage[id] += count;
		}
		if (this.knapsackData.acc[id] == null) {
			this.knapsackData.acc[id] = count;
		} else {
			this.knapsackData.acc[id] += count;
		}
		MissionManager.s_instance.updateMissionProgress(
			MissionType.GET_MATERIAL,
			id,
			count
		);
		MissionManager.s_instance.updateMissionProgress(
			MissionType.GET_MATERIAL_ACC,
			id,
			count
		);
		if (id === 30033) {
			const fieldData = PropertyManager.s_instance.get("fieldGuideEmployee");
			if (fieldData.indexOf(14014) == -1) {
				fieldData.push(14014);
			}
			if (fieldData.indexOf(14015) == -1) {
				fieldData.push(14015);
			}
			PropertyManager.s_instance.set("fieldGuideEmployee", fieldData);
		}
		this.saveData();
		Dispatcher.dispatchEvent(EventName.refStorage);
		ForceGuideManager.s_instance.checkGuideEnd(`3`, id.toString());
		ForceGuideManorManager.s_instance.checkGuideEnd(`3`, id.toString());
	}

	subGoods(id: number, count: number = 1): boolean {
		let countRount = Math.floor(count);
		if (countRount !== count) {
			console.warn("取整不正常");
		}
		if (
			this.knapsackData.storage[id] == null ||
			this.knapsackData.storage[id] < count
		)
			return false;
		MissionManager.s_instance.updateMissionProgress(
			MissionType.COST_MATERIAL_ACC,
			id,
			count
		);
		this.knapsackData.storage[id] -= count;
		if (this.knapsackData.accCost[id] == null) {
			this.knapsackData.accCost[id] = count;
		} else {
			this.knapsackData.accCost[id] += count;
		}
		this.saveData();
		Dispatcher.dispatchEvent(EventName.refStorage);
		ForceGuideManager.s_instance.checkGuideEnd(`6`, id.toString());
		ForceGuideManorManager.s_instance.checkGuideEnd(`6`, id.toString());
		return true;
	}

	returnItem(id: number, count: number) {
		this.knapsackData.storage[id] += count;
		this.knapsackData.accCost[id] -= count;
		Dispatcher.dispatchEvent(EventName.refStorage);
	}

	getData() {
		return this.knapsackData;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.knapsackData);
	}
}
export enum KnapsackItemType {
	rowItem,
	goods,
	skin,
	Compose,
	god,
}
export enum MateriaiItemType {
	headFrame = 18,
}
