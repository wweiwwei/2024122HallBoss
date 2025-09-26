import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";
import CommonSelectItem from "./CommonSelectItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonSelectableRewardWindow extends BaseWindow {
	@property(cc.Node)
	rewardContainer: cc.Node = null;

	@property(cc.Prefab)
	selectPrefab: cc.Prefab = null;

	@property(cc.Label)
	selectLimitLabel: cc.Label = null;

	@property(cc.Button)
	confirmBtn: cc.Button = null;

	private selected: number[] = [];
	private cb: (selectedIndex: number[]) => void;
	private selectLimit = 1;

	private itemList: CommonSelectItem[] = [];

	onShown(args: [CommonSelectableRewardData]) {
		const items = args[0].items;
		const selectLimit = args[0].selectLimit;
		const cb = args[0].cb;
		const onlyPreview = args[0].onlyPreview;
		this.confirmBtn.interactable = !onlyPreview;

		this.selectLimit = selectLimit;
		this.cb = cb;
		this.selectLimitLabel.string = LanguageTool.paramAppend("gkey_4033", [selectLimit.toString()]);
		items.forEach((data, i) => {
			const itemNode = cc.instantiate(this.selectPrefab);
			this.rewardContainer.addChild(itemNode);
			const comp = itemNode.getComponent(CommonSelectItem);
			this.itemList.push(comp);
			comp.setData(
				data,
				() => {
					if (this.selectLimit === 1) {
						this.itemList.forEach((item) => (item.selectedNode.active = false));
						this.selected = [i];
						return true;
					} else {
						if (this.selected.indexOf(i) > -1) {
							this.selected = this.selected.filter((s) => s !== i);
							return false;
						} else {
							if (this.selected.length >= this.selectLimit) {
								ToastHelper.showTip(
									MultilingualAllCode.Global.toasttip.selecttip
								);
								return false;
							} else {
								this.selected.push(i);
								return true;
							}
						}
					}
				},
				onlyPreview
			);
		});
	}

	onHide() { }

	@CLICKLOCK(0.5, false)
	handleConfirm() {
		if (this.selected.length !== this.selectLimit) {
			ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text11, [this.selectLimit.toString()]));
			return;
		}
		this.cb(this.selected);
		WindowHelper.s_instance.closeWnd(WindowName.CommonSelectableReward);
	}
}

export type CommonSelectableRewardData = {
	items: ItemData[];
	selectLimit: number;
	cb: (selectedIndex: number[]) => void;
	onlyPreview: boolean;
};
