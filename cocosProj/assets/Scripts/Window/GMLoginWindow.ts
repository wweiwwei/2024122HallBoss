import GameDef from "../../Scripts/Config/GameDef";
import PlatformConfig from "../../Scripts/Config/PlatformConfig";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class GMLoginWindow extends BaseWindow {

    @property(cc.EditBox)
    LoginBox: cc.EditBox = null;

    @property(cc.EditBox)
    qkChannelBox: cc.EditBox = null;

    @property(cc.EditBox)
    qkUidBox: cc.EditBox = null;

    @property(cc.EditBox)
    qkuserNameBox: cc.EditBox = null;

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

    }

    onHide() {

    }

    onLogin() {
        const account = this.LoginBox.string;
        if (account.length > 0) {
            SDKManager.s_instance.qkChannel = "BrowserTest";
            SDKManager.s_instance.qkUid = account;
            SDKManager.s_instance.qkuserName = account;
            WindowHelper.s_instance.closeWnd(WindowName.GMLogin);
        } else {
            ToastHelper.showTip("请输入账号");
        }
    }

    onSetServer(e: cc.Event, data) {
        NetworkManager.setServer(data);
        if (data == "local" || data == "test") {
            GameDef.SystemInclude.isRelease = false;
        } else if (data == "domestic" || data == "mars") {
            GameDef.SystemInclude.isRelease = true;
        }
        PlatformConfig.serverCode = data;
        ToastHelper.showTip("切换成功");
    }

    onCustomizeLogin() {
        const qkChannel = this.qkChannelBox.string;
        const qkUid = this.qkUidBox.string;
        const qkuserName = this.qkuserNameBox.string;
        if (qkChannel.length > 0 && qkUid.length > 0) {
            SDKManager.s_instance.qkChannel = qkChannel;
            SDKManager.s_instance.qkUid = qkUid;
            SDKManager.s_instance.qkuserName = qkuserName;
            WindowHelper.s_instance.closeWnd(WindowName.GMLogin);
        } else {
            ToastHelper.showTip("请输入账号");
        }
    }

    onTestSettlement() {
        GameDef.SystemInclude.serverSettlement = true;
        ToastHelper.showTip("启动结算测试")
    }

}