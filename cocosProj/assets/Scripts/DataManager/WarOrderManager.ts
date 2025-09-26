import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { ChargeTbl } from "../tblDataManager/ChargeTbl";
import { WarOrderConfigTbl } from "../tblDataManager/WarOrderConfigTbl";
import { WarOrderTbl } from "../tblDataManager/WarOrderTbl";
import ArrayTool from "../Utils/ArrayTool";
import AncientTreeConfigHelper from "./AncientTree/AncientTreeConfigHelper";
import AncientTreeManager from "./AncientTree/AncientTreeManager";
import ChallengePassManager from "./ChallengePassManager";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import GodManager from "./GodManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";

export default class WarOrderManager extends BaseMgr {
	protected id: string = "WarOrderManager";
	protected localDataKey = GameDef.WarOrderManager;
	private static _instance: WarOrderManager;
	public static get s_instance(): WarOrderManager {
		if (!WarOrderManager._instance) {
			WarOrderManager._instance = new WarOrderManager();
		}
		return WarOrderManager._instance;
	}
	private data: WarOrderManagerData;
	WarOrderTbls: WarOrderTbl[] = null;
	SortWarOrderTbls: { [name: string]: WarOrderTbl[] } = {};
	WarOrderConfigTbls: WarOrderConfigTbl[] = null;
	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		if (!this.data || !this.data.newReset) {
			this.data = new WarOrderManagerData();
		}
		this.WarOrderTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllWarOrderTbl());
		this.WarOrderTbls.forEach((item) => {
			if (!this.SortWarOrderTbls[item.Name]) {
				this.SortWarOrderTbls[item.Name] = [];
			}
			this.SortWarOrderTbls[item.Name].push(item);
		});
		if (!this.data.WarOrderTypeMap) {
			this.data.WarOrderTypeMap = {};
		}
		Object.keys(this.SortWarOrderTbls).forEach((key) => {
			this.SortWarOrderTbls[key].sort((itemA, itemB) => {
				return itemA.Lv - itemB.Lv;
			});
			if (!this.data.WarOrderRewardRecvMap[key]) {
				this.data.WarOrderRewardRecvMap[key] = [];
			}
			if (!this.data.WarOrderTypeMap[key]) {
				this.data.WarOrderTypeMap[key] = 1;
			}
		});
		this.WarOrderConfigTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllWarOrderConfigTbl());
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

	getWarOrderType(name: string) {
		return this.data.WarOrderTypeMap[name]
	}
	getWarOrderConfigTblsWithType(name: string) {
		let cur_type = WarOrderManager.s_instance.getWarOrderType(name);
		return this.WarOrderConfigTbls.filter((item) => item.WarOrderName === name && item.WarOrderType === cur_type);
	}
	getWarOrderInfo(name: string): WarOrderTbl[] {
		let cur_type = WarOrderManager.s_instance.getWarOrderType(name);
		return this.SortWarOrderTbls[name].filter((item) => item.WarOrderType === cur_type) || [];
	}
	getWarOrderRecvInfo(name: string): number[] {
		return this.data.WarOrderRewardRecvMap[name] || [];
	}
	RecvWarOrderReward(name: string, id: number) {
		if (!this.checkIsCharge(name)) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.needunlock);
			return;
		}
		let tbl = this.getWarOrderInfo(name).filter((item) => item.id === id)[0];
		let recv = this.data.WarOrderRewardRecvMap[name];
		let state = this.getWarOrderState(name, id);
		if (tbl && recv && !recv.includes(id) && state === WarOrderState.Finished) {
			recv.push(id);
			let items = GetRewardHelper.getRewardListByList(tbl.Reward);
			WindowHelper.s_instance.openWnd("Congratulation", null, [
				{ reward: items },
			]);
			this.updateWarOrderType()
			Dispatcher.dispatchEvent(EventName.refWarOrderRecharge);
		}
	}
	WarOrdeRecharge(name: string) {
		let tbl = this.getWarOrderConfigTblsWithType(name)[0];
		if (tbl && !this.data.WarOrderChargeList.includes(tbl.PackageId)) {
			PlayerManager.s_instance.chargeDiamond(tbl.PackageId);
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unlocktip3);
		}
	}
	WarOrdeRechargeSucc(tbl: ChargeTbl) {
		this.data.WarOrderChargeList.push(tbl.id);
		Dispatcher.dispatchEvent(EventName.refWarOrderRecharge);
	}
	getWarOrderState(name: string, id: number): WarOrderState {
		if (this.getWarOrderInfo(name).length > 0) {
			switch (name) {
				case "Challenge":
					return this.WarOrderChallenge(id);
				case "Underground":
					return this.WarOrderUnderground(id);
				case "Statue":
					return this.WarOrderStatue(id);
				case "AncientTree":
					return this.WarOrderAncientTree(id);
			}
		}
		return WarOrderState.UnKnow;
	}
	CheckOpenWarOrder(name: string) {
		if (name) {
			return this.getOpenWarOrderList().includes(name);
		}
		return false;
	}
	isStatueUnlock(conditions: number[][]) {
		if (conditions.some((Condition) => {
			let itemId = Condition[0];
			let Itemlv = Condition[1] % 100;
			let itemCount = Math.floor(Condition[1] / 100);
			let demand = GodManager.s_instance.getLv1EquivalentCount(Itemlv) * itemCount;
			let exist = 0;
			let list = GodManager.s_instance.getStatueList(itemId);
			list.forEach((item) => {
				if (item.lv >= Itemlv) {
					let ct = GodManager.s_instance.getLv1EquivalentCount(item.lv) * item.count;
					exist += ct;
				}
			});
			return exist > demand;
		})) {
			return true
		}
		return false
	}
	getOpenWarOrderList() {
		let list: string[] = [];
		let tbl = this.getWarOrderConfigTblsWithType("Challenge")[0]
		if (tbl && ChallengePassManager.s_instance.getData().curLv - 1 >= tbl.UnlockCondition[0]) {
			list.push("Challenge");
		}
		let tbl2 = this.getWarOrderConfigTblsWithType("Underground")[0]
		if (tbl2 && PropertyManager.s_instance.get("mineMaxFloor") >= tbl2.UnlockCondition[0]) {
			list.push("Underground");
		}
		let tbl3 = this.getWarOrderConfigTblsWithType("Statue")[0]
		let tbl3List: number[][] = []
		for (let i = 0; i < tbl3.UnlockCondition.length; i += 2) {
			tbl3List.push([tbl3.UnlockCondition[i], tbl3.UnlockCondition[i + 1]])
		}
		if (this.isStatueUnlock(tbl3List)) {
			list.push("Statue");
		}
		let tbl4 = this.getWarOrderConfigTblsWithType("AncientTree")[0]
		let state = AncientTreeManager.s_instance.getAncientTreeLevel()
		if (FacilityManager.s_instance.getFacilityLevel(140023) > 0) {
			list.push("AncientTree");
		}
		return list;
	}
	updateWarOrderType() {
		Object.keys(this.data.WarOrderTypeMap).forEach((key) => {
			if (this.checkIsCharge(key) && this.checkIsRecvAll(key)) {//如果当前战令都已经领完了，则跳到下一个战令
				let tbl = this.WarOrderConfigTbls.filter(tbl => tbl.WarOrderName === key && tbl.WarOrderType === this.data.WarOrderTypeMap[key] + 1)[0]
				if (tbl && tbl.PackageId) {
					if (tbl.WarOrderName === 'Challenge' && ChallengePassManager.s_instance.getData().curLv - 1 >= tbl.UnlockCondition[0]) {
						this.data.WarOrderTypeMap[key] += 1
					}
					if (tbl.WarOrderName === 'Underground' && PropertyManager.s_instance.get("mineMaxFloor") >= tbl.UnlockCondition[0]) {
						this.data.WarOrderTypeMap[key] += 1
					}
					if (tbl.WarOrderName === 'Statue') {
						let tblList: number[][] = []
						for (let i = 0; i < tbl.UnlockCondition.length; i += 2) {
							tblList.push([tbl.UnlockCondition[i], tbl.UnlockCondition[i + 1]])
						}
						if (this.isStatueUnlock(tblList)) {
							this.data.WarOrderTypeMap[key] += 1
						}
					}
					if (tbl.WarOrderName === 'AncientTree') {
						if (FacilityManager.s_instance.getFacilityLevel(140023) > 0) {
							this.data.WarOrderTypeMap[key] += 1
						}
					}
				}
			}
		})
	}
	WarOrderChallenge(id: number): WarOrderState {
		let curProgress = ChallengePassManager.s_instance.getData().curLv;
		let tbl = this.getWarOrderInfo("Challenge").filter((item) => item.id === id)[0];
		if (tbl) {
			return curProgress - 1 >= tbl.Condition[0] ? this.data.WarOrderRewardRecvMap["Challenge"].includes(id) ? WarOrderState.RecvReward : WarOrderState.Finished : WarOrderState.UnFinished;
		} else {
			return WarOrderState.UnKnow;
		}
	}
	WarOrderUnderground(id: number): WarOrderState {
		let curProgress = PropertyManager.s_instance.get("mineMaxFloor");
		let tbl = this.getWarOrderInfo("Underground").filter((item) => item.id === id)[0];
		if (tbl) {
			return curProgress >= tbl.Condition[0] ? this.data.WarOrderRewardRecvMap["Underground"].includes(id) ? WarOrderState.RecvReward : WarOrderState.Finished : WarOrderState.UnFinished;
		} else {
			return WarOrderState.UnKnow;
		}
	}
	WarOrderStatue(id: number): WarOrderState {
		let tbl = this.getWarOrderInfo("Statue").filter((item) => item.id === id)[0];
		if (tbl) {
			let itemId = tbl.Condition[0];
			let Itemlv = tbl.Condition[1] % 100;
			let itemCount = Math.floor(tbl.Condition[1] / 100);
			let demand = GodManager.s_instance.getLv1EquivalentCount(Itemlv) * itemCount;
			let exist = 0;
			let list = GodManager.s_instance.getStatueList(itemId);
			list.forEach((item) => {
				if (item.lv >= Itemlv) {
					let ct = GodManager.s_instance.getLv1EquivalentCount(item.lv) * item.count;
					exist += ct;
				}
			});
			return exist >= demand ? this.data.WarOrderRewardRecvMap["Statue"].includes(id) ? WarOrderState.RecvReward : WarOrderState.Finished : WarOrderState.UnFinished;
		} else {
			return WarOrderState.UnKnow;
		}
	}
	WarOrderAncientTree(id: number) {
		let tbl = this.getWarOrderInfo("AncientTree").filter((item) => item.id === id)[0];
		if (tbl) {
			if (this.data.WarOrderRewardRecvMap["AncientTree"].includes(id)) {
				return WarOrderState.RecvReward
			} else {
				let { period, rank, star } = AncientTreeManager.s_instance.getAncientTreeLevel()
				const curId = AncientTreeConfigHelper.s_instance.getLevelTblByPeriodRankAndStar(period, rank, star).id
				const curIndex = AncientTreeConfigHelper.s_instance.getIndexById(curId)
				const [c1, c2, c3] = tbl.Condition
				const targetId = AncientTreeConfigHelper.s_instance.getLevelTblByPeriodRankAndStar(c1, c2, c3).id
				const targetIndex = AncientTreeConfigHelper.s_instance.getIndexById(targetId)
				return curIndex >= targetIndex ? WarOrderState.Finished : WarOrderState.UnFinished
			}
		} else {
			return WarOrderState.UnKnow;
		}
	}
	checkCanCharge(name: string): boolean {
		let tbl = this.getWarOrderConfigTblsWithType(name)[0];
		if (tbl) {
			return (this.data.WarOrderRewardRecvMap[name] && !this.data.WarOrderChargeList.includes(tbl.PackageId));
		}
		return false;
	}
	checkIsCharge(name: string): boolean {
		let tbl = this.getWarOrderConfigTblsWithType(name)[0];
		if (tbl) {
			return this.data.WarOrderChargeList.includes(tbl.PackageId);
		}
		return false;
	}
	checkIsRecvAll(name: string): boolean {
		let tbls = this.getWarOrderInfo(name);
		if (tbls.every(tbl => this.data.WarOrderRewardRecvMap[name].includes(tbl.id))) {
			return true;
		}
		return false;
	}
	getChargeTbl(name: string) {
		let tbl = this.getWarOrderConfigTblsWithType(name)[0];
		if (tbl) {
			let chargetbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.PackageId);
			return chargetbl;
		}
	}
	checkIsAllChargeAndRecv() {
		if (Object.keys(this.data.WarOrderRewardRecvMap).some((key) => !this.checkIsCharge(key))) {
			return false;
		}
		let anyUnRecv = this.WarOrderTbls.some((item) => {
			return !this.data.WarOrderRewardRecvMap[item.Name].includes(item.id);
		});
		return !anyUnRecv;
	}
	existRewardCanRecv() {
		let chargeUnRecv = this.WarOrderTbls.some((item) => {
			if (this.checkIsCharge(item.Name)) {
				let st = this.getWarOrderState(item.Name, item.id);
				return st === WarOrderState.Finished;
			}
			return false;
		});
		return chargeUnRecv;
	}
}
export enum WarOrderState {
	UnKnow,
	UnFinished,
	Finished,
	RecvReward,
}
class WarOrderManagerData {
	constructor(
		public WarOrderRewardRecvMap: { [name: string]: number[] } = {},
		public WarOrderTypeMap: { [name: string]: number } = {},
		public WarOrderChargeList: number[] = [],
		public newReset: boolean = true
	) { }
}
