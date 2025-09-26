import EventName from "../../Scripts/Config/EventName";
import EnemyManager from "../../Scripts/DataManager/EnemyManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/EnemyAddTimesWindow")
export default class EnemyAddTimesWindow extends BaseWindow {
	@property(cc.Label)
	moneySum: cc.Label = null;

	@property(cc.Label)
	count: cc.Label = null;

	@property(cc.Label)
	desc: cc.Label = null;

	private buyNum: number = 1;
	private maxNum: number = 1;
	private minNum: number = 1;

	@message([EventName.updateEnemy])
	onShown(args?: any[]) {
		//默认显示最大购买次数
		let buyLimit = EnemyManager.s_instance.getBuyLimit();
		this.buyNum = buyLimit;
		this.maxNum = buyLimit;
		this.minNum = 1;
		this.desc.string = LanguageTool.paramAppend(MultilingualAllCode.ArenaTips_ch.text12, [buyLimit.toString()]);
		this.showTimesText();

		if (buyLimit == 0) {
			this.onCloseBtnClicked();
		}
	}

	onHide() { }

	onCloseBtnClicked() {
		WindowHelper.s_instance.closeWnd(WindowName.EnemyAddTimes);
	}

	onBuyBtnClicked() {
		let price = this.buyNum * 20;
		let sum = PlayerManager.s_instance.getDiamond();
		if (sum < price) {
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_diamond);
			return;
		} else {
			PlayerManager.s_instance.subDiamond(price, true, "EnemyAddTimes");
			EnemyManager.s_instance.updateEnemyTimes(this.buyNum);
		}
	}

	showTimesText() {
		this.count.string = this.buyNum.toString();
		this.moneySum.string = (this.buyNum * 20).toString();
		this.moneySum.node.color = cc.Color.WHITE;
		let price = this.buyNum * 20;
		let sum = PlayerManager.s_instance.getDiamond();
		if (sum < price) {
			this.moneySum.node.color = cc.Color.RED;
		}
	}

	onAddBtnClicked() {
		this.buyNum += 1;
		if (this.buyNum > this.maxNum) {
			this.buyNum = this.maxNum;
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.maxcounttip);
			this.showTimesText();
			return;
		}
		this.showTimesText();
	}

	onSubBtnClicked() {
		this.buyNum -= 1;
		if (this.buyNum <= 0) {
			this.buyNum = this.minNum;
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.mincounttip);
			this.showTimesText();
			return;
		}
		this.showTimesText();
	}
}
