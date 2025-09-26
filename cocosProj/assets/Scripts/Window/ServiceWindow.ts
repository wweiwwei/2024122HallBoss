import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ServiceWindow extends BaseWindow {
    @property(cc.Label) showTipLabel: cc.Label = null;

    private data: any = null;
    onShown(args?: any[]) {
        this.data = args[0];
        this.showTipLabel.string = this.data.ServiceName;
        if (!PropertyManager.s_instance.get("isShowPlayerCommunityAndService")) {
            PropertyManager.s_instance.set("isShowPlayerCommunityAndService", true);
        }
    }

    onHide() {

    }

    /**复制 */
    copyHandle() {
        SDKManager.s_instance.setClipData(this.data.ServiceName);
    }

}
