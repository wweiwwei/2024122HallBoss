import EventName from "../../../Scripts/Config/EventName";
import BanquetManager from "../../../Scripts/DataManager/BanquetManager";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../../Scripts/DataManager/KnapsackManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import GetRewardHelper from "../../../Scripts/Helper/GetRewardHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { BanquetShopTbl } from "../../../Scripts/tblDataManager/BanquetShopTbl";
import Loader from "../../../Scripts/Utils/Loader";
import numToString from "../../../Scripts/Utils/numToString";
import ToastHelper from "../../Helper/ToastHelper";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class BanquetItem extends BaseComp {
	@property(cc.Label) itemName: cc.Label = null;
	@property(cc.Sprite) itemSp: cc.Sprite = null;
	@property(cc.Label) itemCount: cc.Label = null;
	@property(cc.Label) unlockTip: cc.Label = null;
	@property(cc.Sprite) currencySp: cc.Sprite = null;
	@property(cc.Label) priceLabel: cc.Label = null;
	@property(cc.Label) limit: cc.Label = null;
	@property(cc.Button) handlerBtn: cc.Button = null;

	private id: number;
	private GoodId: number = -1;
	private limiteCount: number = -1;
	private tbl: BanquetShopTbl;
	init(chargeId: number) {
		this.id = chargeId;
		this.refItem();
	}
	@message([EventName.refBanquetShop])
	refItem() {
		this.unlockTip.node.active = false;
		this.limit.node.active = false;
		this.handlerBtn.interactable = true;
		const tbl = GameDataManager.s_instance.getConfigPool().getBanquetShopTblById(this.id);
		this.tbl = tbl;
		this.GoodId = this.tbl.Materiai[0];
		const materialName = GetRewardHelper.GetItemName(tbl.Materiai[0]);
		Loader.loadCommonById(tbl.Materiai[0], (img: cc.SpriteFrame) => {
			this.itemSp.spriteFrame = img;
		});
		this.itemName.string = `${materialName}`;
		this.itemCount.string = `X${numToString.s_instance.getNumStringOn10000(
			tbl.Materiai[1]
		)}`;

		if (tbl.ShopType === 0) {
			//普通积分兑换
			Loader.loadCommonById(
				BanquetManager.s_instance.getBanquetConfig().integrationId,
				(img: cc.SpriteFrame) => {
					this.currencySp.spriteFrame = img;
				}
			);
			this.priceLabel.string = `${tbl.Integral}`;
		} else if (tbl.ShopType === 1) {
			//钻石兑换
			Loader.loadCommonById(1, (img: cc.SpriteFrame) => {
				this.currencySp.spriteFrame = img;
			});
			this.priceLabel.string = `${tbl.diamond}`;
		} else if (tbl.ShopType === 2) {
			//条件积分兑换
			Loader.loadCommonById(
				BanquetManager.s_instance.getBanquetConfig().integrationId,
				(img: cc.SpriteFrame) => {
					this.currencySp.spriteFrame = img;
				}
			);
			this.unlockTip.node.active = true;
			this.unlockTip.string = LanguageTool.paramAppend('gkey_3961', [`${tbl.Unlock}`])
			this.priceLabel.string = `${tbl.Integral}`;
			let integration = BanquetManager.s_instance.getintegrationCount();
			this.handlerBtn.interactable = integration >= tbl.Unlock;
			this.unlockTip.node.color =
				integration >= tbl.Unlock ? cc.Color.GREEN : cc.Color.RED;
		} else if (tbl.ShopType === 3) {
			//粉钻兑换
			Loader.loadCommonById(30079, (img: cc.SpriteFrame) => {
				this.currencySp.spriteFrame = img;
			});
			this.priceLabel.string = `${tbl.pinkDiamond}`;
		}
		if (tbl.Limit > 0) {
			this.limit.node.active = true;
			let count = BanquetManager.s_instance.getShopChargeCount(tbl.id);
			this.limit.string = LanguageTool.paramAppend('gkey_5176', [`${tbl.Limit - count}`, `${tbl.Limit}`]);
			this.limiteCount = tbl.Limit - count;
			if (count >= tbl.Limit) {
				this.handlerBtn.interactable = false;
			}
		}
	}
	@CLICKLOCK(1)
	handleBuy() {
		if (this.limiteCount > 5) {
			WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
				1,
				this.limiteCount,
				(number: number) => {
					this.chargeItem(number);
				},
				MultilingualAllCode.Global.common_tip.mul_select,
			]);
		} else {
			this.chargeItem(1);
		}
	}
	chargeItem(count: number) {
		if (!BanquetManager.s_instance.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		if (this.tbl.ShopType === 3 && !BanquetManager.s_instance.isOpenTask()) {//粉钻商城不能在活动结束后买东西
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		if (this.tbl.ShopType === 3 && this.tbl.pinkDiamond * count > KnapsackManager.s_instance.getGoodsById(30079)) {
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				`gkey_5778`,
				() => {
					WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
						{ shopType: "normal", defaultPage: 2 },
					]);
				},
				null,
				MultilingualAllCode.Global.common_tip.confirm,
				MultilingualAllCode.Global.common_tip.cancel,
			]);
		} else {
			BanquetManager.s_instance.chargeItem(this.id, count);
		}
	}
	showDetail() {
		const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId);
		if (materialTbl && materialTbl.Type === 1001 && !WindowHelper.s_instance.isOpen(WindowName.Congratulation)) {
			const items = ItemDataHelper.formatItemsFromList(
				materialTbl.SelectableReward
			);
			WindowHelper.s_instance.openWnd("SelectableChestWindow", null, [
				{
					title: materialTbl.Name,
					items: items,
					countLimit: -1,
					cb: (selectedIndex: number, count: number) => { },
				},
			]);
			return;
		}

		if (this.GoodId < 10 || GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId) ||
			GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(this.GoodId) ||
			GameDataManager.s_instance.getConfigPool().getStatueItemTblById(this.GoodId)) {
			WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId]);
		}
	}
}
