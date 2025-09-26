import CatVendorMandager from "../../../DataManager/CatVendorMandager";
import ExchangeTaskManager from "../../../DataManager/ExchangeTaskManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import GetRewardHelper from "../../../Helper/GetRewardHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/Common/ExchangeListItem")
export default class ExchangeListItem extends BaseComp {
	@property(cc.Prefab) rewardItemPrefab: cc.Prefab = null;
	@property(cc.Node) rewardContainer: cc.Node = null;
	@property(cc.Label) remainTimeLabel: cc.Label = null;
	@property(cc.Label) titleLabel: cc.Label = null;
	@property(cc.Label) btnLabel: cc.Label = null;

	@property(cc.Label) count: cc.Label = null;
	@property(cc.Sprite) iconSp: cc.Sprite = null;
	@property(cc.Button) recvBtn: cc.Button = null;
	@property(cc.Node) chargeItem: cc.Node = null;
	private id: number;
	private GoodId: number;
	private itemType: "charge" | "shop";//粉钻兑换或者普通兑换
	private _itemType: "Exchange" | "CatVendor";//粉钻兑换或者普通兑换
	init(id: number, it: "charge" | "shop", _itemType: "Exchange" | "CatVendor" = "Exchange") {
		this.id = id;
		this.node.active = true;
		this.itemType = it;
		this._itemType = _itemType;
		this.updateShop()
	}
	updateShop() {
		let tbl = GameDataManager.s_instance.getConfigPool().getExchangeShopTblById(this.id) ||
			GameDataManager.s_instance.getConfigPool().getCatVendorShopTblById(this.id)
		const rewardList = GetRewardHelper.getRewardListByList(tbl.Materiai);
		this.rewardContainer.removeAllChildren();
		rewardList.forEach((reward) => {
			const node = cc.instantiate(this.rewardItemPrefab);
			node.getComponent(KnapsackListItem).init(reward.id, reward.count, false);
			this.rewardContainer.addChild(node);
		});
		this.btnLabel.string = MultilingualAllCode.Global.common_tip.recv;
		this.count.string = numToString.s_instance.getNumStringOn10000(tbl.Cost[1])
		this.GoodId = tbl.Cost[0]
		Loader.loadCommonById(tbl.Cost[0], (img: cc.SpriteFrame) => {
			this.iconSp.spriteFrame = img;
		});
		this.chargeItem.active = true;
		this.recvBtn.interactable = true
		this.titleLabel.node.active = true
		if (tbl.Limit === -1) {
			this.titleLabel.string = tbl.Title
		} else {
			let ct = null;
			if (this._itemType == "Exchange") {
				ct = ExchangeTaskManager.s_instance.getChargeCount(this.id);
			} else if (this._itemType == "CatVendor") {
				ct = CatVendorMandager.s_instance.getChargeCount(this.id);
			}
			this.titleLabel.string = tbl.Title + `(${tbl.Limit - ct}/${tbl.Limit})`
			this.recvBtn.interactable = tbl.Limit > ct
			if (tbl.Limit <= ct) {
				this.btnLabel.string = MultilingualAllCode.Global.common_tip.recved;
			}
		}
	}
	@CLICKLOCK(0.2)
	onGetRewardClicked() {
		if (this._itemType == "Exchange") {
			ExchangeTaskManager.s_instance.exchangeItem(this.id, 1, true)
		} else if (this._itemType == "CatVendor") {
			CatVendorMandager.s_instance.catVendorItem(this.id, 1, true)
		}
	}
	onItemClicked() {
		if ((this.GoodId < 10 || GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId))) {
			WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId]);
		}
	}
}
