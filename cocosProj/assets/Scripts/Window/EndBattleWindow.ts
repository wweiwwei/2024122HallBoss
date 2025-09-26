import GameDef from "../../Scripts/Config/GameDef";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Global from "../../Scripts/Utils/Global";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EndBattleWindow")
export default class EndBattleWindow extends BaseWindow {

    @property(sp.Skeleton)
    curtainSpine: sp.Skeleton = null;

    private offset2 = 0; //合上窗帘
    private offset3 = 1.3; //拉开窗帘

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc();
        }
        SoundTool.stopMusic();
    }

    popDown(closeFunc: Function) {
        if (closeFunc) {
            closeFunc();
        }
        // SoundTool.playMusic(GameDef.SoundBgm);
    }

    onShown(args?: any[]) {
        if (Global.s_instance.getSetting().battleCurtain) {
            this.curtainSpine.animation = "Finish_idle";
            this.scheduleOnce(() => {
                SoundTool.playEffect(GameDef.SoundCloseCurtain)
            }, this.offset2);
            this.scheduleOnce(() => {
                SoundTool.playEffect(GameDef.SoundOpenCurtain)
            }, this.offset3);
            this.curtainSpine.setCompleteListener(() => {
                WindowHelper.s_instance.closeWnd(WindowName.EndBattle);
            });
        } else {
            WindowHelper.s_instance.closeWnd(WindowName.EndBattle);
        }
    }

    onHide() {

    }

}

