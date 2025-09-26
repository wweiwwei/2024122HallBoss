import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import NewbieTaskManager from "../../../DataManager/NewbieTaskManager";
import {
	ItemDataHelper,
} from "../../../DataManager/NewBossOrderManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import { NewbieTaskAwardTbl } from "../../../tblDataManager/NewbieTaskAwardTbl";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

export enum NewbieTaskRewardType {
	free,
	pay,
}
enum AwardState {
	recieved,
	canRecieve,
	cannotRecieve,
}

@ccclass
@menu("Comps/Mission/NewbieTaskListUtem")
export default class NewbieTaskListUtem extends BaseComp {
	@property(cc.Prefab) knapsackItem: cc.Prefab = null;
	@property(cc.Node) mounted: cc.Node = null;

	@property(cc.Node) redtag: cc.Node = null;
	@property(cc.Node) lock: cc.Node = null;
	@property(cc.Node) recieved: cc.Node = null;

	public id: number;
	public rewardType: NewbieTaskRewardType;
	public progressDemand: number;

	private mountedComp: KnapsackListItem = null;
	private awardState: AwardState;
	private isPay: boolean;

	initOnLoad() {
		let knapsack = cc.instantiate(this.knapsackItem);
		knapsack.getComponent(cc.Button).enabled = false;
		knapsack.parent = this.mounted;
		this.mountedComp = knapsack.getComponent(KnapsackListItem);
	}

	init(id: number, rewardType: NewbieTaskRewardType, progressDemand: number) {
		this.id = id;
		this.rewardType = rewardType;
		this.progressDemand = progressDemand;

		this.refItem();
	}

	@message(EventName.refNewbieTask)
	refItem() {
		let bFree = this.rewardType === NewbieTaskRewardType.free ? true : false;
		let tbl: NewbieTaskAwardTbl = GameDataManager.s_instance
			.getConfigPool()
			.getNewbieTaskAwardTblById(this.id);
		// let award: ItemData = NewbieTaskManager.s_instance.getAwardInfo(this.id, bFree)
		const itemData = ItemDataHelper.formatItemsFromList(
			this.rewardType === NewbieTaskRewardType.free
				? tbl.FreeRewardCount
				: tbl.ChargeRewardCount
		)[0];
		this.mountedComp.init(itemData.id, itemData.count);

		this.lock.active = false;
		this.redtag.active = false;
		this.recieved.active = false;
		// NodeHelper.setNodeNormal(this.node)

		let isPay = NewbieTaskManager.s_instance.isPay();
		this.isPay = isPay;
		if (!bFree && !isPay) {
			this.lock.active = true;
			return;
		}
		let isRecv = NewbieTaskManager.s_instance.isAwardRecieved(this.id, bFree);
		if (isRecv) {
			this.awardState = AwardState.recieved;
			this.recieved.active = true;
			// NodeHelper.setNodeGray(this.node)
			return;
		}
		let canRecv =
			NewbieTaskManager.s_instance.getCurProgressPoint() >= this.progressDemand;
		if (canRecv) {
			this.awardState = AwardState.canRecieve;
			this.redtag.active = true;
			return;
		}
		this.awardState = AwardState.cannotRecieve;
	}
	onItemBtnClick(event: cc.Event, data?: string) {
		let bFree = this.rewardType === NewbieTaskRewardType.free ? true : false;
		if (!bFree && !this.isPay) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.needpayforunlock);
			return;
		}
		if (this.awardState === AwardState.recieved) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.recved);
			return;
		}
		if (this.awardState === AwardState.cannotRecieve) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.tasktip);
			return;
		}
		let bsucceed = NewbieTaskManager.s_instance.receiveAward(this.id, bFree);
	}
}
