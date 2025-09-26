import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import { BuffType } from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { CumulativeRechargeTbl } from "../tblDataManager/CumulativeRechargeTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import GameDataManager from "./GameDataManager";
import { ItemData } from "./NewBossOrderManager";
import GameActivityHelper from "./Pack/GameActivityHelper";
import PlayerManager from "./PlayerManager";
import SDKManager, { PLATFORM } from "./SDKManager";

export default class CumulativeRechargeManager extends BaseMgr {
	protected id: string = "CumulativeRechargeManager";
	protected localDataKey = GameDef.CumulativeRechargeManager;

	private static _instance: CumulativeRechargeManager;
	public static get s_instance(): CumulativeRechargeManager {
		if (!CumulativeRechargeManager._instance) {
			CumulativeRechargeManager._instance = new CumulativeRechargeManager();
		}
		return CumulativeRechargeManager._instance;
	}
	private data: CumulativeRechargeData;
	public readonly CumulativeRechargeTbls: CumulativeRechargeTbl[];
	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		if (!this.data) {
			this.data = new CumulativeRechargeData();
		}
		if (this.data.chargeSum === undefined) this.data.chargeSum = 0;
		this.CumulativeRechargeTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllCumulativeRechargeTbl()
		);
		if (this.data.treasuryCount === undefined) {
			this.data.treasuryCount = 0;
		}
		if (this.data.treasuryStamp === undefined) {
			this.data.treasuryStamp = 0;
		}
		if (this.data.treasuryHasGet === undefined) {
			this.data.treasuryHasGet = [];
		}
		if (this.data.totalTreasury === undefined) {
			this.data.totalTreasury = this.data.treasuryHasGet.length;
		}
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
	getCumulativeRechargeTbls() {
		return this.CumulativeRechargeTbls;
	}
	getCumulativeRechargeTblByLv(lv: number) {
		return this.CumulativeRechargeTbls[lv - 1];
	}
	getMaxLv(): number {
		return this.CumulativeRechargeTbls.length;
	}
	getSufficeLv(): number {
		let maxCanRecvLv = 0;
		this.getSufficeAward().forEach((item) => {
			maxCanRecvLv = item.Lv > maxCanRecvLv ? item.Lv : maxCanRecvLv;
		});
		return maxCanRecvLv;
	}
	getCumulativeRechargeBuff(type: BuffType) {
		let suffice = this.getSufficeAward();
		let skills: Array<number>[] = [];
		if (GameDef.SystemInclude.cumulativeRecharge) {
			suffice.forEach((item) => {
				if (item.Skills[0] === type) {
					skills.push(item.Skills);
				}
			});
		}
		return skills;
	}
	getSufficeAward() {
		let chargeSum = this.getPlayerCharge();
		let suffice = new Map<number, CumulativeRechargeTbl>();
		if (GameDef.SystemInclude.cumulativeRecharge) {
			this.CumulativeRechargeTbls.forEach((item) => {
				if (chargeSum >= (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) ? item.dollarCumulative : item.chargeCumulative)) {
					suffice.set(item.Lv, item);
				}
			});
		}
		return suffice;
	}
	//可能会请求不到，以最多的值为准
	getPlayerCharge() {
		let chargeSum = GameActivityHelper.s_instance.getPlayerMoney();
		this.data.chargeSum =
			chargeSum > this.data.chargeSum ? chargeSum : this.data.chargeSum;
		return this.data.chargeSum;
	}
	getPlayerReceieved() {
		return this.data.awardRecieved;
	}
	resetChargeCount() {
		this.data.chargeSum = 0;
	}
	canRecvAward(lv: number): boolean {
		return (
			GameDef.SystemInclude.cumulativeRecharge &&
			this.getSufficeLv() >= lv &&
			!this.data.awardRecieved.includes(lv)
		);
	}
	recvAward(lv: number): boolean {
		if (!GameDef.SystemInclude.cumulativeRecharge) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cumulateunstart);
			return false;
		}
		if (this.getSufficeLv() < lv) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cumulatelvtip);
			return false;
		}
		if (this.data.awardRecieved.includes(lv)) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.recved);
			return false;
		}
		let awardTbl = this.CumulativeRechargeTbls[lv - 1];
		this.data.awardRecieved.push(lv);
		let items: ItemData[] = [];
		awardTbl.ChargeRewardIdList.forEach((id, idx) => {
			if (awardTbl.ChargeRewardCountList[idx]) {
				items.push({ id: id, count: awardTbl.ChargeRewardCountList[idx] });
			}
		});
		WindowHelper.s_instance.openWnd("Congratulation", null, [
			{ reward: items },
		]);
		return true;
	}


	checkTreasuryCount() {
		const now = GameDataManager.s_instance.getDateNow();
		const isNextDay = DateTool.IsNextDay(this.data.treasuryStamp, now);
		if (isNextDay) {
			const c = GameActivityHelper.s_instance.getTodayCharge();
			if (c >= 12) {
				this.data.treasuryCount += 1;
				this.data.treasuryStamp = now;
				Dispatcher.dispatchEvent(EventName.refreshSmallTreasury);
			}
		}
	}

	getTreasuryCount() {
		return this.data.treasuryCount;
	}

	getTreasuryReward(id: number) {
		const tbl = GTable.getSmallTreasuryTblById(id);
		const lv = PlayerManager.s_instance.getLevel();
		const reward = Item.fromItemArray(tbl.item).map(item => {
			if (item.id === 0) {
				const count = GameDef.treasuryCoin[lv] ? GameDef.treasuryCoin[lv] : GameDef.treasuryCoin[GameDef.treasuryCoin.length - 1];
				return { id: 0, count: count };
			} else {
				return item;
			}
		});
		return reward;
	}

	isTodayCountHasGet() {
		const now = GameDataManager.s_instance.getDateNow();
		const isNextDay = DateTool.IsNextDay(this.data.treasuryStamp, now);
		return !isNextDay;
	}

	obtainTreasury() {
		if (this.data.treasuryCount <= 0) {
			ToastHelper.showTip("gkey_5862")
			return;
		}
		this.data.treasuryCount -= 1;
		this.data.totalTreasury += 1;
		const ids = Object.keys(GTable.getAllSmallTreasuryTbl()).map((id) => Number(id));
		const list = ids.filter(id => !this.data.treasuryHasGet.includes(id));
		const index = ProbabilityTool.getHappendIndexWitWeight(list.map(id => {
			const tbl = GTable.getSmallTreasuryTblById(id);
			return tbl.weight;
		}))
		const id = list[index];
		this.data.treasuryHasGet.push(id);
		const reward = this.getTreasuryReward(id);
		WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: reward }]);
		if (ids.every(id => this.data.treasuryHasGet.includes(id))) {
			this.data.treasuryHasGet = [];
		}
		Dispatcher.dispatchEvent(EventName.refreshSmallTreasury);
	}

	hasGetTreasury(id: number) {
		return this.data.treasuryHasGet.includes(id);
	}
}

class CumulativeRechargeData {
	constructor(
		public awardRecieved: number[] = [], //已领取的奖励(等级作为标识)
		public chargeSum: number = 0, //总充值额度
		public treasuryCount: number = 0, //小金库次数
		public treasuryStamp: number = 0, //小金库时间戳
		public treasuryHasGet: number[] = [], //已获得的小金库奖励
		public totalTreasury: number = 0, //累计小金库次数
	) { }
}
