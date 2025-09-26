import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";


const { ccclass, property } = cc._decorator;

@ccclass
export default class PrivacyWindow extends BaseWindow {

    onShown(args?: any[]) {

    }

    onHide() {

    }

    openPrivacyHandle() {
        let url = null;
        let _loadingData = JSON.parse(
            SDKManager.s_instance.getChannel().loadingData
        );
        if (_loadingData["PrivacyUrl"].length > 0) {
            url = _loadingData["PrivacyUrl"];
        }
        if (!url)
            url =
                "https://marsdkserver-1300810349.file.myqcloud.com/game-ysxy/ymyszc.html";
        cc.sys.openURL(url);
    }

    refuseHandle() {
        WindowHelper.s_instance.closeWnd(WindowName.PrivacyWindow, () => {
            // 直接退出游戏
            cc.game.end();
        });
    }

    enterHandle() {
        WindowHelper.s_instance.closeWnd(WindowName.PrivacyWindow, () => {
            // 再去打开权限
            SDKManager.s_instance.InitPermission();
        });
    }
}
