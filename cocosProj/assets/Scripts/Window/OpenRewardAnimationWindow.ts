import GameDef from "../../Scripts/Config/GameDef";
import CardPoolManager from "../../Scripts/DataManager/CardPoolManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class OpenRewardAnimationWindow extends BaseWindow {

    @property(cc.Animation)
    Anim: cc.Animation = null;

    @property(cc.Node)
    lightNode: cc.Node = null;

    @property(cc.Node)
    cardMaskNode: cc.Node = null;

    onShown() {
        this.init()
    }

    onHide() {
    }

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc();
        }
    }

    popDown(closeFunc: Function) {
        if (closeFunc) {
            closeFunc();
        }
    }

    init() {
        const colors = [new cc.Color(44, 255, 145), new cc.Color(44, 204, 255), new cc.Color(247, 49, 255), new cc.Color(255, 219, 75), new cc.Color(255, 219, 75)];
        const heros = GameDef.SystemInclude.serverSettlement ? GModel.cardPool.getCurrentDrawCardData() : CardPoolManager.s_instance.getCurrentDrawCardData();
        const maxQuality = Math.max(...heros.map(data => {
            const tbl = GTable.getEmployeeTblById(data.id);
            return tbl.Quality;
        }))
        this.lightNode.color = colors[maxQuality];
        this.cardMaskNode.color = colors[maxQuality];
        if (heros.length === 10) {
            this.Anim.play("OpenTenRewardAnimationWindow", 0);
            SoundTool.playEffect(GameDef.SoundFiveDraw);
        }
        else if (heros.length === 5) {
            this.Anim.play("OpenRewardAnimationWindow", 0);
            SoundTool.playEffect(GameDef.SoundFiveDraw);
        } else {
            this.Anim.play("OpenReward_SingleWindow", 0);
            SoundTool.playEffect(GameDef.SoundSingleDraw);
        }
        this.Anim.on("stop", this.openLucky, this);
    }


    skipDraw() {
        this.Anim.off("stop", this.openLucky, this);
        this.Anim.stop();
        SoundTool.stopAllEffects();
        WindowHelper.s_instance.hideWnd(WindowName.OpenRewardAnimation);
        WindowHelper.s_instance.openWnd("CardRewardSettlement");
    }

    openLucky() {
        WindowHelper.s_instance.openWnd("LuckyRewardAnimation");
    }

}