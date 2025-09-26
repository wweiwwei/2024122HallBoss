import EmployeeItem from "../../Scripts/Components/UI/EmployeeItem";
import CardPoolManager from "../../Scripts/DataManager/CardPoolManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/FragSelectedWindow")
export default class FragSelectedWindow extends BaseWindow {
	@property(cc.Prefab) EmployeeItemPrefab: cc.Prefab = null;
	@property(EmployeeItem) EmployeeItem: EmployeeItem = null;
	@property(cc.Node) content: cc.Node = null;

	@property(cc.Label) tipsLabel: cc.Label = null
	private EmployeeListItems: EmployeeItem[] = [];
	private curSelectedId = -1;
	private onTouchItemKey: string = ""

	onShown(args?: any[]) {
		if (args && args[0])
			this.onTouchItemKey = args[0]
		let selected = null
		let infos = null
		if (this.onTouchItemKey == "ss") {
			this.tipsLabel.string = "gkey_4185"
			selected = CardPoolManager.s_instance.getSS_FragSelected();
			// let tmpInfos = CardPoolManager.s_instance.getSS_FragWeightInfo()
			// infos = tmpInfos.filter((data) => {
			// 	return data.employeeId !== 14035 && data.employeeId !== 14021 && data.employeeId !== 14026
			// });
			infos = CardPoolManager.s_instance.getSS_FragWeightInfo()
		}
		else if (this.onTouchItemKey == "s1") {
			this.tipsLabel.string = "gkey_5900"
			selected = CardPoolManager.s_instance.getS_FragSelected1();
			infos = CardPoolManager.s_instance.getS_FragWeightInfo();
		}
		else if (this.onTouchItemKey == "s2") {
			this.tipsLabel.string = "gkey_5900"
			selected = CardPoolManager.s_instance.getS_FragSelected2();
			infos = CardPoolManager.s_instance.getS_FragWeightInfo();
		}

		if (infos.some((item) => item.employeeId === selected)) {
			this.curSelectedId = selected;
		} else {
			this.curSelectedId = infos[0].employeeId;
		}
		this.ref();
	}
	ref() {
		let infos = null
		if (this.onTouchItemKey == "ss") {
			infos = CardPoolManager.s_instance.getSS_FragWeightInfo()
		}

		else if (this.onTouchItemKey == "s1" || this.onTouchItemKey == "s2") {
			infos = CardPoolManager.s_instance.getS_FragWeightInfo();
		}
		this.EmployeeListItems.forEach((item, idx) => {
			item.node.active = false;
		});
		infos.forEach((info, idx) => {
			if (!this.EmployeeListItems[idx]) {
				let item = cc.instantiate(this.EmployeeItemPrefab);
				item.parent = this.content;
				this.EmployeeListItems[idx] = item.getComponent(EmployeeItem);
				this.EmployeeListItems[idx].setClickCallBack(
					this.onItemClick.bind(this)
				);
			}
			let tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(info.employeeId);
			this.EmployeeListItems[idx].setData(tbl);
			this.EmployeeListItems[idx].setCheckNode(this.curSelectedId === tbl.id);
			this.EmployeeListItems[idx].node.active = true;
		});
		let _tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.curSelectedId);
		this.EmployeeItem.setData(_tbl);
	}
	onItemClick(employerId: number) {
		this.curSelectedId = employerId;
		this.ref();
	}
	onHide() { }
	onHandler() {
		if (this.onTouchItemKey == "ss") {
			if (CardPoolManager.s_instance.setSS_FragSelected(this.curSelectedId)) {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.set_succ);
				this.onCloseBtnClicked(null, "FragSelectedWindow");
			}
			else {
				ToastHelper.showTip(MultilingualAllCode.Global.common_tip.set_fail);
			}
		}
		else if (CardPoolManager.s_instance.setS_FragSelected(this.curSelectedId, this.onTouchItemKey)) {
			this.onCloseBtnClicked(null, "FragSelectedWindow");
		}
	}
}
