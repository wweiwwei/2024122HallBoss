import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PlayerCommunityWindow extends BaseWindow {

    onShown(args?: any[]) {
        if (!PropertyManager.s_instance.get("isShowPlayerCommunityAndService")) {
            PropertyManager.s_instance.set("isShowPlayerCommunityAndService", true);
        }
    }

    onHide() {

    }

    @CLICKLOCK(0.5)
    goDownloadHandle() {
        // 跳转下载
        // https://apps.apple.com/cn/app/id1516233977 fanbook ios下载地址。
        //  https://fb-cdn.fanbook.mobi/fanbook/download/apk/Fanbook_1.6.61_2994.apk fanbook 安卓下载地址
        let url = "";

        if (cc.sys.os == cc.sys.OS_ANDROID) {
            url = "https://fb-cdn.fanbook.mobi/fanbook/download/apk/Fanbook_1.6.61_2994.apk";
        } else if (cc.sys.os == cc.sys.OS_IOS) {
            url = "https://apps.apple.com/cn/app/id1516233977";
        }
        cc.sys.openURL(url);
    }

    @CLICKLOCK(0.5)
    copyCodeHandle() {
        // 邀请码 dETMIFhe
        SDKManager.s_instance.setClipData("dETMIFhe");
    }

}
