import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/CommonConfirmWindowEX")
export default class CommonConfirmWindowEX extends BaseWindow {
	@property(cc.Label) tip: cc.Label = null;
	@property(cc.Label) succTip: cc.Label = null;
	@property(cc.Label) cancelTip: cc.Label = null;
	@property(cc.Toggle) toggle: cc.Toggle = null;
	@property(cc.Label) toggleTip: cc.Label = null;
	private succ: Function;
	private cancel: Function;
	private options: any = {};
	onShown(
		args?: [
			require: { tip: string },
			options?: {
				succ_cb?: Function;
				succ_extra_toggle?: { tip: string };
				cancel_cb?: Function;
				succTip?: string;
				cancelTip?: string;
			}
		]
	) {
		this.succTip.string = MultilingualAllCode.Global.common_tip.confirm;
		this.cancelTip.string = MultilingualAllCode.Global.common_tip.cancel;
		this.toggle.node.parent.active = false;
		if (args) {
			this.options = args[1];
			this.tip.string = args[0].tip;
			this.succ = args[1].succ_cb;
			this.cancel = args[1].cancel_cb;
			if (args[1]?.succTip) {
				this.succTip.string = args[1]?.succTip;
			}
			if (args[1]?.cancelTip) {
				this.cancelTip.string = args[1]?.succTip;
			}
			if (args[1]?.succ_extra_toggle) {
				this.toggle.node.parent.active = true;
				this.toggleTip.string = args[1]?.succ_extra_toggle.tip;
			}
		}
	}

	onHide() {}
	@CLICKLOCK(1)
	onConfirmBtnClick() {
		let param: any = {};
		if (this.options.succ_extra_toggle) {
			param.isCheck = this.toggle.isChecked;
		}
		if (this.succ) this.succ(param);
		WindowHelper.s_instance.closeWnd(WindowName.CommonConfirmEX);
	}
	@CLICKLOCK(1)
	onCancelClick() {
		if (this.cancel) this.cancel();
		WindowHelper.s_instance.closeWnd(WindowName.CommonConfirmEX);
	}
}
