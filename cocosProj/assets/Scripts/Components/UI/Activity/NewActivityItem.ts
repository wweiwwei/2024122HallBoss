import EventName from "../../../Config/EventName";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import { message, CLICKLOCK } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ActivityHelper, {
	ActivityType,
} from "../../../Helper/Activitys/ActivityHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import TodoList, { TodoKeys } from "../../../Helper/TodoList";
import WindowHelper from "../../../Helper/WindowHelper";
import { NewActivityTbl } from "../../../tblDataManager/NewActivityTbl";
import Loader from "../../../Utils/Loader";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewActivityItem extends BaseComp {
	@property(cc.Label) titleName: cc.Label = null;
	@property(cc.Label) amount: cc.Label = null;
	@property(cc.Prefab) KnapsackListItemPrefab: cc.Prefab = null;
	@property(cc.Node) parentNode: cc.Node = null;
	@property(cc.Node) treeNode: cc.Node = null;
	@property(cc.Label) dayTips: cc.Label = null;

	private tbl: NewActivityTbl = null;
	private maxCount: number = 1;
	init(tbl: NewActivityTbl) {
		Loader.loadMaterialImgWithPromise(
			ActivityHelper.s_instance.getGatherItemTbl(ActivityType.New).Image
		).then((img) => {
			this.treeNode.getComponent(cc.Sprite).spriteFrame = img;
		});
		this.tbl = tbl;
		this.titleName.string = this.tbl.name;

		this.treeNode.active = true;
		this.amount.node.position = cc.v2(-16, 4);
		this.amount.string = this.tbl.PriceLabel;
		if (this.tbl.PriceLabel == "0") {
			this.treeNode.active = false;
			this.amount.node.position = cc.v2(0, 4);
			this.amount.string = MultilingualAllCode.ArborDayFreeItem.text1;
		}

		let awardArr = [];
		if (this.tbl.Coin > 0) awardArr.push({ id: 0, count: this.tbl.Coin });
		if (this.tbl.Diamond > 0) awardArr.push({ id: 1, count: this.tbl.Diamond });
		for (let i = 0; i < this.tbl.Material.length; i += 2) {
			let _materisl_id = this.tbl.Material[i];
			let _materisl_num = this.tbl.Material[i + 1];
			awardArr.push({ id: _materisl_id, count: _materisl_num });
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

	@message(EventName.NewActivityItemUi)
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

		let freeArr = PropertyManager.s_instance.get("activity_info_freeArr_New");
		for (let i = 0; i < freeArr.length; i++) {
			if (freeArr[i][0] === this.tbl.id) {
				this.dayTips.string = `${MultilingualAllCode.ArborDayFreeItem.text3} ??value1==${this.tbl.originPrice - freeArr[i][1]}&&value2==${this.tbl.originPrice}`;
				this.maxCount = this.tbl.originPrice - freeArr[i][1];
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
			let giftArr = PropertyManager.s_instance.get("activity_info_freeArr_New");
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
				let data = PropertyManager.s_instance.get("activity_info_freeArr_New");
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
				PropertyManager.s_instance.set("activity_info_freeArr_New", data);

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
					Dispatcher.dispatchEvent(EventName.NewActivityUi);
					Dispatcher.dispatchEvent(EventName.NewActivityItemUi);
				}, 0.5);
			}
			return;
		}

		let giftArr = PropertyManager.s_instance.get("activity_info_giftArr_New");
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
			// 判断材料够不够
			if (
				KnapsackManager.s_instance.getGoodsById(
					ActivityHelper.s_instance.getGatherItemTbl(ActivityType.New).id
				) >=
				Number(this.tbl.PriceLabel) * purchaseCount
			) {
				let data = PropertyManager.s_instance.get("activity_info_giftArr_New");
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
				PropertyManager.s_instance.set("activity_info_giftArr_New", data);

				let awardArr = [];
				if (this.tbl.Coin > 0)
					awardArr.push({ id: 0, count: this.tbl.Coin * purchaseCount });
				if (this.tbl.Diamond > 0)
					awardArr.push({ id: 1, count: this.tbl.Diamond * purchaseCount });
				for (let i = 0; i < this.tbl.Material.length; i += 2) {
					let _materisl_id = this.tbl.Material[i];
					let _materisl_num = this.tbl.Material[i + 1];
					awardArr.push({
						id: _materisl_id,
						count: _materisl_num * purchaseCount,
					});
				}
				KnapsackManager.s_instance.subGoods(
					ActivityHelper.s_instance.getGatherItemTbl(ActivityType.New).id,
					Number(this.tbl.PriceLabel) * purchaseCount
				);
				WindowHelper.s_instance.openWnd(
					"Congratulation",
					() => {
						TodoList.s_instance.Next(TodoKeys.CHARGE);
					},
					[{ reward: awardArr }]
				);
				Dispatcher.dispatchEvent(EventName.NewActivityItemUi);
				Dispatcher.dispatchEvent(EventName.NewActivityUi);
			} else {
				ToastHelper.showTip(
					ActivityHelper.s_instance.getActivityTblByType(ActivityType.New).Tip
				);
			}
		}
	}
}
