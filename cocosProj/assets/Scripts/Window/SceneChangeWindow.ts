import GameDef from "../../Scripts/Config/GameDef";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SceneChangeWindow extends BaseWindow {
    @property(sp.Skeleton)
    curtainSpine: sp.Skeleton = null;

    private offset1 = 0; //开启窗口
    private offset2 = 0.1; //跳转到战斗合上窗帘
    private offset3 = 1.65; //跳转到战斗打开窗帘
    private offset4 = 0; //关闭窗口

    closeFuncition: Function = null;

    onShown(args?: any[]) {
        this.closeFuncition = args[0];
        this.curtainSpine.animation = "Open_idle";
        this.scheduleOnce(() => {
            SoundTool.playEffect(GameDef.SoundOpenCurtain);
        }, this.offset1);
        this.curtainSpine.setCompleteListener(() => {
            this.close_idle();
        })

    }

    close_idle() {
        this.scheduleOnce(() => {
            console.log("1");
            SoundTool.playEffect(GameDef.SoundCloseCurtain);
            SoundTool.stopMusic();
        }, this.offset2);
        this.scheduleOnce(() => {
            if (this.closeFuncition) this.closeFuncition();
            console.log("2");
            SoundTool.playEffect(GameDef.SoundOpenCurtain);
        }, this.offset3);
        this.curtainSpine.animation = "Close_idle";
        this.curtainSpine.setCompleteListener(() => {
            WindowHelper.s_instance.closeWnd(WindowName.SceneChangeWindow);
        })
    }

    onHide() {

    }

    popUp(showFunc?: Function) {
        let node = this.node.getChildByName("Content");
        node.scale = 0;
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
        if (closeFunc) {
            closeFunc();
        }
    }
}
