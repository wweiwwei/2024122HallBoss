import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class CommonItemConfirmWindow extends BaseWindow {
	@property(cc.Label)
	tip: cc.Label = null;

	@property(cc.Label)
	succTip: cc.Label = null;

	@property(cc.Label)
	cancelTip: cc.Label = null;

	@property(cc.Node)
	content: cc.Node = null;

	private succ: Function;
	private cancel: Function;

	onShown(
		args: [
			{
				tip?: string;
				succ_call?: Function;
				succTip?: string;
				cancel_call?: Function;
				cancelTip?: string;
				content_call?: (content: cc.Node) => void;
			}
		]
	) {
		let [arg1] = args;
		this.succTip.string = MultilingualAllCode.Global.common_tip.confirm;
		this.cancelTip.string = MultilingualAllCode.Global.common_tip.cancel;

		if (arg1) {
			this.tip.string = arg1.tip;
			this.succ = arg1.succ_call;
			this.cancel = arg1.cancel_call;
			if (arg1.succTip) {
				this.succTip.string = arg1.succTip;
			}
			if (arg1.cancelTip) {
				this.cancelTip.string = arg1.cancelTip;
			}
			if (arg1.content_call) {
				arg1.content_call(this.content);
			}
		}
	}

	onHide() {}
	@CLICKLOCK(0.5, true)
	onConfirmBtnClick() {
		if (this.succ) this.succ();
		WindowHelper.s_instance.closeWnd(WindowName.CommonItemConfirm);
	}

	onCancelClick() {
		if (this.cancel) this.cancel();
		WindowHelper.s_instance.closeWnd(WindowName.CommonItemConfirm);
	}
}
