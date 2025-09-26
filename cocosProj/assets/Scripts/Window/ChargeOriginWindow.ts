import ChargeDiamondItem from "../../Scripts/Components/UI/Charge/ChargeDiamondItem";
import ChargeGiftItem from "../../Scripts/Components/UI/Charge/ChargeGiftItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import BanquetManager from "../../Scripts/DataManager/BanquetManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ReShopHelper from "../../Scripts/Helper/ReShopHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import { BanquetShopTbl } from "../../Scripts/tblDataManager/BanquetShopTbl";
import BanquetItem from "./Charge/BanquetItem";
import PinkDiamondItem from "./Charge/PinkDiamondItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ChargeOriginWindow")
export default class ChargeOriginWindow extends BaseWindow {
	@property(cc.Node) scrollNode: cc.Node = null;
	@property(cc.Node) contentNode: cc.Node = null;
	@property(cc.Prefab) ChargeGiftItemPrefab: cc.Prefab = null;
	@property(cc.Prefab) ChargeDiamondItemPrefab: cc.Prefab = null;
	@property(cc.Node) recoverOrderNode: cc.Node = null;
	@property([cc.Toggle]) toggles: cc.Toggle[] = [];
	@property(cc.Node) bgContainer: cc.Node = null;
	@property(cc.Node) itemContainer: cc.Node = null;
	@property(cc.Prefab) pinkDiamondItem: cc.Prefab = null;
	@property(cc.Prefab) BanquetItem: cc.Prefab = null;
	@property(cc.Node) newScroll: cc.Node = null;
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Node) decorator: cc.Node = null;
	@property(cc.Node) currency: cc.Node = null;
	@property([cc.Label]) currencyLabel: cc.Label[] = [];
	@property(cc.Node) tips: cc.Node = null;
	private nowPage: number = -1;
	private chargeType: "normal" | "banquet";
	private shoptypeMap = { normal: [0, 1, 2], banquet: [3, 4, 5] };
	onShown(
		args?: [options: { shopType: "normal" | "banquet"; defaultPage?: number }]
	) {
		this.chargeType = args[0].shopType;
		let nowPage = args[0]?.defaultPage;
		this.toggles.forEach((t, idx) => {
			if (this.shoptypeMap[this.chargeType].includes(idx)) {
				t.node.active = true;
				t.isChecked = false;
			} else {
				t.node.active = false;
			}
		});
		if (args[0].shopType === "banquet") {
			args[0].defaultPage = nowPage || 3;
			this.title.string = "gkey_5826";
			this.ShowBanquet(args);
		} else if (args[0].shopType === "normal") {
			args[0].defaultPage = nowPage || 0;
			this.title.string = "gkey_3973";
			this.ShowNormal(args);
		} else {
			let exhausted: never = args[0].shopType;
		}
		this.decorator.active = args[0].shopType === "banquet";
		this.currency.active = args[0].shopType === "banquet";
	}
	ShowBanquet(args?: [options: { shopType: string; defaultPage?: number }]) {
		this.recoverOrderNode.active = false;
		this.onToggleEvent(this.toggles[args[0].defaultPage], args[0].defaultPage);
	}
	showBanquetShopList(page: number) {
		let ChargeTbls: BanquetShopTbl[] = [];
		if (page === 3) {
			ChargeTbls = BanquetManager.s_instance.banquetShopTbls.filter(
				(tbl) => tbl.ShopType === 0
			);
		} else if (page === 4) {
			ChargeTbls = BanquetManager.s_instance.banquetShopTbls.filter(
				(tbl) => tbl.ShopType === 2
			);
		} else if (page === 5) {
			ChargeTbls = BanquetManager.s_instance.banquetShopTbls.filter(
				(tbl) => tbl.ShopType === 1
			);
		}
		const row = Math.ceil(ChargeTbls.length / 3);
		this.bgContainer.children.forEach(
			(node, index) => (node.active = index < row)
		);
		ChargeTbls.forEach((tbl) => {
			const item = cc.instantiate(this.BanquetItem);
			item.getComponent(BanquetItem).init(tbl.id);
			this.itemContainer.addChild(item);
		});
		this.refCurrencyCount();
	}
	@message([EventName.refBanquetShop])
	refCurrencyCount() {
		this.currencyLabel[0].string = `${KnapsackManager.s_instance.getGoodsById(
			1
		)}`;
		this.currencyLabel[1].string = `${KnapsackManager.s_instance.getGoodsById(
			BanquetManager.s_instance.getBanquetConfig().integrationId
		)}`;
	}
	ShowNormal(args?: [options: { shopType: string; defaultPage?: number }]) {
		SDKManager.s_instance.chargeConfirm(false, false);
		// 初始化
		this.recoverOrderNode.active = GameDef.SystemInclude.ChargeRecover;
		const reshopIds = ReShopHelper.s_instance.getCurrentPackageId();
		reshopIds.forEach((id) => {
			const page = GameDef.ReShopPackageInfo[id].toggleIndex;
			this.toggles[page].node.active = true;
		});

		this.onToggleEvent(this.toggles[args[0].defaultPage], args[0].defaultPage);
		if (cc.sys.os == cc.sys.OS_IOS) {
			// IOS 关闭恢复订单接口
			this.recoverOrderNode.active = false;
		}
		Dispatcher.dispatchEvent(EventName.startFreeDiamondTimechek, [false]);
	}
	onHide() { }

	getList(i) {
		return [(i + 1) * 3 - 3, (i + 1) * 3 - 2, (i + 1) * 3 - 1];
	}

	//钻石列表
	showDiamondList() {
		const diamondChargeTbls = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.Type === 2);
		let length = 2 + diamondChargeTbls.length;
		for (let i = 0; i < this.getLengthByNum(length); i++) {
			let item = cc.instantiate(this.ChargeDiamondItemPrefab);
			item.getComponent(ChargeDiamondItem).init(this.getList(i));
			this.contentNode.addChild(item);
		}
	}

	// 粉钻列表
	showPinkDiamondList() {
		// const pinkDiamondChargeTbls = PlayerManager.s_instance
		// 	.getDiamondChargeTbl()
		// 	.filter((tbl) => tbl.Type === 120);

		const pinkDiamondChargeTbls = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => {
				if (tbl.Type === 120 && tbl.id != 2278)
					return tbl
			}
			);

		const row = Math.ceil(pinkDiamondChargeTbls.length / 3);
		this.bgContainer.children.forEach(
			(node, index) => (node.active = index < row)
		);
		pinkDiamondChargeTbls.sort((a, b) => { return a.Price - b.Price })
		pinkDiamondChargeTbls.forEach((tbl) => {
			const item = cc.instantiate(this.pinkDiamondItem);
			item.getComponent(PinkDiamondItem).init(tbl.id);
			this.itemContainer.addChild(item);
		});
	}

	getLengthByNum(ItemCount) {
		let length = 0;
		let val = ItemCount / 3;
		if (val > 0 && ItemCount % 3 == 0) {
			length = val;
		}
		if (val == 0 && ItemCount % 3 > 0) {
			length = 1;
		}
		if (val > 0 && ItemCount % 3 > 0) {
			length = val + 1;
			return length - 1;
		}
		return length;
	}

	//礼包列表
	showGiftList() {
		const giftChargeTbls = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.Type === 4 && tbl.id >= 2011 && tbl.id <= 2014);
		for (let i = 0; i < giftChargeTbls.length; i++) {
			let item = cc.instantiate(this.ChargeGiftItemPrefab);
			item.getComponent(ChargeGiftItem).init(i);
			this.contentNode.addChild(item);
		}
	}

	/**
	 * Toggle回调方法
	 * @param e 返回点击节点
	 * @param c 返回点击参数（0 钻石 1礼包）
	 * @returns
	 */
	onToggleEvent(toggle: cc.Toggle, data): void {
		if (!this.shoptypeMap[this.chargeType].includes(Number(data))) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.shoptypeunknow);
			return;
		}
		if (Number(data) == this.nowPage) {
			return;
		}

		this.nowPage = Number(data);
		this.toggles[this.nowPage].isChecked = true;
		this.contentNode.removeAllChildren();
		this.itemContainer.removeAllChildren();
		this.newScroll.active = false;
		this.tips.active = false
		if (this.nowPage == 0) {
			//打开钻石
			this.showDiamondList();
		} else if (this.nowPage == 1) {
			// 打开礼包
			this.showGiftList();
		} else if (this.nowPage == 2) {
			this.tips.active = true
			this.newScroll.active = true;
			this.showPinkDiamondList();
		} else if (this.nowPage == 3 || this.nowPage == 4 || this.nowPage == 5) {
			this.newScroll.active = true;
			this.showBanquetShopList(this.nowPage);
		}
	}

	@CLICKLOCK(5)
	onRecoverClick() {
		// if (SDKManager.s_instance._platform == PLATFORM.HARD_Android) {
		//     ToastHelper.showTip("此功能正在开发中...");
		//     return;
		// }
		SDKManager.s_instance.chargeConfirm(false);
	}
}
