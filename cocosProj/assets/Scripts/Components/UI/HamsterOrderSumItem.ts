import WindowName from "../../Window/WindowName";
import EventName from "../../Config/EventName";
import FormulaManager, { OrderType } from "../../DataManager/FormulaManager";
import GameDataManager from "../../DataManager/GameDataManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import OrderManager, { HamsterOrder } from "../../DataManager/OrderManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import ActivityHelper from "../../Helper/Activitys/ActivityHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { FormulaAttrTbl } from "../../tblDataManager/FormulaAttrTbl";
import { MaterialTbl } from "../../tblDataManager/MaterialTbl";
import DateTool from "../../Utils/DateTool";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class HamsterOrderSumItem extends BaseComp {
	@property(cc.Sprite) iconSp: cc.Sprite = null;
	@property(cc.Label) nameLbl: cc.Label = null;
	@property(cc.Label) priceLbl: cc.Label = null;
	@property(cc.Label) countLbl: cc.Label = null;
	@property(cc.Label) trophyCountLbl: cc.Label = null;
	@property(cc.Node) makeBtnNode: cc.Node = null;
	@property(cc.Node) deliverBtnNode: cc.Node = null;
	@property(cc.Button) giveupBtn: cc.Button = null;
	@property(cc.Label) giveupCDLabel: cc.Label = null;
	@property(cc.Label) count: cc.Label = null;
	private order: HamsterOrder = null;

	init(order: HamsterOrder) {
		this.order = order;
		this.updateStorage();
		this.updateGiveupState();
		this.schedule(
			this.updateGiveupState.bind(this),
			1,
			cc.macro.REPEAT_FOREVER
		);
	}
	updateGiveupState() {
		let lastGiveup = OrderManager.s_instance.getLastGiveupTime();
		let now = GameDataManager.s_instance.getPerformTime();
		let interval = lastGiveup + 5 * 60 * 1000 - now;
		this.giveupBtn.interactable = interval <= 0;
		this.giveupBtn.node.children[0].active = interval <= 0;
		this.giveupBtn.node.children[1].active = interval > 0;

		if (interval > 0) {
			this.giveupCDLabel.string = DateTool.formatMillisecondTommss(interval);
		}
	}
	@message([EventName.refStorage, EventName.submitRatioChange])
	updateStorage() {
		if (!this.iconSp) {
			return;
		}
		let order = this.order;
		console.log("order.formulaId =", order.formulaId)
		let tbl: MaterialTbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(order.formulaId);
		let attrTbl: FormulaAttrTbl = FormulaManager.s_instance.getFormulaTblById(
			tbl.id
		);
		let stock: number = KnapsackManager.s_instance.getGoodsById(tbl.id);
		Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
			if (this.iconSp) {
				this.iconSp.spriteFrame = sp;
				this.iconSp.node.scale = 1;
			}
		});

		if (!this.iconSp) {
			return;
		}
		let orderRatio: number = OrderManager.s_instance.getSubmitRatio();
		this.nameLbl.string = tbl.Name;
		this.trophyCountLbl.string = numToString.s_instance.getNumString(
			PlayerManager.s_instance.getTrophyByFormulaId(
				tbl.id,
				order.count * orderRatio,
				OrderType.Hamster
			)
		);
		this.priceLbl.string = numToString.s_instance.getNumString(
			FormulaManager.s_instance.getPrice(tbl.id, OrderType.Hamster) *
			order.count *
			orderRatio
		);
		this.countLbl.string = (order.count * orderRatio).toString();
		this.makeBtnNode.active = stock < order.count * orderRatio;
		this.deliverBtnNode.active = stock >= order.count * orderRatio;
		this.count.string = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.HamsterOrderSumItem.text1, [
			numToString.s_instance.getNumString(stock)
		]));
	}
	@CLICKLOCK(0.1, false)
	onDeliverBtnClicked() {
		OrderManager.s_instance.finishHamsterOrder(this.order.hamsterId);
		const radio = OrderManager.s_instance.getSubmitRatio();
		// 活动道具
		let activity = ActivityHelper.s_instance.activityDailyGatherCount(2);
		if (activity) {
			activity.forEach((m) => {
				if (m.count > 0) {
					KnapsackManager.s_instance.addGoods(m.id, m.count * radio);
					ActivityHelper.s_instance.saveActivityDailyGather(
						m.count * radio,
						m.ActivityEnum
					);
				}
			});
		}
		this.node.destroy();
	}
	onGiveupBtnClicked() {
		let call = () => {
			OrderManager.s_instance.giveupHamsterOrder(this.order.hamsterId);
			this.node.destroy();
		};
		let TipStr = LanguageTool.setLabelString(MultilingualAllCode.HamsterOrderSumItem.text2);
		WindowHelper.s_instance.openWnd("CommonConfirm", null, [
			TipStr,
			() => {
				call();
			},
			null,
			MultilingualAllCode.Global.common_tip.confirm,
			MultilingualAllCode.Global.common_tip.again,
		]);
	}
	onMakeBtnClicked() {
		WindowHelper.s_instance.closeWnd(WindowName.HamsterOrderSum);
		Dispatcher.dispatchEvent(EventName.openMakeWnd, [this.order.formulaId]);
	}
}
