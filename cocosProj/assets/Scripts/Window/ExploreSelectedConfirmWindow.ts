import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class ExploreSelectedConfirmWindow extends BaseWindow {
	@property(cc.Label) succTip: cc.Label = null;
	@property(cc.Label) cancelTip: cc.Label = null;
	@property([cc.Toggle]) toggleList: cc.Toggle[] = [];
	private succ: Function;
	private cancel: Function;
	private checkLv: number = 1;
	onShown(
		args: [
			param: {
				maxlv: number;
				cb_succ?: (lv: number) => any;
				cb_cancel?: () => any;
				succTip?: string;
				cancelTip?: string;
			}
		]
	) {
		this.succTip.string = args[0].succTip
			? args[0].succTip
			: MultilingualAllCode.Global.common_tip.confirm;
		this.cancelTip.string = args[0].cancelTip
			? args[0].cancelTip
			: MultilingualAllCode.Global.common_tip.cancel;
		this.succ = args[0].cb_succ;
		this.cancel = args[0].cb_cancel;

		this.toggleList.forEach((item, idx) => {
			item.node.active = idx < args[0].maxlv;
		});
		this.toggleList[args[0].maxlv - 1].isChecked = true;
		this.checkLv = args[0].maxlv;
	}
	onToggleClick(_: never, data: string) {
		this.checkLv = Number(data);
	}
	onHide() {}
	@CLICKLOCK(1)
	onConfirmBtnClick() {
		if (this.succ) this.succ(this.checkLv);
		WindowHelper.s_instance.closeWnd(WindowName.ExploreSelectedConfirmWindow);
	}
	@CLICKLOCK(1)
	onCancelClick() {
		if (this.cancel) this.cancel();
		WindowHelper.s_instance.closeWnd(WindowName.ExploreSelectedConfirmWindow);
	}
}
