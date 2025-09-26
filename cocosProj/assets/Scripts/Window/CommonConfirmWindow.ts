import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class CommonConfirmWindow extends BaseWindow {
	@property(cc.Label)
	tip: cc.Label = null;

	@property(cc.Label)
	succTip: cc.Label = null;

	@property(cc.Label)
	cancelTip: cc.Label = null;

	private succ: Function;
	private cancel: Function;

	onShown(args?: [string, Function?, Function?, string?, string?]) {
		this.succTip.string = MultilingualAllCode.Global.common_tip.confirm;
		this.cancelTip.string = MultilingualAllCode.Global.common_tip.cancel;

		if (args) {
			let str = LanguageTool.setLabelString(args[0]);
			this.tip.string = str;
			this.succ = args[1];
			this.cancel = args[2];
			if (args[3]) {
				this.succTip.string = args[3];
			}
			if (args[4]) {
				this.cancelTip.string = args[4];
			}
		}
	}

	onHide() { }
	@CLICKLOCK(1)
	onConfirmBtnClick() {
		if (this.succ) this.succ();
		WindowHelper.s_instance.closeWnd(WindowName.CommonConfirm);
	}
	@CLICKLOCK(1)
	onCancelClick() {
		if (this.cancel) this.cancel();
		WindowHelper.s_instance.closeWnd(WindowName.CommonConfirm);
	}
}
