import SDKManager from "../../Scripts/DataManager/SDKManager";
import { SaveLocalDataConfigHelper } from "../../Scripts/DataTool/SaveLocalDataConfigHelper";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";


const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class TestServerLoginWindow extends BaseWindow {
	@property(cc.EditBox)
	LoginBox: cc.EditBox = null;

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

	onShown(args?: any[]) {
		const lastLogin = SaveLocalDataConfigHelper.s_instance.getDataItem(
			"lastLoginTestServerAccount"
		);
		if (lastLogin) {
			this.LoginBox.string = lastLogin;
		}
	}

	onHide() {}

	onLogin() {
		const account = this.LoginBox.string;
		if (account.length > 0) {
			SaveLocalDataConfigHelper.s_instance.saveDataItem(
				"lastLoginTestServerAccount",
				account
			);
			SDKManager.s_instance.qkChannel = "TestServer";
			SDKManager.s_instance.qkUid = account;
			SDKManager.s_instance.qkuserName = account;
			WindowHelper.s_instance.closeWnd(WindowName.TestServerLoginWindow);
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.countinput);
		}
	}
}
