import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MonthCardOriginWindow extends BaseWindow {
	@property(cc.Node)
	cardNodes: cc.Node[] = [];

	@property(cc.Node)
	btns: cc.Node[] = [];

	public tbl: ChargeTbl[] = null;
	onShown(args?: any[]) {
		this.tbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllChargeTbl()
		).filter((tbl) => tbl.Type === 6);
		console.log("数据表:", this.tbl);
		this.showWindow();
		this.tbl.forEach((t, index) => {
			this.btns[index].on(
				cc.Node.EventType.TOUCH_END,
				() => {
					this.getChargeHandle(t.id);
				},
				this
			);
		});
	}

	@message(EventName.monthCardcharge)
	showWindow() {
		let mon_1_node = this.cardNodes[0];
		let mon_2_node = this.cardNodes[1];
		let tb_1: ChargeTbl = this.tbl.filter((tb1) => tb1.id == 2017)[0];
		let tb_2: ChargeTbl = this.tbl.filter((tb1) => tb1.id == 2018)[0];
		// let mon_1 = PropertyManager.s_instance.get("monCard_1");
		// let mon_2 = PropertyManager.s_instance.get("monCard_2");
		// console.log("time:", DateTool.getDayPass(mon_1.time, GameDataManager.s_instance.getDateNow()));

		mon_1_node.getChildByName("moneyLabel").getComponent(cc.Label).string =
			PropertyManager.s_instance.isMonthCard1
				? tb_1.PriceLabel + " " + MultilingualAllCode.MonthCardWindow.text1
				: tb_1.PriceLabel + " " + MultilingualAllCode.MonthCardWindow.text2;
		let all = tb_1.extraDiamond * 30;
		mon_1_node
			.getChildByName("allLabel")
			.getComponent(cc.Label).string = `${all}`;
		mon_1_node
			.getChildByName("diamondLabel")
			.getComponent(cc.Label).string = `x${tb_1.extraDiamond}`;
		mon_1_node.getChildByName("timeLabel").getComponent(cc.Label).string =
			PropertyManager.s_instance.isMonthCard1
				? LanguageTool.paramAppend(MultilingualAllCode.MonthCardWindow.text3, [PropertyManager.s_instance.monthCard1RemainDay.toString()])
				: MultilingualAllCode.Global.common_tip.lock;


		mon_2_node.getChildByName("moneyLabel").getComponent(cc.Label).string =
			PropertyManager.s_instance.isMonthCard2
				? tb_2.PriceLabel + " " + MultilingualAllCode.MonthCardWindow.text1
				: tb_2.PriceLabel + " " + MultilingualAllCode.MonthCardWindow.text2;
		let all2 = tb_2.extraDiamond * 30;
		mon_2_node
			.getChildByName("allLabel")
			.getComponent(cc.Label).string = `${all2}`;
		mon_2_node
			.getChildByName("diamondLabel")
			.getComponent(cc.Label).string = `x${tb_2.extraDiamond}`;
		mon_2_node.getChildByName("timeLabel").getComponent(cc.Label).string =
			PropertyManager.s_instance.isMonthCard2
				? LanguageTool.paramAppend(MultilingualAllCode.MonthCardWindow.text3, [PropertyManager.s_instance.monthCard2RemainDay.toString()])
				: MultilingualAllCode.Global.common_tip.lock;
	}

	onHide() { }

	@CLICKLOCK(2)
	getChargeHandle(id) {
		PlayerManager.s_instance.chargeDiamond(id);
	}
}
