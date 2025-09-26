import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/LoadingWindow")
export default class LoadingWindow extends BaseWindow {
    popUp(showFunc?: Function) {
        let node = this.node.children[0];
        node = this.node.children[1]
        node.scaleY = 0;
        cc.tween(node)
            .to(0.16, { scaleY: 1.1 }, { easing: 'sineInOut' })
            .to(0.1, { scale: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();

    }

    popDown(closeFunc: Function) {
        if (closeFunc) closeFunc();
        cc.tween(this.node)
            .to(0.1, { scaleY: 1.1 }, { easing: 'sineInOut' })
            .to(0.12, { scaleY: 0 }, { easing: 'sineInOut' })

    }
    onShown(args?: any[]) {
    }
    onHide() {
    }
}