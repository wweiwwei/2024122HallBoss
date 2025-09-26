import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";
import SelectableChestItem from "./SelectableChestItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SelectableChestWindow extends BaseWindow {
	@property(cc.Node) rewardContainer: cc.Node = null;
	@property(cc.Prefab) selectPrefab: cc.Prefab = null;
	@property(cc.EditBox) editBox: cc.EditBox = null;
	@property(cc.Button) confirmBtn: cc.Button = null;
	@property([cc.Button]) handlerBtns: cc.Button[] = [];
	@property(cc.Label)
	title: cc.Label = null;

	private data: SelectableRewardData;

	private itemList: SelectableChestItem[] = [];
	private selected: number = -1;
	private count: number = 1;
	private onlyShow = false;
	onShown(args: [SelectableRewardData]) {
		this.data = args[0];
		this.title.string = this.data.title;
		this.confirmBtn.interactable = this.data.countLimit > 0;
		this.data.items.forEach((data, i) => {
			const itemNode = cc.instantiate(this.selectPrefab);
			this.rewardContainer.addChild(itemNode);
			const comp = itemNode.getComponent(SelectableChestItem);
			this.itemList.push(comp);
			comp.setData(data, () => {
				this.itemList.forEach((item) => (item.selectedNode.active = false));
				this.selected = i;
				return true;
			});
		});
		this.editBox.string = this.count.toString();
		if (args[0].onlyShow) {
			this.onlyShow = args[0].onlyShow
			this.handlerBtns.forEach(btn => btn.interactable = false)
		}
		// this.editBox.on(cc.Event.E)
	}

	onHide() { }

	handleAddCount() {
		if (this.onlyShow) return;
		this.count += 1;
		if (this.count > this.data.countLimit) this.count = this.data.countLimit;
		this.editBox.string = this.count.toString();
	}

	handleSubCount() {
		if (this.onlyShow) return;
		this.count -= 1;
		if (this.count < 1) this.count = 1;
		this.editBox.string = this.count.toString();
	}

	handleMinCount() {
		if (this.onlyShow) return;
		this.count = 1;
		this.editBox.string = this.count.toString();
	}

	handleMaxCount() {
		if (this.onlyShow) return;
		this.count = this.data.countLimit;
		this.editBox.string = this.count.toString();
	}

	handleEditChange() {
		const count = Number(this.editBox.string);
		if (count >= 1 && count <= this.data.countLimit) {
			this.count = Math.floor(count);
		} else if (count < 1) {
			this.count = 1;
		} else if (count > this.data.countLimit) {
			this.count = this.data.countLimit;
		}
		this.editBox.string = this.count.toString();
	}

	@CLICKLOCK(0.5, false)
	handleConfirm() {
		if (this.onlyShow) { return };
		if (this.count > 0 && this.count <= this.data.countLimit) {
			this.count = Math.floor(this.count);
			if (this.selected < 0) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectreward);
				return;
			}
			this.data.cb(this.selected, this.count);
			WindowHelper.s_instance.closeWnd(WindowName.SelectableChestWindow);
		}
	}

	@CLICKLOCK(0.5, false)
	handleCancel() {
		WindowHelper.s_instance.closeWnd(WindowName.SelectableChestWindow);
	}
}

export type SelectableRewardData = {
	title: string;
	items: ItemData[];
	countLimit: number;
	cb: (selectedIndex: number, count: number) => void;
	onlyShow?: boolean;//只作展示，不可使用
};
