import CardItem from "../../Scripts/Components/UI/CardPool/CardItem";
import GameDef from "../../Scripts/Config/GameDef";
import CardPoolManager from "../../Scripts/DataManager/CardPoolManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class LuckyRewardAnimationWindow extends BaseWindow {
    @property(cc.Node)
    cardContentNode: cc.Node = null;

    @property(cc.Node)
    cardNode: cc.Node = null;

    @property(CardItem)
    item: CardItem = null;

    private index = 0;
    private isPlaying: boolean = false;

    initOnLoad() {
        this.node.active = false;
    }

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
        const heros = GameDef.SystemInclude.serverSettlement ? GModel.cardPool.getCurrentDrawCardData() : CardPoolManager.s_instance.getCurrentDrawCardData();
        this.cardContentNode.removeAllChildren();
        let angle = -45
        for (let i = 0; i < heros.length; ++i) {
            let card = cc.instantiate(this.cardNode);
            this.cardContentNode.addChild(card);
            card.y = -60;
            if (heros.length == 1)
                card.angle = 0
            else {
                card.angle = angle + (i * 10);
            }
            // cc.tween(card)
            //     .to(0.3, {angle: i * 10})
            //     .start();
        }
        this.index = 0;
        this.node.active = true;
        this.item.node.active = false;
        WindowHelper.s_instance.closeWnd(WindowName.OpenRewardAnimation);
    }

    onOpenBtnClicked() {
        if (this.isPlaying) return;
        this.item.node.active = true;
        let hero = GameDef.SystemInclude.serverSettlement ? GModel.cardPool.getCurrentDrawCardData()[this.index++] : CardPoolManager.s_instance.getCurrentDrawCardData()[this.index++];

        if (hero) {
            this.cardContentNode.children[this.cardContentNode.childrenCount - 1].getComponent(cc.Animation).play(null, 0);
            this.isPlaying = true;
            this.item.refresh(hero);
            // this.scheduleOnce(()=>{
            //     SoundTool.playEffect(GameDef.SoundCard);    
            // }, 0.3);

            this.scheduleOnce(() => {
                this.cardContentNode.children[this.cardContentNode.childrenCount - 1].removeFromParent();
                this.isPlaying = false;
            }, 1);
        } else {
            // Dispatcher.dispatchEvent(EventName.LuckyRewardFinish);
            this.closeWnd();
        }
    }

    skipDraw() {
        SoundTool.stopAllEffects();

        this.closeWnd();
    }

    closeWnd() {
        WindowHelper.s_instance.hideWnd(WindowName.LuckyRewardAnimation);
        WindowHelper.s_instance.openWnd("CardRewardSettlement");
    }
}