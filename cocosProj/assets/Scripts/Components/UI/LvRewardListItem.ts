import { ItemData } from "../../DataManager/NewBossOrderManager";
import BaseComp from "../../Framework/UI/BaseComp";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LvRewardListItem extends BaseComp {
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Prefab) knapsackListItemPrefab: cc.Prefab = null;
	@property(cc.Node) knapsackListItemNode: cc.Node = null;

	@property(cc.Label) btnTip: cc.Label = null;
	@property(cc.Button) handlerBtn: cc.Button = null;
	private knapsackListItem: KnapsackListItem[] = [];
	public lv: number = 0;
	private handler: Function;
	init(args: {
		lv: number;
		items: ItemData[];
		handlerState: "recved" | "canrecv" | "canntrecv";
		str: string;
		cb?: Function;
	}) {
		this.lv = args.lv;
		this.title.string = args.str;
		this.handler = args.cb;
		this.knapsackListItem.forEach((item) => (item.node.active = false));
		args.items.forEach((item, idx) => {
			if (!this.knapsackListItem[idx]) {
				let nd = cc.instantiate(this.knapsackListItemNode);
				nd.active = true;
				let comp = nd.getComponent(KnapsackListItem);
				this.knapsackListItem[idx] = comp;
				nd.parent = this.content;
			}
			this.knapsackListItem[idx].node.active = true;
			this.knapsackListItem[idx].init(item.id, item.count);
		});
		this.handlerBtn.interactable = args.handlerState === "canrecv";
		this.btnTip.string =
			args.handlerState === "canrecv"
				? MultilingualAllCode.Global.common_tip.recv
				: args.handlerState === "recved"
				? MultilingualAllCode.Global.common_tip.recved
				: MultilingualAllCode.Global.common_tip.uncondition;
	}
	setCheckState(state: boolean) {
		this.knapsackListItem.forEach((item) => {
			item.setCheckState(state);
		});
	}
	onHandlerClick() {
		if (this.handler) {
			this.handler(this.lv);
		}
	}
}
