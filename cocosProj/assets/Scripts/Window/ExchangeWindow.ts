import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

enum exchargeId {
	id1 = 30017,
	id2 = 30018,
	id3 = 0,
}

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ExchangeWindow")
export default class ExchangeWindow extends BaseWindow {
	@property(cc.Label)
	moneySum: cc.Label = null;

	@property(cc.Label)
	count: cc.Label = null;

	@property(cc.Label)
	desc: cc.Label = null;

	@property([cc.Node])
	iconNode: cc.Node[] = [];

	@property(cc.Button)
	subBtn: cc.Button = null;

	@property(cc.Button)
	addBtn: cc.Button = null;

	private buyNum: number = 1;
	private maxNum: number = 1;
	private minNum: number = 1;

	private _type: number = 0;
	private args: any[] = [];
	private isSub: boolean = false;
	private isAdd: boolean = false;

	@message([EventName.updateEnemy])
	onShown(args?: any[]) {
		this.args = args;
		//默认显示最大购买次数
		if (GameDef.SystemInclude.serverSettlement) {
			this.maxNum = GModel.knapsack.getStorageById(args[2]);
			this.buyNum = GModel.knapsack.getStorageById(args[2]);
			this.minNum = 1;

			this._type = args[0];

			for (let i = 0; i < this.iconNode.length; i++) {
				this.iconNode[i].active = false;
			}

			if (this._type == 0) {
				this.desc.string = "1个角色碎片兑换1个对应品质碎片";
				//员工碎片类型
				let typeNum = args[1];
				if (typeNum == 1) {
					this.iconNode[0].active = true;
				} else {
					this.iconNode[1].active = true;
				}
			} else if (this._type == 1) {
				let name = GTable.getMaterialTblById(args[2]).Name;
				this.desc.string = `1个${name}兑换${this.args[3]}钻石`;
				this.iconNode[3].active = true;
			} else {
				let name = GTable.getMaterialTblById(args[2]).Name;
				this.desc.string = `1个${name}兑换${this.args[3]}金币`;
				this.iconNode[2].active = true;
			}

			this.showTimesText();

			if (GModel.knapsack.getStorageById(args[2]) == 0) {
				this.onCloseBtnClicked();
			}
		} else {
			this.maxNum = KnapsackManager.s_instance.getGoodsById(args[2]);
			this.buyNum = KnapsackManager.s_instance.getGoodsById(args[2]);
			this.minNum = 1;

			this._type = args[0];

			for (let i = 0; i < this.iconNode.length; i++) {
				this.iconNode[i].active = false;
			}

			if (this._type == 0) {
				this.desc.string = "1个角色碎片兑换1个对应品质碎片";
				//员工碎片类型
				let typeNum = args[1];
				if (typeNum == 1) {
					this.iconNode[0].active = true;
				} else {
					this.iconNode[1].active = true;
				}
			} else if (this._type == 1) {
				let name = GTable.getMaterialTblById(args[2]).Name;
				this.desc.string = `1个${name}兑换${this.args[3]}钻石`;
				this.iconNode[3].active = true;
			} else {
				let name = GTable.getMaterialTblById(args[2]).Name;
				this.desc.string = `1个${name}兑换${this.args[3]}金币`;
				this.iconNode[2].active = true;
			}

			this.showTimesText();

			if (KnapsackManager.s_instance.getGoodsById(args[2]) == 0) {
				this.onCloseBtnClicked();
			}
		}
		this.registerBtnTouchEvent(this);
	}

	onHide() {}

	//注册长按加减按钮,加速变化数值
	registerBtnTouchEvent(_this) {
		//减
		let subInterval: any = null;
		this.subBtn.node.on(
			cc.Node.EventType.TOUCH_START,
			() => {
				this.isSub = true;
				let i = 0; //变量i
				subInterval = setInterval(function () {
					//setInterval可一直执行内部函数
					if (i > 1) {
						_this.onSubBtnClicked();
					}
					i++; //若过一秒，执行一次i++
				}, 100);
				if (i == 0) {
					//i=0时证明无长按事件为单击事件
					_this.onSubBtnClicked();
				}
			},
			this
		);

		this.subBtn.node.on(
			cc.Node.EventType.TOUCH_END,
			() => {
				this.isSub = false;
				if (subInterval) {
					clearInterval(subInterval);
				}
			},
			this
		);

		//加
		let addInterval: any = null;
		this.addBtn.node.on(
			cc.Node.EventType.TOUCH_START,
			() => {
				this.isAdd = true;
				let i = 0; //变量i
				addInterval = setInterval(function () {
					//setInterval可一直执行内部函数
					if (i > 1) {
						_this.onAddBtnClicked();
					}
					i++; //若过一秒，执行一次i++
				}, 100);
				if (i == 0) {
					//i=0时证明无长按事件为单击事件
					_this.onAddBtnClicked();
				}
			},
			this
		);

		this.addBtn.node.on(
			cc.Node.EventType.TOUCH_END,
			() => {
				this.isAdd = false;
				if (addInterval) {
					clearInterval(addInterval);
				}
			},
			this
		);
	}

	@message([EventName.updateExchange])
	updateExchange() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.maxNum = GModel.knapsack.getStorageById(this.args[2]);
			this.buyNum = GModel.knapsack.getStorageById(this.args[2]);
			this.minNum = 1;
			this.showTimesText();
			if (GModel.knapsack.getStorageById(this.args[2]) == 0) {
				this.onCloseBtnClicked();
			}
		} else {
			this.maxNum = KnapsackManager.s_instance.getGoodsById(this.args[2]);
			this.buyNum = KnapsackManager.s_instance.getGoodsById(this.args[2]);
			this.minNum = 1;
			this.showTimesText();
			if (KnapsackManager.s_instance.getGoodsById(this.args[2]) == 0) {
				this.onCloseBtnClicked();
			}
		}
	}

	onCloseBtnClicked() {
		WindowHelper.s_instance.closeWnd(WindowName.ExchangeWindow, () => {
			Dispatcher.dispatchEvent(EventName.closeExchangeWnd);
		});
	}

	onBuyBtnClicked() {
		if (this.isSub) {
			return;
		}

		if (this.isAdd) {
			return;
		}
		if (GameDef.SystemInclude.serverSettlement) {
			// GModel.knapsack.exchangeItem(this.args[0],this.args[1])
		} else {
			let price = this.buyNum * this.args[3];
			console.log("this.args[2]:", this.args[2], price);
			KnapsackManager.s_instance.subGoods(this.args[2], this.buyNum);
			Dispatcher.dispatchEvent(EventName.updateExchange, [this.args[2]]);
			if (this.args[0] == 0) {
				if (this.args[1] == 1) {
					GetRewardHelper.getItemReward(exchargeId.id1, price);
				} else {
					GetRewardHelper.getItemReward(exchargeId.id2, price);
				}
			} else if (this.args[0] == 1) {
				GetRewardHelper.getItemReward(1, price);
			} else {
				GetRewardHelper.getItemReward(exchargeId.id3, price);
			}
		}
	}

	showTimesText() {
		this.count.string = this.buyNum.toString();
		this.moneySum.string = (this.buyNum * this.args[3]).toString();
		// this.moneySum.string = (this.buyNum * 1).toString();
		this.moneySum.node.color = cc.Color.WHITE;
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
