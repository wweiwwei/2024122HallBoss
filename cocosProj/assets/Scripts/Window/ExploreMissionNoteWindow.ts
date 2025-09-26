import DemandItem from "../../Scripts/Components/UI/Make/DemandItem";
import EventName from "../../Scripts/Config/EventName";
import ExploreManager from "../../Scripts/DataManager/ExploreManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { EventTbl } from "../../Scripts/tblDataManager/EventTbl";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ExploreMissionNote")
export default class ExploreMissionNoteWindow extends BaseWindow {
	@property(cc.Label)
	descLbl: cc.Label = null;

	@property(cc.Node)
	demandContainer: cc.Node = null;

	@property(cc.Prefab)
	demandItem: cc.Prefab = null;

	@property(cc.Button)
	payBtn: cc.Button = null;

	private index: number;
	private tbl: EventTbl;
	private successFunc: Function;
	private abandonFunc: Function;
	private list: Array<DemandItem> = [];
	private submitState: string = "";
	onShown(args?: any[]) {
		this.submitState = MultilingualAllCode.ExploreMissionNoteWindow.text1;
		this.index = args[0];
		this.tbl = args[1];
		this.successFunc = args[2];
		this.abandonFunc = args[3];

		this.descLbl.string = `${this.tbl.Description}`;
		this.list = [];
		let demand = ExploreManager.s_instance.getDemandByEventId(
			this.index,
			this.tbl.id
		);
		let node = cc.instantiate(this.demandItem);
		node.getComponent(DemandItem).init(demand.demandId, demand.count);
		this.demandContainer.addChild(node);
		this.list.push(node.getComponent(DemandItem));

		this.submitState = this.list.every((item) => item.isSatisfy())
			? MultilingualAllCode.ExploreMissionNoteWindow.text1
			: MultilingualAllCode.ExploreMissionNoteWindow.text2;
		this.payBtn.node.children[0].getComponent(cc.Label).string = this.submitState;
	}

	onHide() { }
	@CLICKLOCK(0.5, false)
	onPayBtnClicked() {
		if (this.list.every((item) => item.isSatisfy())) {
			for (let i = 0; i < this.tbl.Demand.length; i += 2) {
				KnapsackManager.s_instance.subGoods(
					this.tbl.Demand[i],
					this.tbl.Demand[i + 1]
				);
			}
			if (this.successFunc) this.successFunc();
			WindowHelper.s_instance.closeWnd(WindowName.ExploreMissionNote);
		} else {
			// ToastHelper.showTip(GameDef.ToastTips_1);
			WindowHelper.s_instance.closeAllWnd();
			Dispatcher.dispatchEvent(EventName.openMakeWnd);
		}
	}

	onAbandonClicked() {
		if (this.abandonFunc) this.abandonFunc();
		WindowHelper.s_instance.closeWnd(WindowName.ExploreMissionNote);
	}
}
