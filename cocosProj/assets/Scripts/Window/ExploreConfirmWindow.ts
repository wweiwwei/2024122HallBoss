import ExploreManager from "../../Scripts/DataManager/ExploreManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class ExploreConfirmWindow extends BaseWindow {

    @property(cc.Node) videoNode: cc.Node = null;
    @property(cc.Label) tip: cc.Label = null;
    private ensure_call: Function = null;
    onShown(args?: any[]) {
        const freeRemain = ExploreManager.s_instance.getFreeRefreshTime();
        this.videoNode.active = freeRemain <= 0;
        this.ensure_call = args[0]
        if (args[1]) {
            this.tip.string = `当前有${args[1]}级探险洞穴，是否仍要刷新`
        }
    }

    onHide() {

    }

    onRefreshClicked() {
        const freeRemain = ExploreManager.s_instance.getFreeRefreshTime();
        if (freeRemain > 0) {
            ExploreManager.s_instance.subFreeRefreshTime();
            ExploreManager.s_instance.refreshExplore();
            if (this.ensure_call) { this.ensure_call() }
            this.onClose();
        } else {
            SDKManager.s_instance.showRewardVedio(() => {
                ExploreManager.s_instance.refreshExplore();
                if (this.ensure_call) { this.ensure_call() }
                this.onClose();
            }, null, "ExploreRefresh");
        }
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.ExploreConfirm);
    }


}