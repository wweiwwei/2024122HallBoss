import EventName from "../../../Config/EventName";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import AthleticsTaskHelper from "../../../DataManager/Radar/AthleticsTaskHelper";
import MakeTaskHelper from "../../../DataManager/Radar/MakeTaskHelper";
import RadarTaskHelper from "../../../DataManager/Radar/RadarTaskHelper";
import { message, CLICKLOCK } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ActivityHelper, {
	ActivityType,
} from "../../../Helper/Activitys/ActivityHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import TodoList, { TodoKeys } from "../../../Helper/TodoList";
import WindowHelper from "../../../Helper/WindowHelper";
import { ActivityGatherTbl } from "../../../tblDataManager/ActivityGatherTbl";
import { ChargeTbl } from "../../../tblDataManager/ChargeTbl";
import Loader from "../../../Utils/Loader";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ArborDayItem extends BaseComp {
	@property(cc.Label) titleName: cc.Label = null;
	@property(cc.Label) amount: cc.Label = null;
	@property(cc.Prefab) KnapsackListItemPrefab: cc.Prefab = null;
	@property(cc.Node) parentNode: cc.Node = null;
	@property(cc.Node) treeNode: cc.Node = null;
	@property(cc.Label) dayTips: cc.Label = null;

	private tbl: ActivityGatherTbl | ChargeTbl = null;
	private isShop: boolean = false; // 是不是商店

	private maxCount: number = 1;
	getS_instance() {
		if (AthleticsTaskHelper.s_instance.isOpenActivity()) {
			return AthleticsTaskHelper.s_instance
		}
		else if (RadarTaskHelper.s_instance.isOpenActivity()) {
			return RadarTaskHelper.s_instance
		}
		else if (MakeTaskHelper.s_instance.isOpenActivity()) {
			return MakeTaskHelper.s_instance
		}
	}
	init(tbl: ActivityGatherTbl | ChargeTbl) {
		this.tbl = tbl;
		this.titleName.string = this.tbl.name;
		Loader.loadMaterialImgWithPromise(
			// ActivityHelper.s_instance.getGatherItemTbl(ActivityType.Normal).Image
			this.getS_instance().getGatherItemTbl().Image
		).then((img) => {
			this.treeNode.getComponent(cc.Sprite).spriteFrame = img;
		});
		if (this.tbl.id.toString().charAt(0) == "6") {
			this.treeNode.active = true;
			this.amount.node.position = cc.v2(-16, 4);
			this.amount.string = this.tbl.PriceLabel;
			this.isShop = false;
			if (this.tbl.PriceLabel == "0") {
				this.treeNode.active = false;
				this.amount.node.position = cc.v2(0, 4);
				this.amount.string = "gkey_5175";
			}
		} else {
			this.treeNode.active = false;
			this.amount.node.position = cc.v2(0, 4);
			this.amount.string = this.tbl.PriceLabel;
			this.isShop = true;
		}

		let awardArr = [];
		if (this.tbl.Coin > 0)
			awardArr.push({
				id: 0,
				count: this.tbl.Coin * (PlayerManager.s_instance.getLevel() + 1),
			});
		if (this.tbl.Diamond > 0) awardArr.push({ id: 1, count: this.tbl.Diamond });
		if (!isNaN(this.tbl.Material[0])) {
			for (let i = 0; i < this.tbl.Material.length; i += 2) {
				let _materisl_id = this.tbl.Material[i];
				let _materisl_num = this.tbl.Material[i + 1];
				awardArr.push({ id: _materisl_id, count: _materisl_num });
			}
		}

		for (let i = 0; i < awardArr.length; i++) {
			let _KnapsackListItem = cc.instantiate(this.KnapsackListItemPrefab);
			_KnapsackListItem.parent = this.parentNode;
			_KnapsackListItem
				.getComponent(KnapsackListItem)
				.init(awardArr[i].id, awardArr[i].count);
		}

		this.showUi();
	}

	@message(EventName.ArborDayItemUi)
	showUi() {
		this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text2} ??value1==${this.tbl.originPrice}&&value2==${this.tbl.originPrice}`;
		this.maxCount = this.tbl.originPrice;
		if (this.tbl.PriceLabel == "0") {
			this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text3} ??value1==${this.tbl.originPrice}&&value2==${this.tbl.originPrice}`;
			this.maxCount = this.tbl.originPrice;
		}
		let giftArr = PropertyManager.s_instance.get("activity_info_giftArr_New");
		for (let i = 0; i < giftArr.length; i++) {
			if (giftArr[i][0] === this.tbl.id) {
				this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text2} ??value1==${this.tbl.originPrice - giftArr[i][1]}&&value2==${this.tbl.originPrice}`;
				this.maxCount = this.tbl.originPrice - giftArr[i][1];
			}
		}

		let giftArrEx = PropertyManager.s_instance.get("activity_info_giftArr");
		for (let i = 0; i < giftArrEx.length; i++) {
			if (giftArrEx[i][0] === this.tbl.id) {
				this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text2} ??value1==${this.tbl.originPrice - giftArrEx[i][1]}&&value2==${this.tbl.originPrice}`;
				this.maxCount = this.tbl.originPrice - giftArrEx[i][1];
			}
		}

		let freeArr = PropertyManager.s_instance.get("activity_info_freeArr_New");
		for (let i = 0; i < freeArr.length; i++) {
			if (freeArr[i][0] === this.tbl.id) {
				this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text3} ??value1==${this.tbl.originPrice - freeArr[i][1]}&&value2==${this.tbl.originPrice}`;
				this.maxCount = this.tbl.originPrice - freeArr[i][1];
			}
		}

		let freeArrEx = PropertyManager.s_instance.get("activity_info_freeArr");
		for (let i = 0; i < freeArrEx.length; i++) {
			if (freeArrEx[i][0] === this.tbl.id) {
				this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text3} ??value1==${this.tbl.originPrice - freeArrEx[i][1]}&&value2==${this.tbl.originPrice}`;
				this.maxCount = this.tbl.originPrice - freeArrEx[i][1];
			}
		}

	}

	@CLICKLOCK(1, false)
	onClick() {
		if (this.maxCount >= 5) {
			WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
				1,
				this.maxCount,
				(number: number) => {
					this.onPurchase(number);
				},
				MultilingualAllCode.Global.common_tip.mul_select,
			]);
		} else {
			this.onPurchase(1);
		}
	}

	onPurchase(purchaseCount: number) {
		if (this.tbl.PriceLabel == "0") {
			let giftArr = PropertyManager.s_instance.get("activity_info_freeArr");
			let isTrue = false;
			for (let i = 0; i < giftArr.length; i++) {
				if (
					giftArr[i][0] === this.tbl.id &&
					giftArr[i][1] >= this.tbl.originPrice
				) {
					isTrue = true;
				}
			}

			if (isTrue) {
				ToastHelper.showTip(MultilingualAllCode.Global.charge_tip.max);
			} else {
				let data = PropertyManager.s_instance.get("activity_info_freeArr");
				if (data.length == 0) {
					data.push([this.tbl.id, purchaseCount]);
				} else {
					let isTrue = false;
					for (let i = 0; i < data.length; i++) {
						if (data[i][0] == this.tbl.id) {
							isTrue = true;
							data[i][1] += purchaseCount;
							break;
						}
					}
					if (!isTrue) {
						data.push([this.tbl.id, purchaseCount]);
					}
				}
				PropertyManager.s_instance.set("activity_info_freeArr", data);

				let awardArr = [];
				if (this.tbl.Coin > 0) awardArr.push({ id: 0, count: this.tbl.Coin });
				if (this.tbl.Diamond > 0)
					awardArr.push({ id: 1, count: this.tbl.Diamond });
				for (let i = 0; i < this.tbl.Material.length; i += 2) {
					let _materisl_id = this.tbl.Material[i];
					let _materisl_num = this.tbl.Material[i + 1];
					awardArr.push({ id: _materisl_id, count: _materisl_num });
				}

				WindowHelper.s_instance.openWnd(
					"Congratulation",
					() => {
						TodoList.s_instance.Next(TodoKeys.CHARGE);
					},
					[{ reward: awardArr }]
				);
				this.scheduleOnce(() => {
					Dispatcher.dispatchEvent(EventName.ArborDayUi);
					Dispatcher.dispatchEvent(EventName.ArborDayItemUi);
				}, 0.5);
			}
			return;
		}

		let giftArr = PropertyManager.s_instance.get("activity_info_giftArr");
		let isTrue = false;
		for (let i = 0; i < giftArr.length; i++) {
			if (
				giftArr[i][0] === this.tbl.id &&
				giftArr[i][1] >= this.tbl.originPrice
			) {
				isTrue = true;
			}
		}

		if (this.isShop) {
			if (isTrue) {
				ToastHelper.showTip(MultilingualAllCode.Global.charge_tip.max);
			} else {
				PlayerManager.s_instance.chargeDiamond(this.tbl.id);
			}
		} else {
			if (isTrue) {
				ToastHelper.showTip(MultilingualAllCode.Global.charge_tip.max);
			} else {
				// 判断材料够不够
				if (
					KnapsackManager.s_instance.getGoodsById(
						// ActivityHelper.s_instance.getGatherItemTbl(ActivityType.Normal).id
						this.getS_instance().getGatherItemTbl().id
					) >=
					Number(this.tbl.PriceLabel) * purchaseCount
				) {
					let data = PropertyManager.s_instance.get("activity_info_giftArr");
					if (data.length == 0) {
						data.push([this.tbl.id, purchaseCount]);
					} else {
						let isTrue = false;
						for (let i = 0; i < data.length; i++) {
							if (data[i][0] == this.tbl.id) {
								isTrue = true;
								data[i][1] += purchaseCount;
								break;
							}
						}
						if (!isTrue) {
							data.push([this.tbl.id, purchaseCount]);
						}
					}
					PropertyManager.s_instance.set("activity_info_giftArr", data);

					let awardArr = [];
					if (this.tbl.Coin > 0)
						awardArr.push({
							id: 0,
							count:
								this.tbl.Coin *
								(PlayerManager.s_instance.getLevel() + 1) *
								purchaseCount,
						});
					if (this.tbl.Diamond > 0)
						awardArr.push({ id: 1, count: this.tbl.Diamond * purchaseCount });
					if (!isNaN(this.tbl.Material[0])) {
						for (let i = 0; i < this.tbl.Material.length; i += 2) {
							let _materisl_id = this.tbl.Material[i];
							let _materisl_num = this.tbl.Material[i + 1];
							awardArr.push({
								id: _materisl_id,
								count: _materisl_num * purchaseCount,
							});
						}
					}

					KnapsackManager.s_instance.subGoods(
						// ActivityHelper.s_instance.getGatherItemTbl(ActivityType.Normal).id,
						this.getS_instance().getGatherItemTbl().id,
						Number(this.tbl.PriceLabel) * purchaseCount
					);
					WindowHelper.s_instance.openWnd(
						"Congratulation",
						() => {
							TodoList.s_instance.Next(TodoKeys.CHARGE);
						},
						[{ reward: awardArr }]
					);
					Dispatcher.dispatchEvent(EventName.ArborDayItemUi);
					Dispatcher.dispatchEvent(EventName.ArborDayUi);
				} else {
					ToastHelper.showTip(
						this.getS_instance().getActivityTblByType().Tip
						// ActivityHelper.s_instance.getActivityTblByType(ActivityType.Normal)
						// 	.Tip
					);
				}
			}
		}
	}
}
