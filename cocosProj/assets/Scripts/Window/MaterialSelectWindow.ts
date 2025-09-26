import KnapsackSelectedListItem from "../../Scripts/Components/UI/Knapsack/KnapsackSelectedListItem";
import { ItemData } from "../../Scripts/DataManager/NewBossOrderManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MaterialSelectWindow")
export default class MaterialSelectWindow extends BaseWindow {
	@property(cc.Prefab) ItemPrefab: cc.Prefab = null;

	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Label) title: cc.Label = null;

	private items: ItemData[] = [];
	private curSelectedId: number = -1;
	private select_call: (id: number) => void = null;
	private compList: KnapsackSelectedListItem[] = [];
	public closeArgs: any;
	onShown(
		args?: [
			{ items: ItemData[]; select_call: (id: number) => void; title?: string }
		]
	) {
		let [{ items, select_call, title }] = args;
		this.items = items;
		this.select_call = select_call;
		this.items.forEach((item) => {
			const itemNode = cc.instantiate(this.ItemPrefab);
			const comp = itemNode.getComponent(KnapsackSelectedListItem);
			comp.initEx({
				id: item.id,
				count: item.count,
				item_call: (id) => {
					this.curSelectedId = id;
					this.refItem();
				},
			});
			this.compList.push(comp);
			this.content.addChild(itemNode);
		});
		if (title) {
			this.title.string = title;
		}
	}
	refItem() {
		this.compList.forEach((comp) => {
			comp.setSelectedOrder(comp.GoodId === this.curSelectedId);
		});
	}
	onSelectedClick() {
		if (this.select_call && this.curSelectedId > -1) {
			this.select_call(this.curSelectedId);
			this.closeArgs = "选中材料";
			WindowHelper.s_instance.closeWnd(WindowName.MaterialSelectWindow);
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectmat);
		}
	}
	onHide() {}

	initOnLoad(): void {}
}
