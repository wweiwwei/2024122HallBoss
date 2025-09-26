import LvRewardListItem from "../../Scripts/Components/UI/LvRewardListItem";
import RankRewardListItem from "../../Scripts/Components/UI/RankRewardListItem";
import EventName from "../../Scripts/Config/EventName";
import BanquetManager from "../../Scripts/DataManager/BanquetManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RankRewardWindow ")
export default class RankRewardWindow extends BaseWindow {
	@property(cc.Prefab) LvRewardItemPrefab: cc.Prefab = null;
	@property(cc.Prefab) RankRewardItemPrefab: cc.Prefab = null;
	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Node) rankRwdTitle: cc.Node = null;
	@property(cc.Node) lvRwdTitle: cc.Node = null;
	private compListLv: LvRewardListItem[] = [];
	private compListRank: RankRewardListItem[] = [];
	private scrollOptimizer: ScrollOptimizer;
	private showType: "LvReward" | "RankReward";
	onShown(args: [options: { showType: "LvReward" | "RankReward" }]) {
		this.showType = args[0].showType;
		this.rankRwdTitle.active = this.showType === "RankReward";
		this.lvRwdTitle.active = this.showType === "LvReward";
		if (args[0].showType === "LvReward") {
			this.showLvReward();
			this.title.string = LanguageTool.setLabelString('gkey_4514');
		} else if (args[0].showType === "RankReward") {
			this.showRankReward();
			this.title.string = LanguageTool.setLabelString('gkey_3882');
		} else {
			let exhausted: never = args[0].showType;
		}
	}
	showLvReward() {
		this.refLvRewardItem();
	}
	@message([EventName.refBanquetLvRewardState])
	refLvRewardItem() {
		let curLv = BanquetManager.s_instance.getBanquetLvInfo().Lv;
		let recved = BanquetManager.s_instance.getLvRewardRecved();
		const tbls = BanquetManager.s_instance.banquetLvRewardTbls;
		this.compListLv.forEach((comp) => (comp.node.active = false));
		tbls.forEach((tbl, idx) => {
			if (!this.compListLv[idx]) {
				let nd = cc.instantiate(this.LvRewardItemPrefab);
				nd.parent = this.content;
				this.compListLv[idx] = nd.getComponent(LvRewardListItem);
			}
			this.compListLv[idx].node.active = true;
			let item = GetRewardHelper.getRewardListByList(tbl.Reward);
			let state =
				tbl.Lv <= curLv
					? recved.includes(tbl.Lv)
						? "recved"
						: "canrecv"
					: "canntrecv";
			this.compListLv[idx].init({
				lv: tbl.Lv,
				items: item,
				handlerState: state as any,
				str: `Lv.${tbl.Lv}`,
				cb: this.onLvHandlerClick.bind(this),
			});
		});
		if (!this.scrollOptimizer) {
			this.scrollOptimizer = new ScrollOptimizer(this.scrollView.node);
		}
	}
	onLvHandlerClick(lv: number) {
		BanquetManager.s_instance.recvLvReward(lv);
	}
	showRankReward() {
		this.refRankRewardItem();
	}
	refRankRewardItem() {
		const tbls = BanquetManager.s_instance.banquetRankRewardTbls;
		this.compListRank.forEach((comp) => (comp.node.active = false));
		tbls.forEach((tbl, idx) => {
			if (!this.compListRank[idx]) {
				let nd = cc.instantiate(this.RankRewardItemPrefab);
				nd.parent = this.content;
				this.compListRank[idx] = nd.getComponent(RankRewardListItem);
			}
			this.compListRank[idx].node.active = true;
			let item = GetRewardHelper.getRewardListByList(tbl.Reward);
			this.compListRank[idx].init({
				rank: [tbl.Point[0], tbl.Point[1]],
				items: item,
			});
		});
		if (!this.scrollOptimizer) {
			this.scrollOptimizer = new ScrollOptimizer(this.scrollView.node);
		}
	}
	onHide() { }
	initOnLoad(): void { }
}
