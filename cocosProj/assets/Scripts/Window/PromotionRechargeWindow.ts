import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";
import GameActivity from "../Config/GameActivity";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/PromotionRechargeWindow")
export default class PromotionRechargeWindow extends BaseWindow {
	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Node) title1: cc.Node = null;
	@property(cc.Node) title2: cc.Node = null;
	@property(cc.Node) itemclone: cc.Node = null;
	@property(cc.Label) time: cc.Label = null;
	@property(cc.Label) originPrice: cc.Label = null;
	@property(cc.Label) nowPrice: cc.Label = null;
	@property(cc.Button) chargeBtn: cc.Button = null;

	private promotionItem: {
		id: number;
		startTime: number;
		endTime: number;
	} = null;

	onShown(args?: any[]) {
		this.updateCurPromotion();
	}
	@message(EventName.refPromotionRecharge)
	updateCurPromotion() {
		let PromotionRecharge = PlayerManager.s_instance.getPromotionRecharge();
		let promotionItems = GameActivity.PromotionRecharge.filter((item) => {
			let now = GameDataManager.s_instance.getDateNow();
			return (
				now >= item.startTime &&
				now <= item.endTime &&
				PromotionRecharge.indexOf(item.id) === -1
			);
		});

		if (promotionItems.length === 1) {
			this.promotionItem = promotionItems[0];
			this.title1.active = this.promotionItem.id === 2105; //charge表id
			this.title2.active = this.promotionItem.id === 2106;
			this.content.removeAllChildren();
			let tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(this.promotionItem.id);
			let items = GetRewardHelper.getRewardListByList(tbl.Material);

			items.forEach((item) => {
				let node = cc.instantiate(this.itemclone);
				let itemTbl = GameDataManager.s_instance
					.getConfigPool()
					.getMaterialTblById(item.id);
				node
					.getChildByName("name")
					.getComponent(cc.Label).string = `${itemTbl.Name}`;
				node
					.getChildByName("count")
					.getComponent(cc.Label).string = `x${item.count}`;

				Loader.loadMaterialImgById(item.id, (img: cc.SpriteFrame) => {
					node.getChildByName("img_item").getComponent(cc.Sprite).spriteFrame =
						img;
				});

				node.active = true;
				node.parent = this.content;
			});
			this.unschedule(this.updateTime);
			this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER, 0);
			this.originPrice.string = `${LanguageTool.getCurrencyUnit()}${tbl.originPrice}`;
			this.nowPrice.string = tbl.PriceLabel;
		} else {
			this.onHide();
		}

		
	}
	updateTime() {
		let now = GameDataManager.s_instance.getDateNow();
		if (now < this.promotionItem.endTime) {
			this.time.string = `${MultilingualAllCode.EmailListItem.text1} ??value1==${DateTool.formatToDDHHMM(
				this.promotionItem.endTime - now
			)}`;
		} else {
			this.updateCurPromotion();
		}
	}
	onHide() {
		this.onCloseBtnClicked(null, "PromotionRechargeWindow");
	}
	onChargeBtnclick() {
		PlayerManager.s_instance.PromotionRecharge(this.promotionItem.id);
	}
}
