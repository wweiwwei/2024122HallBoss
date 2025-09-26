import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import { ItemData } from "../../../DataManager/NewBossOrderManager";
import SalesStationManager, {
	SalesStationInfo,
} from "../../../DataManager/SalesStationManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SalesStationItem extends BaseComp {
	@property(KnapsackListItem) items: KnapsackListItem[] = [];
	@property(cc.Node) itemsAdd: cc.Node[] = [];
	@property(cc.Node) unLockNode: cc.Node = null;
	@property(cc.Button) unLockBtn: cc.Button = null;

	private args: { refData: SalesStationInfo; index: number; mode: string };
	private comboTypeNodeRef: cc.Node = null;
	private option: {} = {};
	init(
		args: { refData: SalesStationInfo; index: number; mode: string },
		option?: { comboTypeNodeRef: cc.Node }
	) {
		this.args = args;
		this.option = option;
		this.comboTypeNodeRef = option.comboTypeNodeRef;
		this.refItem();
	}

	initRefItem() {
		this.args
	}

	refItem() {
		this.args.refData.formulaIdList.forEach((item, idx) => {
			this.items[idx].node.active = item.id > -1 && this.args.refData.isUnlock;
			this.itemsAdd[idx].active = this.checkCanEdit();
			if (item.id > -1 && this.args.refData.isUnlock) {
				this.items[idx].init(item.id, item.count, false);
			}
			else if (item.id == -1) {
				this.items[idx].setIsClick(false);
			}
		});
		this.unLockNode.active = !this.args.refData.isUnlock;
		let comboId = SalesStationManager.s_instance.getMatchCombo(
			this.args.refData.formulaIdList.map((item) => item.id)
		);
		this.comboTypeNodeRef.active = comboId > 0;
		if (comboId > 0) {
			const comboTbl = GameDataManager.s_instance
				.getConfigPool()
				.getSaleStationComboTblById(comboId);
			this.comboTypeNodeRef.getComponentInChildren(cc.Label).string =
				comboTbl.name;
		}
	}
	unlockBtnClick() {
		ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unlocktip);
	}
	checkCanEdit() {
		return this.args.refData.isUnlock && this.args.mode === "edit";
	}
	onComboPokedexChangeClick(_: never, data: string) {
		console.log("!isNaN(Number(data)) =", !isNaN(Number(data)))
		if (!this.checkCanEdit()) {
			this.items[Number(data)].onItemClicked();
			return;
		}

		if (!isNaN(Number(data))) {
			WindowHelper.s_instance.openWnd("FormulaSelectedWindow", null, [
				{
					selectedCall: (item: ItemData[]) => {
						if (item.length == 1) {
							this.args.refData.formulaIdList[Number(data)] = {
								id: item[0].id,
								count: item[0].count,
							};
							this.refItem();
						}
						else {
							for (let i = 0; i < item.length; i++) {
								this.args.refData.formulaIdList[i] = {
									id: item[i].id,
									count: item[i].count,
								};
							}
							this.refItem();
						}
					},
					mode: "select",
					select: {
						formulaIndex: Number(data),
						counterIndex: this.args.index,
					},
				},
			]);
		}
	}
}
