import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class ReLinkWindow extends BaseWindow {

    @property(cc.Label)
    timeLabel: cc.Label = null;

    private initCountDown = 60;

    onShown(args?: any[]) {
        this.timeLabel.string = this.initCountDown.toString();
        this.schedule(() => {
            GHttp.requestAsync(
                NetworkManager.addressServer + "game/time" + `?${Date.now()}`,
                {},
                { requestType: "GET" }).then(() => {
                    WindowHelper.s_instance.closeWnd(WindowName.ReLink);
                }).catch(() => {
                    this.initCountDown--;
                    this.timeLabel.string = this.initCountDown.toString();
                    if (this.initCountDown <= 0) {
                        cc.game.end();
                    }
                })
        }, 1)
    }

    onHide() {

    }

    onEndClick() {
        cc.game.end();
    }

    onReLinkClick() {
        NetworkManager.getServerTime().then(() => {
            WindowHelper.s_instance.closeWnd(WindowName.ReLink);
        }).catch(() => {

        })
    }
}