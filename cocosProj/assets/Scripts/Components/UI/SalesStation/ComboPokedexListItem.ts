import GameDataManager from "../../../DataManager/GameDataManager";
import { ItemData } from "../../../DataManager/NewBossOrderManager";
import SalesStationManager from "../../../DataManager/SalesStationManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import SaleStationBuffHelper from "../../../Helper/SalesStation/SaleStationBuffHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { SaleStationComboTbl } from "../../../tblDataManager/SaleStationComboTbl";
import CalculateTool from "../../../Utils/CalculateTool";
import numToString from "../../../Utils/numToString";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/SalesStation/ComboPokedexListItem")
export default class ComboPokedexListItem extends BaseComp {
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Label) buffStr: cc.Label = null;
	@property(cc.Label) levelNow: cc.Label = null;
	@property(cc.ProgressBar) progress: cc.ProgressBar = null;
	@property(cc.Label) progressStr: cc.Label = null;

	@property(cc.Button) handlerBtn: cc.Button = null;
	@property(cc.Button) unlockBtn: cc.Button = null;
	@property(cc.Node) unlockNode: cc.Node = null;
	@property(cc.Label) coinConsume: cc.Label = null;
	@property(cc.Label) throphyConsume: cc.Label = null;
	@property(cc.Node) disableNode: cc.Node = null;

	@property(cc.Button) editBtn: cc.Button = null;
	@property(cc.Button) cancelBtn: cc.Button = null;
	@property(cc.Button) saveBtn: cc.Button = null;

	@property(KnapsackListItem) items: KnapsackListItem[] = [];
	@property(cc.Node) itemsHide: cc.Node[] = [];
	@property(cc.Label) unlocktip: cc.Label = null;
	private id: number = -1;
	private comboTbl: SaleStationComboTbl = null;
	private mode: "normal" | "edit" = "normal";
	private editData: [number, number, number] = [-1, -1, -1];

	init(id: number) {
		this.id = id;
		this.refItem();
	}
	getId() {
		return this.id;
	}
	refItem() {
		this.comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(this.id);
		const data = SalesStationManager.s_instance.getComboData(this.id);
		const check = SalesStationManager.s_instance.checkUnlockComboCondition(
			this.id
		);
		this.handlerBtn.node.active = false;
		this.title.string = this.comboTbl.name;
		if (check.canUnlock) {
			this.unlocktip.node.active = false;
			this.levelNow.string = data.lv.toString();
			let maxLv = SaleStationBuffHelper.getComboLvLimit();
			const upgradeRequire = CalculateTool.eval(
				this.comboTbl.expRequire.replace("lv", data.lv.toString())
			);
			this.progress.progress = data.lv >= maxLv ? 1 : data.exp / upgradeRequire;
			this.progressStr.string = `${data.exp}/${upgradeRequire}`;
			this.unlockBtn.node.active = !data.isUnlock;
			this.unlockNode.active = !data.isUnlock;
			if (!data.isUnlock) {
				this.coinConsume.string = numToString.s_instance.getNumStringOn10000(
					this.comboTbl.unlockCost[1]
				);
				this.throphyConsume.string = numToString.s_instance.getNumStringOn10000(
					this.comboTbl.unlockCost[3]
				);
			}
		} else {
			this.unlocktip.node.active = true;
			this.unlocktip.string = `gkey_3754:${check.detailmsg.map(str => LanguageTool.setLabelString(str)).join(",")}`;
			this.levelNow.string = "1";
			this.progress.progress = 1;
			this.progressStr.string = "0/0";
			this.unlockBtn.node.active = false;
			this.unlockNode.active = false;
		}
		if (this.comboTbl.formulas.length === 3) {
			//固定套餐看表里的套餐信息
			this.comboTbl.formulas.forEach((itemId, idx) => {
				this.items[idx].node.active = itemId > -1;
				if (itemId > -1) {
					this.items[idx].init(itemId, 1, false);
				}
			});
		} else {
			//自定义
			let formulaIdList: number[];
			if (this.mode === "normal") {
				formulaIdList = data.formulaId;
			} else {
				formulaIdList = this.editData;
			}
			formulaIdList.forEach((itemId, idx) => {
				this.items[idx].node.active = itemId > -1;
				if (itemId > -1) {
					this.items[idx].init(itemId, 1, false);
				} else {
					this.items[idx].node.active = false;
				}
			});
		}
		this.updateDIYComboState();
		let buffStr = SalesStationManager.s_instance.getComboBuffStr(this.id);
		this.buffStr.string = buffStr;
	}
	updateDIYComboState() {
		const data = SalesStationManager.s_instance.getComboData(this.id);
		if (this.comboTbl.formulas.length !== 3 && data.isUnlock) {
			//自定义套餐才可以编辑
			this.editBtn.node.active = this.mode === "normal";
			this.cancelBtn.node.active = this.mode !== "normal";
			this.saveBtn.node.active = this.mode !== "normal";
		} else {
			this.editBtn.node.active = false;
			this.cancelBtn.node.active = false;
			this.saveBtn.node.active = false;
		}
	}
	onItemClick(_: never, data: string) {
		if (this.comboTbl.formulas.length !== 3) {
			//自定义套餐才能点击
			const _data = SalesStationManager.s_instance.getComboData(this.id);
			if (!_data.isUnlock) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.needunlock);
				return;
			}
			if (this.mode === "normal") {
				return;
			}
			if (!isNaN(Number(data))) {
				let index = Number(data);
				WindowHelper.s_instance.openWnd("FormulaSelectedWindow", null, [
					{
						selectedCall: (item: ItemData[]) => {
							this.editData[index] = item[0].id;
							this.refItem();
						},
						mode: "combo",
						combo: { unavailableFormulaList: this.editData },
					},
				]);
			}
		} else {
			this.items[Number(data)].onItemClicked();
		}
	}
	onEditBtnClick() {
		const data = SalesStationManager.s_instance.getComboData(this.id);
		this.editData = [data.formulaId[0], data.formulaId[1], data.formulaId[2]];
		this.mode = "edit";
		this.refItem();
	}
	onCancelBtnClick() {
		this.editData = [-1, -1, -1];
		this.mode = "normal";
		this.refItem();
	}
	onSaveBtnClick() {
		const data = SalesStationManager.s_instance.getComboData(this.id);
		if (this.comboTbl.formulas.length !== 3 && data.isUnlock) {
			//自定义套餐才可以编辑
			if (this.editData.every((id) => id > 0)) {
				let ComboId = SalesStationManager.s_instance.getMatchFixedCombo(
					this.editData
				);
				if (ComboId > 0) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.combotip);
				} else {
					WindowHelper.s_instance.openWnd("CommonConfirm", null, [
						`gkey_5816`,
						() => {
							SalesStationManager.s_instance.setCombo(this.id, this.editData);
							this.editData = [-1, -1, -1];
							this.mode = "normal";
							this.refItem();
						},
						null,
						MultilingualAllCode.Global.common_tip.confirm,
						MultilingualAllCode.Global.common_tip.cancel,
					]);
				}
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.combotip2);
			}
		}
	}
	onHandlerClicked() { }
	onUnlockClicked() {
		SalesStationManager.s_instance.unlockCombo(this.id);
	}
}
