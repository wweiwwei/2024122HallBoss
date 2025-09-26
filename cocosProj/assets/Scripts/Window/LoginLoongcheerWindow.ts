import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LoginLoongcheerWindow extends BaseWindow {

    public cb: Function = null;
    onShown(args?: any[]) {
        this.cb = args[0];
    }

    onHide() {

    }

    onLogin() {
        // 登录
        if (this.cb) this.cb();
        this.onCloseBtnClicked(null, "LoginLoongcheerWindow");
    }
}
