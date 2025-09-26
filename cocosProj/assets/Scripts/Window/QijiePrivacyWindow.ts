import GameDef from "../Config/GameDef";
import PlatformConfig from "../Config/PlatformConfig";
import NetworkManager from "../DataManager/NetworkManager";
import SDKManager from "../DataManager/SDKManager";
import BaseWindow from "../Framework/UI/BaseWindow";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class QijiePrivacyWindow extends BaseWindow {
    @property(cc.Toggle) okNode: cc.Toggle = null;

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
        this.okNode.isChecked = this.ok;
    }

    onHide() {

    }

    onLogin() {
        if (this.ok) {
            cc.sys.localStorage.setItem("qijiePrivacy", "1")
            WindowHelper.s_instance.closeWnd(WindowName.QijiePrivacyWindow)
        } else {
            ToastHelper.showTip("请先阅读并同意《用户协议》和《隐私政策》")
        }
    }

    onToggleClick() {
        this.ok = !this.ok;
        this.okNode.isChecked = this.ok;
    }

    onUserAgree() {
        WindowHelper.s_instance.openWnd("CommonLongText", null, ["用户协议", 0])
    }

    onPriPolicy() {
        WindowHelper.s_instance.openWnd("CommonLongText", null, ["隐私政策", 1])
    }

    private ok = false;


}