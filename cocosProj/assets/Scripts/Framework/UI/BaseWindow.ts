import WindowName from "../../Window/WindowName";
import WindowHelper from "../../Helper/WindowHelper";
import Global from "../../Utils/Global";
import BaseComp from "./BaseComp";

export default abstract class BaseWindow extends BaseComp {
    abstract onShown(args?: Array<any>);
    abstract onHide();

    private closeFunc: Function;
    public closeArgs: any;

    onLoad() {
        super.onLoad();
        if (Global.s_instance.ContactBtn) Global.s_instance.ContactBtn.hide(); // 客服按钮
        this.popUp();
    }

    // onEnable() {
    //     this.popUp();
    // }

    hide(closeFunc: Function) {
        this.popDown(closeFunc);
    }

    show(showFunc: Function) {
        this.popUp(showFunc)
    }

    popUp(showFunc?: Function) {
        let node = this.node.children[0];
        if (node.name == "BlackBg") node = this.node.children[1];
        node.scale = 0.2;
        let scale1 = 1.1, scale = 1;
        if (cc.winSize.height / cc.winSize.width < 1.5) {
            scale1 = 0.9, scale = 0.8;
        }
        cc.tween(node)
            .to(0.12, { scale: scale1 }, { easing: 'sineInOut' })
            .to(0.16, { scale }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();

    }

    popDown(closeFunc: Function) {
        let node = this.node.children[0];
        if (node.name == "BlackBg") node = this.node.children[1];
        cc.tween(node)
            .to(0.16, { scale: 1.075 }, { easing: 'sineInOut' })
            .to(0.12, { scale: 0 }, { easing: 'sineInOut' })
            .call(closeFunc)
            .call(() => { this.onHide() })
            .start();
    }

    registerCloseFunc(func: Function) {
        this.closeFunc = func;
    }

    openWndBtnClicked(event, data) {
        if (data == null) return;
        WindowHelper.s_instance.openWnd(data);
    }

    onCloseBtnClicked(event, data) {
        if (data == null) return;
        WindowHelper.s_instance.closeWnd(WindowName[data]);
    }

    onHideBtnClicked(event, data) {
        if (data == null) return;
        WindowHelper.s_instance.hideWnd(WindowName[data]);
    }

    onDestroy() {
        super.onDestroy();
        if (Global.s_instance.ContactBtn) Global.s_instance.ContactBtn.show();
        if (this.closeFunc) this.closeFunc(this.closeArgs);
    }
}