import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import FormulaManager, { OrderType } from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import OrderManager, { TakeawayOrder } from "../../Scripts/DataManager/OrderManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ActivityHelper from "../../Scripts/Helper/Activitys/ActivityHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/TakeawayOrderWindow")
export default class TakeawayOrderWindow extends BaseWindow {
	@property([cc.Node])
	listItems: cc.Node[] = [];

	@property(cc.Node)
	redDotNode: cc.Node = null;

	@property(cc.Button)
	deliverBtn: cc.Button = null;

	@property(cc.Label)
	moneyLbl: cc.Label = null;

	@property(cc.Label)
	trophyLbl: cc.Label = null;

	@property([cc.Color])
	labelColors: cc.Color[] = [];
	@property(cc.Label) coinLabel: cc.Label = null;
	@property(cc.Label) throphyLabel: cc.Label = null;

	onShown(args?: any[]) {
		let list = OrderManager.s_instance.getTakeawayOrders();
		let stockCount: { [id: number]: number } = {};
		let total: number = 0;
		let totalTrophy: number = 0;
		for (let i = 0; i < list.length; ++i) {
			let info: TakeawayOrder = list[i];
			let node = this.listItems[i];

			if (node) {
				let icon = node.getChildByName("icon").getComponent(cc.Sprite);
				let nameLbl = node.getChildByName("name").getComponent(cc.Label);
				let stockLbl = node.getChildByName("stockLbl").getComponent(cc.Label);
				let count = node.getChildByName("orderLbl").getComponent(cc.Label);
				let tbl = GameDataManager.s_instance
					.getConfigPool()
					.getMaterialTblById(info.formulaId);
				let attr = FormulaManager.s_instance.getFormulaTblById(info.formulaId);
				if (stockCount[info.formulaId] == null)
					stockCount[info.formulaId] = KnapsackManager.s_instance.getGoodsById(
						info.formulaId
					);
				Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
					icon.spriteFrame = sp;
					icon.node.scale = 120 / sp.getOriginalSize().height;
				});

				nameLbl.string = tbl.Name;
				stockLbl.string = KnapsackManager.s_instance
					.getGoodsById(info.formulaId)
					.toString();

				count.string = "x" + info.count;
				count.node.color =
					stockCount[info.formulaId] >= info.count
						? this.labelColors[0]
						: this.labelColors[1];
				stockCount[info.formulaId] -= info.count;
				total += Math.floor(
					FormulaManager.s_instance.getPrice(
						info.formulaId,
						OrderType.TakeAway
					) * info.count
				);
				totalTrophy += PlayerManager.s_instance.getTrophyByFormulaId(
					info.formulaId,
					info.count,
					OrderType.TakeAway
				);
			}
		}
		let condition = OrderManager.s_instance.checkTakeawayOrdersCondition();
		this.redDotNode.active = condition;
		this.deliverBtn.getComponentInChildren(cc.Label).string = condition
			? MultilingualAllCode.TakeawayOrderWindow.text1
			: MultilingualAllCode.TakeawayOrderWindow.text2;
		this.moneyLbl.string = numToString.s_instance.getNumString(total);
		this.trophyLbl.string = numToString.s_instance.getNumString(totalTrophy);

		this.coinLabel.string = `${MultilingualAllCode.TakeawayOrderWindow.text3} ??value1==${GameDef.OrderCoefficient.Coin[2]}`;
		this.throphyLabel.string = `${MultilingualAllCode.TakeawayOrderWindow.text3} ??value1==${GameDef.OrderCoefficient.Trophy[2]}`;
	}

	onHide() { }

	@CLICKLOCK(3)
	onDeliverBtnClicked() {
		if (OrderManager.s_instance.checkTakeawayOrdersCondition()) {
			OrderManager.s_instance.finishTakeawayOrders();
			// 活动道具
			let activity = ActivityHelper.s_instance.activityDailyGatherCount(4);
			if (activity) {
				activity.forEach((m) => {
					if (m.count > 0) {
						KnapsackManager.s_instance.addGoods(m.id, m.count);
						ActivityHelper.s_instance.saveActivityDailyGather(
							m.count,
							m.ActivityEnum
						);
					}
				});
			}
			WindowHelper.s_instance.closeWnd(WindowName.TakeawayOrder);
		} else {
			Dispatcher.dispatchEvent(EventName.openMakeWnd);
			WindowHelper.s_instance.closeWnd(WindowName.TakeawayOrder);
		}
	}
}
