import MissionListItem2 from "../../Scripts/Components/UI/Mission/MissionListItem2";
import EventName from "../../Scripts/Config/EventName";
import WarOrderManager, { WarOrderState } from "../../Scripts/DataManager/WarOrderManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/WarOrderWindow")
export default class WarOrderWindow extends BaseWindow {
	@property(cc.Sprite) banner: cc.Sprite = null;
	@property(cc.Label) rewdRate: cc.Label = null;
	@property(cc.Label) rewdCount: cc.Label = null;
	@property(cc.Sprite) rewdNameSp: cc.Sprite = null;

	@property(cc.Label) timeRemain: cc.Label = null;
	@property(cc.Button) charge: cc.Button = null;
	@property(cc.Label) chargeTxt: cc.Label = null;

	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;
	@property(cc.Prefab) listItemPrefab: cc.Prefab = null;
	@property([cc.Toggle]) toggles: cc.Toggle[] = [];

	private toggleMap: { [key: string]: cc.Toggle } = {};
	private curSelected: string = "Challenge";
	private listItems: MissionListItem2[] = [];
	private cb_close: Function = null;
	onShown(args?: [{ defaultSelected: string }]) {
		this.toggleMap["Challenge"] = this.toggles[0];
		this.toggleMap["Underground"] = this.toggles[1];
		this.toggleMap["Statue"] = this.toggles[2];
		this.toggleMap["AncientTree"] = this.toggles[3];
		let openList = WarOrderManager.s_instance.getOpenWarOrderList();
		if (openList.length > 0) {
			if (args && args[0] && args[0].defaultSelected && openList.includes(args[0].defaultSelected)) {
				this.curSelected = args[0].defaultSelected;
			} else {
				this.curSelected = openList[0];
			}
			this.refItems();
			this.autoScroll();
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.uncondition);
			this.onClose();
		}
		WarOrderManager.s_instance.updateWarOrderType()
	}
	@message(EventName.refWarOrderRecharge)
	refItems() {
		let tbls = WarOrderManager.s_instance.getWarOrderInfo(this.curSelected);
		let isCharge = WarOrderManager.s_instance.checkIsCharge(this.curSelected);
		this.listItems.forEach((item) => (item.node.active = false));
		tbls.forEach((item, idx) => {
			if (!this.listItems[idx]) {
				let nd = cc.instantiate(this.listItemPrefab);
				nd.parent = this.content;
				this.listItems[idx] = nd.getComponent(MissionListItem2);
			}
			this.listItems[idx].node.active = true;
			let st = WarOrderManager.s_instance.getWarOrderState(item.Name, item.id);
			this.listItems[idx].init({ tbl: item, state: st, isLock: !isCharge });
		});
		this.charge.node.active = WarOrderManager.s_instance.checkCanCharge(
			this.curSelected
		);
		let chargeTbl = WarOrderManager.s_instance.getChargeTbl(this.curSelected);
		this.chargeTxt.string = chargeTbl.PriceLabel;

		// let openList = WarOrderManager.s_instance.getOpenWarOrderList()
		// Object.keys(this.toggleMap).forEach(key => {
		//     this.toggleMap[key].node.active = openList.includes(key)
		// })
		this.toggleMap[this.curSelected].check();
		let tbl = WarOrderManager.s_instance.getWarOrderConfigTblsWithType(this.curSelected)[0];
		if (tbl) {
			GAssets.load("resources/Textures/Dialog/WarOrder/" + tbl.BannerImg, cc.SpriteFrame, (err, res) => {
				if (!err) {
					this.banner.spriteFrame = res;
				}
			}
			);
			GAssets.load("resources/Textures/Dialog/WarOrder/" + tbl.Imgs[0], cc.SpriteFrame, (err, res) => {
				if (!err) {
					this.rewdNameSp.spriteFrame = res;
				}
			}
			);
			this.rewdRate.string = tbl.ValueTxt[0];
			this.rewdCount.string = tbl.ValueTxt[1];
		}
	}
	autoScroll() {
		let tbls = WarOrderManager.s_instance.getWarOrderInfo(this.curSelected);
		this.scrollView.scrollToPercentVertical(1);
		for (let i = 0; i < tbls.length; i++) {
			let state = WarOrderManager.s_instance.getWarOrderState(
				tbls[i].Name,
				tbls[i].id
			);
			if (state === WarOrderState.Finished) {
				this.scrollView.scrollToPercentVertical(1 - (i + 1) / tbls.length);
				break;
			}
		}
	}
	onHide() { }
	setCloseCallBack(cb: Function) {
		this.cb_close = cb;
	}
	onClose() {
		if (this.cb_close) {
			this.cb_close();
		} else {
			this.onCloseBtnClicked(null, "WarOrderWindow");
		}
	}
	onToggleClick(_: any, data: string) {
		if (WarOrderManager.s_instance.CheckOpenWarOrder(data)) {
			this.curSelected = data;
			this.refItems();
			this.autoScroll();
		} else {
			let tbl = WarOrderManager.s_instance.getWarOrderConfigTblsWithType(data)[0];
			if (tbl) {
				ToastHelper.showTip(tbl.UnlockTip);
			}
			this.toggleMap[this.curSelected].check();
		}
	}
	onChargeBtnClick() {
		if (WarOrderManager.s_instance.CheckOpenWarOrder(this.curSelected)) {
			WarOrderManager.s_instance.WarOrdeRecharge(this.curSelected);
		} else {
			let tbl = WarOrderManager.s_instance.getWarOrderConfigTblsWithType(this.curSelected)[0];
			if (tbl) {
				ToastHelper.showTip(tbl.UnlockTip);
			}
		}
	}
	popUp(showFunc?: Function) {
		if (showFunc) {
			showFunc();
		}
	}
	popDown(closeFunc: Function) {
		if (closeFunc) {
			closeFunc();
		}
	}
	show(showFunc: Function) {
		if (showFunc) {
			showFunc();
		}
	}
}
