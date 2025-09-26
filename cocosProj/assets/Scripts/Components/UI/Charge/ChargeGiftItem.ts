import EventName from "../../../Config/EventName";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

const ColorArr = ["#79D442", "#41BDFE", "#E984F4", "#F5F142"];

@ccclass
export default class ChargeGiftItem extends BaseComp {
	private _index: number = 0;

	init(index: number) {
		this._index = index;
		this.refCharge();
	}

	@message(EventName.refcharge)
	refCharge() {
		let index = this._index;
		const giftChargeTbls = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter(
				(tbl) =>
					tbl.Type === 4 &&
					((tbl.id >= 2011 && tbl.id <= 2014) ||
						(tbl.id >= 2069 && tbl.id <= 2077))
			);
		const shopGiftArr = PlayerManager.s_instance.shopGiftArr;
		// 初始化礼物数据

		const tb2 = giftChargeTbls[index];
		const topLabel = this.node
			.getChildByName("Label")
			.getChildByName("topLabel")
			.getComponent(cc.Label); // 每日限购
		topLabel.string = LanguageTool.paramAppend(MultilingualAllCode.ChargeGiftItem.text1, ['999', '999']);
		if (shopGiftArr.length > 0) {
			shopGiftArr.forEach((_s) => {
				if (_s[0] == tb2.id) {
					// if (_s[1] > 3) {
					// 	_s[1] = 3;
					// }
					topLabel.string = LanguageTool.paramAppend(MultilingualAllCode.ChargeGiftItem.text1, [`${999 - _s[1]}`, `${999}`]);
				}
			});
		}

		const disLabel = this.node
			.getChildByName("Label")
			.getChildByName("txt")
			.getComponent(cc.Label); // 折扣
		// disLabel.string = tb2.Price / tb2.originPrice * 10 + MultilingualAllCode.Global.common_tip.text_discount;
		disLabel.string = MultilingualAllCode.Global.common_tip.text_discount;
		const showLabel = this.node
			.getChildByName("Label")
			.getChildByName("showLabel")
			.getComponent(cc.Label); // 钱
		showLabel.string = tb2.PriceLabel;
		const accLabel = this.node
			.getChildByName("Label")
			.getChildByName("txt2")
			.getComponent(cc.Label); // 钱
		accLabel.string = tb2.name;

		const diamondLabel = this.node
			.getChildByName("Label")
			.getChildByName("showLabel copy")
			.getComponent(cc.Label); // 钻石
		diamondLabel.string = "x" + tb2.Diamond;

		switch (tb2.id) {
			case 2011:
				accLabel.node.color = new cc.Color().fromHEX(ColorArr[0]);
				break;
			case 2012:
				accLabel.node.color = new cc.Color().fromHEX(ColorArr[1]);
				break;
			case 2013:
				accLabel.node.color = new cc.Color().fromHEX(ColorArr[2]);
				break;
			case 2014:
				accLabel.node.color = new cc.Color().fromHEX(ColorArr[3]);
				break;
			case 2015:
				accLabel.node.color = new cc.Color().fromHEX(ColorArr[3]);
				break;
			case 2075:
			case 2076:
			case 2077:
				accLabel.node.color = new cc.Color().fromHEX(ColorArr[0]);
				break;
		}

		if (tb2.PngName) {
			Loader.loadChargeGiftImg(
				tb2.PngName,
				(res) => {
					this.node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame =
						res;
				},
				() => { }
			);
		}
	}

	onBuyClick() {
		let index = this._index;
		this.showGiftChargeWindowFunction(index);
	}

	/**
	 * 打开礼包弹窗
	 * @param id id
	 * @param data 数据
	 */
	showGiftChargeWindowFunction(index: number) {
		// if (index == 2 || index == 3) {
		//     return WindowHelper.s_instance.openWnd(WindowName.GiftChargeWindow, null, [index]);
		// }
		WindowHelper.s_instance.openWnd("ChargeGiftWindow", null, [index]);
	}
}
